import paypalLogo from './assets/PayPal.svg'
import razorpayLogo from './assets/Razorpay.svg'
import stripeLogo from './assets/Stripe.svg'

export const PAYMENT_GATEWAY_DEFAULT_LOGOS: Record<string, string> = {
  paypal: paypalLogo,
  razorpay: razorpayLogo,
  stripe: stripeLogo,
}

export function resolveGatewayLogo(id: string, customLogoUrl?: string): string | undefined {
  const trimmed = customLogoUrl?.trim()
  if (trimmed) return trimmed
  return PAYMENT_GATEWAY_DEFAULT_LOGOS[id.trim().toLowerCase()]
}
