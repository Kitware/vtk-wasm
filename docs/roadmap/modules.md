# Module Availability

This table categorizes VTK modules based on their availability in the JavaScript API, indicating whether the classes are marshalled, or ignored for some reason.

The data is sourced from the VTK GitHub repository, where the status of each module is tracked in three categories: [auto-marshalled](https://github.com/Kitware/VTK/blob/master/Utilities/Marshalling/VTK_MARSHALAUTO.txt), [ignored](https://github.com/Kitware/VTK/blob/master/Utilities/Marshalling/ignore.txt), and [manually marshalled](https://github.com/Kitware/VTK/blob/master/Utilities/Marshalling/VTK_MARSHALMANUAL.txt).

Classes that are not meant to be serialized, such as internal helpers, static utilities, deprecated classes and headers without a `vtkObjectBase` class, do not count towards a module's coverage. You can see why a class is ignored by looking at the reason code in the class list. Hover over the reason code to see details, if any. VTK records this information in [ignore_reasons.json](https://github.com/Kitware/VTK/blob/master/Utilities/Marshalling/ignore_reasons.json)

> [!TIP]
> Use search and status filters to quickly find module availability. Click the progress bar to see the list of missing classes for each module.

<ModulesCoverageTable />
