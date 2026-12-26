export type PaymentGatewayMode = 'live' | 'test'

export type PaymentGatewaySubView = 'credentials' | 'customization'

export interface PaymentGatewayField {
  key: string
  label: string
  type?: 'text' | 'secret'
  placeholder?: string
  help?: string
  required?: boolean
  saved?: boolean
}

export interface PaymentGatewayPlanPriceField {
  key: string
  label: string
  placeholder?: string
}

export interface PaymentGatewayNote {
  title: string
  body: string
}

export interface PaymentGatewayModeConfig {
  fields: PaymentGatewayField[]
  values: Record<string, string>
  planPrices?: PaymentGatewayPlanPriceField[]
  planPriceValues?: Record<string, string>
  note?: PaymentGatewayNote
}

export interface PaymentGatewayCustomization {
  label: string
  logoUrl?: string
  checkoutInstructions: string
  thankYouInstructions: string
}

export interface PaymentGatewayItem {
  id: string
  name: string
  description: string
  logoUrl?: string
  enabled: boolean
  mode: PaymentGatewayMode
  sandboxLabel?: boolean
  webhookUrl?: string
  webhookInstructions?: string
  credentials: Record<PaymentGatewayMode, PaymentGatewayModeConfig>
  customization: PaymentGatewayCustomization
}

export interface SaveCredentialsPayload {
  mode: PaymentGatewayMode
  values: Record<string, string>
  planPriceValues?: Record<string, string>
}

export interface SaveCustomizationPayload {
  label: string
  logoUrl?: string
  removeLogo?: boolean
  checkoutInstructions: string
  thankYouInstructions: string
}
