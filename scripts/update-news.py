#!/usr/bin/env python3
"""Update docs/src/content/docs/news.md with new VTK WASM release entries.

Queries the GitLab package registry (project ID 13) for new versioned VTK WASM
releases (such as 9.7.3) and adds an entry for each to
docs/src/content/docs/news.md. Dated dev builds (such as 9.7.20261220) get no
entry: the docs site's Downloads page lists the latest one.

Usage:
    python scripts/update-news.py [--dry-run] [--since YYYY-MM-DD]
"""

import argparse
import json
import re
import shutil
import subprocess
import sys
import urllib.error
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

from news_md import NEWS_PATH, add_entries, entry_date, read_news

# ---------------------------------------------------------------------------
# Constants
# ---------------------------------------------------------------------------

REPO_ROOT = Path(__file__).resolve().parent.parent
GITLAB_HOST = "gitlab.kitware.com"
PROJECT_ID = 13

# Package name contains the arch: vtk-wasm32-emscripten or vtk-wasm64-emscripten
WASM_PKG_NAME_RE = re.compile(r"^vtk-(wasm(?:32|64))-emscripten$")

# Versioned releases, e.g. 9.6.1. Dated dev builds, e.g. 9.6.20260524, also
# match RELEASE_VER_RE, so they are told apart by DAILY_VER_RE.
RELEASE_VER_RE = re.compile(r"^\d+\.\d+\.\d+$")
DAILY_VER_RE = re.compile(r"^\d+\.\d+\.\d{8}$")

# ---------------------------------------------------------------------------
# A. Parse current news.md state
# ---------------------------------------------------------------------------

_RELEASE_HEADING_RE = re.compile(r"^### (\d+\.\d+\.\d+) is now available!$", re.MULTILINE)


def get_release_entries() -> dict[str, datetime]:
    """Return the release versions that news.md announces, with their entry dates."""
    _, entries = read_news(NEWS_PATH)
    releases = {}
    for entry in entries:
        m = _RELEASE_HEADING_RE.match(entry)
        if m:
            releases[m.group(1)] = entry_date(entry).replace(tzinfo=timezone.utc)
    return releases


# ---------------------------------------------------------------------------
# B. GitLab API layer
# ---------------------------------------------------------------------------

def _get_token() -> str | None:
    """Read GitLab token from environment variables."""
    import os
    for var in ("GITLAB_TOKEN", "GL_TOKEN", "PRIVATE_TOKEN"):
        val = os.environ.get(var)
        if val:
            return val
    return None


def _api_call_glab(endpoint: str) -> list | dict:
    """Call GitLab API via glab CLI with automatic pagination."""
    result = subprocess.run(
        ["glab", "api", "--hostname", GITLAB_HOST, "--paginate", endpoint],
        capture_output=True,
        text=True,
        check=True,
    )
    return json.loads(result.stdout)


def _api_call_urllib(endpoint: str, token: str | None) -> list | dict:
    """Call GitLab API via urllib with manual pagination."""
    results = []
    page = 1
    while True:
        sep = "&" if "?" in endpoint else "?"
        url = f"https://{GITLAB_HOST}/api/v4/{endpoint}{sep}page={page}&per_page=100"
        req = urllib.request.Request(url)
        if token:
            req.add_header("PRIVATE-TOKEN", token)
        with urllib.request.urlopen(req, timeout=30) as resp:
            data = json.loads(resp.read())
            if isinstance(data, list):
                results.extend(data)
                next_page = resp.headers.get("X-Next-Page", "")
                if not next_page or not data:
                    break
                page = int(next_page)
            else:
                return data
    return results


def _api_call_curl(endpoint: str, token: str | None) -> list | dict:
    """Call GitLab API via curl subprocess (last resort fallback)."""
    url = f"https://{GITLAB_HOST}/api/v4/{endpoint}"
    cmd = ["curl", "-s", "--fail"]
    if token:
        cmd += ["-H", f"PRIVATE-TOKEN: {token}"]
    cmd.append(url)
    result = subprocess.run(cmd, capture_output=True, text=True, check=True)
    return json.loads(result.stdout)


def api_call(endpoint: str) -> list | dict:
    """Dispatch GitLab API call: glab → urllib → curl."""
    token = _get_token()

    if shutil.which("glab"):
        try:
            return _api_call_glab(endpoint)
        except (subprocess.CalledProcessError, json.JSONDecodeError) as e:
            print(f"WARNING: glab API call failed ({e}), falling back to urllib", file=sys.stderr)

    try:
        return _api_call_urllib(endpoint, token)
    except (urllib.error.URLError, json.JSONDecodeError) as e:
        print(f"WARNING: urllib API call failed ({e}), falling back to curl", file=sys.stderr)

    try:
        return _api_call_curl(endpoint, token)
    except (subprocess.CalledProcessError, json.JSONDecodeError) as e:
        print(f"ERROR: All API methods failed. Last error: {e}", file=sys.stderr)
        sys.exit(1)


