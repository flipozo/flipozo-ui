import assert from 'node:assert/strict'
import * as ui from '@flipozo/admin-ui'
import * as table from '@flipozo/admin-ui/data-table'
import * as installer from '@flipozo/admin-ui/installer'
import * as media from '@flipozo/admin-ui/media-library'
import * as commerce from '@flipozo/admin-ui/commerce'
import * as content from '@flipozo/admin-ui/content'

for (const name of ['SiteSettingsView', 'SocialLoginSettingsView', 'getSidebarLinkClass']) {
  assert.ok(ui[name], name)
}

for (const [entry, names] of [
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
  [media, ['MediaLibraryView', 'useMediaLibrary', 'MediaUploadDialog']],
  [
    commerce,
    [
      'ProductPicker',
      'CustomerPicker',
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
