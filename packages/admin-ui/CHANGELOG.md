# @flipozo/admin-ui

## 0.2.0

### Minor Changes

- [`b205386`](https://github.com/flipozo/flipozo-ui/commit/b205386ff76a77605bed8f3d91629c849d5a3c29) Thanks [@flipozo](https://github.com/flipozo)! - Add the data-table entry point, synchronize restored table preferences, and clear stale selections. Media uploads now pass the destination folder as a second argument and support retry after a server error. Supply any starter folders from your app. Installer layouts now use the full width without a summary. See the package README for migration from ScriptInstallerView and InstallerConfig.

  Expose progress and task status to screen readers and associate media and installer fields with their labels.

  Add server-confirmed media operations, stable folder IDs and reusable media filters. Configure an upload listener to handle files. The demo now supplies its own local handler.

  Expose individual table controls, a reusable wizard stepper, order pickers, order summaries, labels and coupon sections. Keep sidebar navigation consistent across screen sizes. Support a custom editor toolbar and preserve allowed formatting when switching editor modes.
