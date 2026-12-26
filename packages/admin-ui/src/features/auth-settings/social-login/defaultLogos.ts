import googleLogo from './assets/google.svg'
import instagramLogo from './assets/instagram.svg'
import facebookLogo from './assets/facebook.svg'
import githubLogo from './assets/github.svg'

export const SOCIAL_PROVIDER_DEFAULT_LOGOS: Record<string, string> = {
  google: googleLogo,
  instagram: instagramLogo,
  facebook: facebookLogo,
  github: githubLogo,
}

export function resolveSocialProviderLogo(id: string, customLogoUrl?: string): string | undefined {
  const trimmed = customLogoUrl?.trim()
  if (trimmed) return trimmed
  return SOCIAL_PROVIDER_DEFAULT_LOGOS[id.trim().toLowerCase()]
}
