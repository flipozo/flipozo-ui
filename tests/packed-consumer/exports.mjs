import assert from 'node:assert/strict'
import * as ui from '@flipozo/admin-ui'
import * as charts from '@flipozo/admin-ui/charts'
import * as table from '@flipozo/admin-ui/data-table'
import * as installer from '@flipozo/admin-ui/installer'
import * as media from '@flipozo/admin-ui/media-library'
import * as commerce from '@flipozo/admin-ui/commerce'
import * as layouts from '@flipozo/admin-ui/layout-builder'
import * as workflows from '@flipozo/admin-ui/workflows'
import * as communication from '@flipozo/admin-ui/communication'
import * as content from '@flipozo/admin-ui/content'

for (const name of [
  'SiteSettingsView',
  'BrandingSettings',
  'StoreFormattingSettings',
  'ContentWidthSettings',
  'SocialLoginSettingsView',
  'getSidebarLinkClass',
]) {
  assert.ok(ui[name], name)
}

for (const [entry, names] of [
  [
    workflows,
    [
      'FlowBuilderView',
      'FlowNodeCard',
      'instagramFlowPreset',
      'ConditionBuilder',
      'VariablePicker',
      'ZoomControls',
      'autoLayoutFlow',
      'bezierPath',
      'snapValue',
    ],
  ],
  [layouts, ['LayoutBuilderView', 'parseBuilderLayout', 'LAYOUT_SCHEMA_VERSION']],
  [communication, ['ChatInboxView', 'MessageComposer']],
  [content, ['EditorLayout', 'PublishingCard', 'MediaCard', 'TaxonomyCard', 'SeoCard']],
  [
    table,
    [
      'DataTable',
      'DataTableToolbar',
      'DataTableColumns',
      'DataTableSort',
      'DataTableFilterTabs',
      'DataTablePagination',
    ],
  ],
  [
    installer,
    ['WizardStepper', 'InstallerShell', 'InstallerTaskList', 'InstallerRequirementsList'],
  ],
  [charts, ['LineChart', 'BarChart', 'TimelineChart']],
  [media, ['MediaLibraryView', 'useMediaOperations', 'useMediaLibrary', 'MediaUploadDialog']],
  [
    commerce,
    [
      'ProductPicker',
      'CustomerPicker',
      'PaymentGatewaysView',
      'OrderDetailsView',
      'OrderTotals',
      'OrderItems',
      'OrderLabels',
      'CouponSchedule',
      'CouponCode',
      'CouponRestrictions',
      'CouponDiscount',
    ],
  ],
]) {
  for (const name of names) {
    assert.ok(entry[name], name)
    assert.equal(ui[name], entry[name], name)
  }
}