def fetch_packages_since(since: datetime) -> list:
    """Fetch versioned VTK WASM release packages created after `since` from GitLab registry.

    Packages are named vtk-wasm32-emscripten / vtk-wasm64-emscripten with
    version strings like '9.6.20260524' (daily, skipped) or '9.6.1' (release).
    """
    endpoint = (
        f"projects/{PROJECT_ID}/packages"
        "?package_type=generic&per_page=100&order_by=created_at&sort=desc"
    )
    packages = api_call(endpoint)
    if not isinstance(packages, list):
        return []

    result = []
    for pkg in packages:
        name = pkg.get("name", "")
        if not WASM_PKG_NAME_RE.match(name):
            continue
        version = pkg.get("version", "")
        if not RELEASE_VER_RE.match(version) or DAILY_VER_RE.match(version):
            continue
        created_str = pkg.get("created_at", "")
        if not created_str:
            continue
        try:
            created_at = datetime.fromisoformat(created_str.replace("Z", "+00:00"))
        except ValueError:
            continue
        if created_at <= since:
            continue
        pkg["_created_at_dt"] = created_at
        result.append(pkg)

    return result


def fetch_package_files(package_id: int) -> list:
    """Fetch file list for a package; return list of {id, file_name} dicts."""
    endpoint = f"projects/{PROJECT_ID}/packages/{package_id}/package_files"
    files = api_call(endpoint)
    return files if isinstance(files, list) else []


# ---------------------------------------------------------------------------
# C. Package pairing
# ---------------------------------------------------------------------------

def pair_packages(packages: list) -> dict:
    """Group packages by version and resolve file IDs.

    Returns dict: {
        '9.6.1': {
            'wasm32_file_id': 7155, 'wasm64_file_id': 7156, 'created_at': datetime,
        }
    }
    """
    groups: dict[str, dict] = {}

    for pkg in packages:
        name = pkg.get("name", "")
        m = WASM_PKG_NAME_RE.match(name)
        if not m:
            continue
        arch = m.group(1)  # 'wasm32' or 'wasm64'
        version = pkg.get("version", "")

        if version not in groups:
            groups[version] = {
                "packages": {},
                "created_at": pkg["_created_at_dt"],
            }
        groups[version]["packages"][arch] = pkg
        if pkg["_created_at_dt"] < groups[version]["created_at"]:
            groups[version]["created_at"] = pkg["_created_at_dt"]

    # Resolve file IDs for each group
    pairs = {}
    for version, info in groups.items():
        entry = {
            "wasm32_file_id": None,
            "wasm64_file_id": None,
            "created_at": info["created_at"],
        }
        for arch in ("wasm32", "wasm64"):
            pkg = info["packages"].get(arch)
            if pkg is None:
                continue
            files = fetch_package_files(pkg["id"])
            tar_file = next(
                (f for f in files if f.get("file_name", "").endswith(".tar.gz")), None
            )
            if tar_file:
                entry[f"{arch}_file_id"] = tar_file["id"]
        if entry["wasm32_file_id"] is not None:
            pairs[version] = entry

    return pairs


# ---------------------------------------------------------------------------
# D. Entry formatting
# ---------------------------------------------------------------------------

def format_release_entry(
    version_str: str,
    wasm32_file_id: int,
    wasm64_file_id: int | None,
    created_at: datetime,
) -> str:
    """Build a release news entry block."""
    base = f"https://{GITLAB_HOST}/vtk/vtk/-/package_files"
    bundles = f"[wasm32]({base}/{wasm32_file_id}/download)"
    if wasm64_file_id is not None:
        bundles += f" or [wasm64]({base}/{wasm64_file_id}/download)"

    return "\n".join([
        f"### {version_str} is now available!",
        "",
        f"__{created_at.strftime('%B %d, %Y')}__",
        "",
        f'Install the Python wheel with `pip install "vtk=={version_str}"`, and download '
        f"the VTK.wasm bundle for {bundles}. "
        "The [Downloads](/vtk-wasm/downloads/) page lists every release.",
    ])


# ---------------------------------------------------------------------------
# Main orchestration
# ---------------------------------------------------------------------------

def main():
    parser = argparse.ArgumentParser(
        description="Update docs/src/content/docs/news.md with new VTK WASM release entries."
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Print generated entries without modifying news.md",
    )
    parser.add_argument(
        "--since",
        type=lambda s: datetime.strptime(s, "%Y-%m-%d").replace(tzinfo=timezone.utc),
        default=None,
        metavar="YYYY-MM-DD",
        help="Override start date (default: date of the newest release in news.md)",
    )
    args = parser.parse_args()

    if not NEWS_PATH.exists():
        print(f"ERROR: {NEWS_PATH} not found", file=sys.stderr)
        sys.exit(1)

    existing_releases = get_release_entries()
    if args.since is None and not existing_releases:
        print("ERROR: news.md announces no release; pass --since", file=sys.stderr)
        sys.exit(1)
    since = args.since or max(existing_releases.values())
    print(f"Scanning for releases since: {since.strftime('%Y-%m-%d')}", file=sys.stderr)

    print("Fetching packages from GitLab registry ...", file=sys.stderr)
    packages = fetch_packages_since(since)
    print(f"  Found {len(packages)} new package(s)", file=sys.stderr)
    pairs = pair_packages(packages)
    print(f"  Resolved {len(pairs)} release pair(s)", file=sys.stderr)

    blocks = [
        format_release_entry(v, info["wasm32_file_id"], info.get("wasm64_file_id"),
                             info["created_at"])
        for v, info in pairs.items()
        if v not in existing_releases
    ]

    if not blocks:
        print("No new entries found.", file=sys.stderr)
        return

    if args.dry_run:
        print("\n\n".join(blocks))
        return

    add_entries(blocks)
    print(
        f"Added {len(blocks)} new entries to {NEWS_PATH.relative_to(REPO_ROOT)}",
        file=sys.stderr,
    )


if __name__ == "__main__":
    main()
