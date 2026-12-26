export type SocialProviderId = 'google' | 'instagram' | 'facebook' | 'github' | (string & {})

export interface SocialProviderConfig {
  id: SocialProviderId
  name: string
  subtitle: string
  logoUrl?: string
  idLabel: string
  secretLabel: string
  idPlaceholder: string
  enabled: boolean
  clientId: string
  hasClientSecret: boolean
  redirectUrl: string
}

export interface SaveSocialLoginPayload {
  enabled: boolean
  providers: Record<
    string,
    {
      enabled: boolean
      clientId: string
      clientSecret: string
    }
  >
}
