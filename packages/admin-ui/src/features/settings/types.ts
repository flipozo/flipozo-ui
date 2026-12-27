export type NumberFormatMode = 'comma_dot' | 'dot_comma'

export type CurrencyFormatMode = 'symbol_before' | 'symbol_after' | 'code_before' | 'code_after'

export type ContentWidthOption = '1280px' | '1366px' | '1440px' | (string & {})

export interface ContentWidthChoice {
  value: ContentWidthOption
  label: string
}

export type BrandingAssetVariant = 'light' | 'dark' | 'favicon'

export interface CurrencyOption {
  code: string
  name: string
  symbol?: string
}

export interface CurrencyFormatOption {
  value: CurrencyFormatMode
  label: string
}

export interface SiteSettingsData {
  brandName: string
  supportEmail?: string
  logoUrl?: string
  logoDarkUrl?: string
  faviconUrl?: string
  checkoutCurrency?: string
  numberFormat?: NumberFormatMode
  currencyFormat?: CurrencyFormatMode
  containerWidth?: ContentWidthOption
}

export interface SaveSiteSettingsPayload {
  brandName: string
  supportEmail: string
  checkoutCurrency: string
  numberFormat: NumberFormatMode
  currencyFormat: CurrencyFormatMode
  containerWidth: ContentWidthOption
}

export type BrandingSettingsData = Pick<
  SiteSettingsData,
  'brandName' | 'supportEmail' | 'logoUrl' | 'logoDarkUrl' | 'faviconUrl'
>
export type SaveBrandingSettingsPayload = Pick<
  SaveSiteSettingsPayload,
  'brandName' | 'supportEmail'
>
export type StoreFormattingSettingsData = Pick<
  SiteSettingsData,
  'checkoutCurrency' | 'numberFormat' | 'currencyFormat'
>
export type SaveStoreFormattingSettingsPayload = Pick<
  SaveSiteSettingsPayload,
  keyof StoreFormattingSettingsData
>
export type ContentWidthSettingsData = Pick<SiteSettingsData, 'containerWidth'>
export type SaveContentWidthSettingsPayload = Pick<SaveSiteSettingsPayload, 'containerWidth'>
