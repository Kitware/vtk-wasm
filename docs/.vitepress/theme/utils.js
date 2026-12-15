function normalizeHeaderList(headerList) {
  return headerList
    .map((headerFileName) => headerFileName.trim())
    .filter((headerFileName) => headerFileName !== "" && !headerFileName.startsWith("#"));
}

function getModuleNameFromHeaderFileName(headerFileName) {
  return `VTK::${headerFileName.split("/").slice(0, 2).join("")}`;
}

function getClassNameFromHeaderFileName(headerFileName) {
  const classToken = headerFileName.split("/").at(-1) || "";
  return classToken.replace(/\.[^/.]+$/, "");
}

function getClassListPerModule(headerList) {
  const classListMap = new Map();
  for (const headerFileName of normalizeHeaderList(headerList)) {
    const moduleName = getModuleNameFromHeaderFileName(headerFileName);
    if (!classListMap.has(moduleName)) {
      classListMap.set(moduleName, []);
    }
    console.log(`Adding class ${getClassNameFromHeaderFileName(headerFileName)} to module ${moduleName}`);
    classListMap.get(moduleName).push(getClassNameFromHeaderFileName(headerFileName));
  }
  return classListMap;
}

function getClassNamesPerModule(headerList) {
  const classNamesMap = new Map();
  for (const headerFileName of normalizeHeaderList(headerList)) {
    const moduleName = getModuleNameFromHeaderFileName(headerFileName);
    if (!classNamesMap.has(moduleName)) {
      classNamesMap.set(moduleName, []);
    }
    classNamesMap.get(moduleName).push(getClassNameFromHeaderFileName(headerFileName));
  }

  for (const [moduleName, classNames] of classNamesMap.entries()) {
    const deduped = [...new Set(classNames)].sort((leftName, rightName) => leftName.localeCompare(rightName));
    classNamesMap.set(moduleName, deduped);
  }

  return classNamesMap;
}

// Reason codes from ignore_reasons.json for classes that are not meant to be serialized.
// These classes do not count against a module's coverage.
const NOT_APPLICABLE_REASONS = new Set([
  "deprecated",
  "is-internal",
  "is-redundant",
  "not-vtk-object",
  "serialization-infrastructure",
]);

class ModuleCoverageStatistics {
  constructor(moduleName, autoClasses, manualClasses, ignoreClasses, ignoreReasons) {
    this.moduleName = moduleName;
    this.autoClasses = autoClasses;
    this.ignoreClasses = ignoreClasses;
    this.manualClasses = manualClasses;
    this.ignoreReasons = ignoreReasons;
  }

  get completedCount() {
    return this.autoClasses.length + this.manualClasses.length;
  }

  get notApplicableCount() {
    return this.ignoreClasses.filter((className) =>
      NOT_APPLICABLE_REASONS.has(this.ignoreReasons.get(className)?.code)).length;
  }

  get totalCount() {
    return this.autoClasses.length + this.ignoreClasses.length + this.manualClasses.length;
  }

  get applicableCount() {
    return this.totalCount - this.notApplicableCount;
  }

  get coveragePercent() {
    return this.applicableCount > 0 ? 100.0 * this.completedCount / this.applicableCount : 0;
  }
}

async function fetchHeaderList(url) {
  const response = await fetch(url);
  return normalizeHeaderList((await response.text()).split("\n"));
}

/**
 * Fetches ignore_reasons.json and returns the reason of each ignored class, keyed by module.
 *
 * @param {string} url - URL of ignore_reasons.json.
 * @returns {Promise<Map<string, Map<string, {code: string, description: string, note: string}>>>}
 *   For each module name, a map from class name to its reason code, the code's description and
 *   an optional note. Empty when the file cannot be fetched or parsed, because older VTK versions
 *   do not have it.
 */
async function fetchIgnoreReasons(url) {
  const reasonsPerModule = new Map();
  let ignoreReasons;
  try {
    const response = await fetch(url);
    if (!response.ok) {
      return reasonsPerModule;
    }
    ignoreReasons = await response.json();
  } catch (error) {
    console.warn(`Failed to load ${url}`, error);
    return reasonsPerModule;
  }

  const descriptions = ignoreReasons?.reasons || {};
  for (const [headerFileName, entry] of Object.entries(ignoreReasons?.headers || {})) {
    const moduleName = getModuleNameFromHeaderFileName(headerFileName);
    if (!reasonsPerModule.has(moduleName)) {
      reasonsPerModule.set(moduleName, new Map());
    }
    reasonsPerModule.get(moduleName).set(getClassNameFromHeaderFileName(headerFileName), {
      code: entry.reason,
      description: descriptions[entry.reason] || "",
      note: entry.note || "",
    });
  }
  return reasonsPerModule;
}

export async function getModuleCoverage() {
  const [autoHeaderList, ignoreHeaderList, manualHeaderList, ignoreReasonsMap] = await Promise.all([
    // use github because gitlab.kitware.com raw url needs cors proxy which over-complicates the code.
    fetchHeaderList("https://raw.githubusercontent.com/Kitware/VTK/refs/heads/master/Utilities/Marshalling/VTK_MARSHALAUTO.txt"),
    fetchHeaderList("https://raw.githubusercontent.com/Kitware/VTK/refs/heads/master/Utilities/Marshalling/ignore.txt"),
    fetchHeaderList("https://raw.githubusercontent.com/Kitware/VTK/refs/heads/master/Utilities/Marshalling/VTK_MARSHALMANUAL.txt"),
    fetchIgnoreReasons("https://raw.githubusercontent.com/Kitware/VTK/refs/heads/master/Utilities/Marshalling/ignore_reasons.json"),
  ]);

  const autoMap = getClassListPerModule(autoHeaderList);
  const ignoreMap = getClassListPerModule(ignoreHeaderList);
  const manualMap = getClassListPerModule(manualHeaderList);

  const allModules = new Set([...autoMap.keys(), ...ignoreMap.keys(), ...manualMap.keys()]);

  const coverageMap = new Map();
  for (const moduleName of allModules.values()) {
    coverageMap.set(
      moduleName,
      new ModuleCoverageStatistics(
        moduleName,
        autoMap.get(moduleName) || [],
        manualMap.get(moduleName) || [],
        ignoreMap.get(moduleName) || [],
        ignoreReasonsMap.get(moduleName) || new Map()
      )
    );
  }
  return coverageMap;
}
