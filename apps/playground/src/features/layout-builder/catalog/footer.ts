import {
  Code2,
  CreditCard,
  FileCode2,
  LayoutList,
  Mail,
  Minus,
  PanelBottom,
  Phone,
  Share2,
  Smartphone,
  Space,
  Type,
} from '@lucide/vue'
import {
  builderUid,
  createElementFromCatalog,
  type BuilderConfig,
  type BuilderLayout,
  type ElementDefinition,
} from '../types'

export const FOOTER_CATALOG: ElementDefinition[] = [
  {
    type: 'logo',
    title: 'Logo',
    description: 'Storefront brand logo',
    icon: PanelBottom,
    defaultSettings: { label: 'FLIPOZO', width: 150, imageUrl: '' },
  },
  {
    type: 'menu',
    title: 'Link menu',
    description: 'Column navigation links',
    icon: LayoutList,
    defaultSettings: { heading: 'Company', links: 'About, Careers, Blog, Contact' },
  },
  {
    type: 'text',
    title: 'Text/HTML',
    description: 'Plain text or description',
    icon: Type,
    defaultSettings: { content: 'Modern commerce platform built for speed and flexibility.' },
  },
  {
    type: 'newsletter',
    title: 'Newsletter',
    description: 'Email signup widget',
    icon: Mail,
    defaultSettings: { heading: 'Subscribe', placeholder: 'Enter your email', buttonLabel: 'Join' },
  },
  {
    type: 'social',
    title: 'Social links',
    description: 'Social media icon links',
    icon: Share2,
    defaultSettings: { links: 'Facebook, X, Instagram, LinkedIn' },
  },
  {
    type: 'payment-icons',
    title: 'Payment badges',
    description: 'Accepted payment methods',
    icon: CreditCard,
    defaultSettings: { methods: 'Visa, Mastercard, Amex, PayPal' },
  },
  {
    type: 'copyright',
    title: 'Copyright',
    description: 'Legal copyright line',
    icon: Type,
    defaultSettings: { text: '© 2026 Flipozo. All rights reserved.' },
  },
  {
    type: 'contact-info',
    title: 'Contact info',
    description: 'Address, phone & email',
    icon: Phone,
    defaultSettings: { phone: '+1 (800) 555-0199', email: 'support@example.com' },
  },
  {
    type: 'button',
    title: 'Button',
    description: 'CTA button with link',
    icon: Code2,
    defaultSettings: { label: 'Contact Support', href: '/contact' },
  },
  {
    type: 'html-block',
    title: 'HTML Block',
    description: 'Custom section block',
    icon: FileCode2,
    defaultSettings: { blockId: 'footer-promo' },
  },
  {
    type: 'app-badges',
    title: 'App badges',
    description: 'iOS & Android store links',
    icon: Smartphone,
    defaultSettings: { label: 'App Store, Google Play' },
  },
  {
    type: 'divider',
    title: 'Divider',
    description: 'Horizontal separator',
    icon: Minus,
    defaultSettings: { opacity: 20 },
  },
  {
    type: 'space',
    title: 'Space',
    description: 'Vertical spacing',
    icon: Space,
    defaultSettings: { height: 16 },
  },
]

function createDefaultFooter(name = 'Default footer layout', isDefault = true): BuilderLayout {
  const el = (type: string, overrides?: Record<string, string | number | boolean>) =>
    createElementFromCatalog(FOOTER_CATALOG, type, overrides)

  return {
    id: builderUid('ftr'),
    name,
    isDefault,
    updatedAt: new Date().toISOString().slice(0, 10),
    settings: { boxed: false, stickyReveal: false },
    devices: {
      desktop: [
        {
          id: 'top',
          name: 'Prefooter bar',
          visibleDesktop: true,
          visibleMobile: true,
          background: '#f3f5fa',
          textColor: '#2f3448',
          borderTop: true,
          columnKeys: ['left', 'right'],
          columns: { left: [el('newsletter')], right: [el('social')] },
        },
        {
          id: 'main',
          name: 'Main footer',
          visibleDesktop: true,
          visibleMobile: true,
          background: '#253241',
          textColor: '#ffffff',
          borderTop: false,
          columnKeys: ['col1', 'col2', 'col3', 'col4'],
          columns: {
            col1: [el('logo'), el('text')],
            col2: [
              el('menu', {
                heading: 'Shop',
                links: 'New Arrivals, Best Sellers, Deals, Gift Cards',
              }),
            ],
            col3: [el('menu', { heading: 'Company', links: 'About Us, Careers, Press, Contact' })],
            col4: [el('contact-info')],
          },
        },
        {
          id: 'copyright',
          name: 'Copyright bar',
          visibleDesktop: true,
          visibleMobile: true,
          background: '#1c2732',
          textColor: '#d6dae1',
          borderTop: false,
          columnKeys: ['left', 'right'],
          columns: { left: [el('copyright')], right: [el('payment-icons')] },
        },
      ],
      mobile: [
        {
          id: 'top',
          name: 'Prefooter bar',
          visibleDesktop: true,
          visibleMobile: true,
          background: '#f3f5fa',
          textColor: '#2f3448',
          borderTop: true,
          columnKeys: ['center'],
          columns: { center: [el('newsletter')] },
        },
        {
          id: 'main',
          name: 'Main footer',
          visibleDesktop: true,
          visibleMobile: true,
          background: '#253241',
          textColor: '#ffffff',
          borderTop: false,
          columnKeys: ['col1', 'col2'],
          columns: {
            col1: [el('logo'), el('contact-info')],
            col2: [el('menu', { heading: 'Links', links: 'Shop, About, Support, Privacy' })],
          },
        },
        {
          id: 'copyright',
          name: 'Copyright bar',
          visibleDesktop: true,
          visibleMobile: true,
          background: '#1c2732',
          textColor: '#d6dae1',
          borderTop: false,
          columnKeys: ['center'],
          columns: { center: [el('copyright')] },
        },
      ],
    },
  }
}

export const FOOTER_BUILDER_CONFIG: BuilderConfig = {
  kind: 'footer',
  title: 'Footers builder',
  singularLabel: 'footer',
  storageKey: 'flipozo-footers-builder-v1',
  messageType: 'FOOTER_SCHEMA_UPDATE',
  catalog: FOOTER_CATALOG,
  settingLabels: {
    boxed: 'Boxed layout',
    stickyReveal: 'Sticky reveal effect',
  },
  createDefaultLayout: createDefaultFooter,
}
