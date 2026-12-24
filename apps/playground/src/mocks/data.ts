export interface DemoUserRecord {
  id: string
  name: string
  email: string
  role: 'admin' | 'editor' | 'viewer'
  status: 'active' | 'pending' | 'inactive'
  createdAt: string
}

export interface DemoProductRecord {
  id: string
  sku: string
  name: string
  category: string
  price: number
  stock: number
  status: 'active' | 'draft' | 'out_of_stock'
}

export interface DemoOrderRecord {
  id: string
  orderNumber: string
  customer: string
  email: string
  total: number
  itemsCount: number
  status: 'completed' | 'processing' | 'pending' | 'cancelled'
  createdAt: string
}

export interface DemoCouponRecord {
  id: string
  numericId: number
  title: string
  code: string
  priority: number
  type: 'fixed' | 'percentage'
  amount: number
  maxDiscount?: number
  usageCount: number
  usageLimit?: number
  perUserLimit?: number
  minSpend?: number
  maxSpend?: number
  spendBasedOn: 'subtotal' | 'total'
  includeCategories: string
  excludeCategories: string
  includeProducts: string
  excludeProducts: string
  emailPattern: string
  recurring: boolean
  stackable: boolean
  status: 'active' | 'disabled' | 'expired'
  notes: string
  startDate: string
  hasEndDate: boolean
  endDate: string
  updatedAt: string
  createdAt: string
}

export const INITIAL_COUPONS: DemoCouponRecord[] = [
  {
    id: 'cpn-1',
    numericId: 1,
    title: 'Testing Coupon Code',
    code: 'FLZ100',
    priority: 0,
    type: 'percentage',
    amount: 100,
    usageCount: 1,
    spendBasedOn: 'total',
    includeCategories: '',
    excludeCategories: '',
    includeProducts: '',
    excludeProducts: '',
    emailPattern: '',
    recurring: false,
    stackable: false,
    status: 'disabled',
    notes: '',
    startDate: '2026-05-30T15:02',
    hasEndDate: false,
    endDate: '',
    updatedAt: 'July 15, 2026 2:56 am',
    createdAt: 'May 30, 2026 3:02 pm',
  },
  {
    id: 'cpn-2',
    numericId: 2,
    title: 'Holiday Welcome 20',
    code: 'WELCOME20',
    priority: 1,
    type: 'fixed',
    amount: 20,
    usageCount: 14,
    usageLimit: 100,
    perUserLimit: 1,
    minSpend: 50,
    spendBasedOn: 'subtotal',
    includeCategories: '',
    excludeCategories: '',
    includeProducts: '',
    excludeProducts: '',
    emailPattern: '',
    recurring: false,
    stackable: true,
    status: 'active',
    notes: 'Seasonal launch promotion.',
    startDate: '2026-12-01T00:00',
    hasEndDate: true,
    endDate: '2026-12-31T23:59',
    updatedAt: 'December 1, 2026 10:00 am',
    createdAt: 'November 28, 2026 4:15 pm',
  },
]

export const INITIAL_USERS: DemoUserRecord[] = [
  {
    id: 'u-1',
    name: 'Elena Vance',
    email: 'elena@example.com',
    role: 'admin',
    status: 'active',
    createdAt: '2026-01-12',
  },
  {
    id: 'u-2',
    name: 'Marcus Chen',
    email: 'marcus@example.com',
    role: 'editor',
    status: 'active',
    createdAt: '2026-02-04',
  },
  {
    id: 'u-3',
    name: 'Priya Patel',
    email: 'priya@example.com',
    role: 'admin',
    status: 'active',
    createdAt: '2026-02-19',
  },
  {
    id: 'u-4',
    name: 'Liam OConnor',
    email: 'liam@example.com',
    role: 'viewer',
    status: 'pending',
    createdAt: '2026-03-08',
  },
  {
    id: 'u-5',
    name: 'Sofia Rossi',
    email: 'sofia@example.com',
    role: 'editor',
    status: 'active',
    createdAt: '2026-03-22',
  },
  {
    id: 'u-6',
    name: 'Noah Kim',
    email: 'noah@example.com',
    role: 'viewer',
    status: 'inactive',
    createdAt: '2026-04-11',
  },
  {
    id: 'u-7',
    name: 'Amara Okafor',
    email: 'amara@example.com',
    role: 'editor',
    status: 'active',
    createdAt: '2026-05-03',
  },
  {
    id: 'u-8',
    name: 'Lucas Weber',
    email: 'lucas@example.com',
    role: 'viewer',
    status: 'pending',
    createdAt: '2026-05-18',
  },
  {
    id: 'u-9',
    name: 'Hannah Brooks',
    email: 'hannah@example.com',
    role: 'editor',
    status: 'active',
    createdAt: '2026-06-09',
  },
  {
    id: 'u-10',
    name: 'Mateo Silva',
    email: 'mateo@example.com',
    role: 'viewer',
    status: 'active',
    createdAt: '2026-07-14',
  },
  {
    id: 'u-11',
    name: 'Chloe Dubois',
    email: 'chloe@example.com',
    role: 'admin',
    status: 'active',
    createdAt: '2026-08-21',
  },
  {
    id: 'u-12',
    name: 'Daniel Park',
    email: 'daniel@example.com',
    role: 'viewer',
    status: 'inactive',
    createdAt: '2026-09-30',
  },
]

export const INITIAL_PRODUCTS: DemoProductRecord[] = [
  {
    id: 'p-1',
    sku: 'PRO-101',
    name: 'Enterprise Analytics Seat',
    category: 'Software',
    price: 149.0,
    stock: 999,
    status: 'active',
  },
  {
    id: 'p-2',
    sku: 'PRO-102',
    name: 'Audit Log Retention Add-on',
    category: 'Security',
    price: 79.0,
    stock: 450,
    status: 'active',
  },
  {
    id: 'p-3',
    sku: 'PRO-103',
    name: 'SSO SAML Connector',
    category: 'Security',
    price: 199.0,
    stock: 120,
    status: 'active',
  },
  {
    id: 'p-4',
    sku: 'PRO-104',
    name: 'Dedicated Webhook Relay',
    category: 'Infrastructure',
    price: 59.0,
    stock: 0,
    status: 'out_of_stock',
  },
  {
    id: 'p-5',
    sku: 'PRO-105',
    name: 'Custom Domain SSL Pack',
    category: 'Infrastructure',
    price: 29.0,
    stock: 80,
    status: 'draft',
  },
]

export const INITIAL_ORDERS: DemoOrderRecord[] = Array.from({ length: 24 }, (_, idx) => {
  const num = 1001 + idx
  const statuses: DemoOrderRecord['status'][] = ['completed', 'processing', 'pending', 'cancelled']
  const customers = [
    'Northwind Corp',
    'Fabrikam Ltd',
    'Contoso Cloud',
    'Globex Systems',
    'Initech Labs',
    'Stark Logistics',
  ]
  const customer = customers[idx % customers.length]!
  return {
    id: `ord-${num}`,
    orderNumber: `ORD-${num}`,
    customer,
    email: `billing@${customer.toLowerCase().replace(/\s+/g, '')}.example`,
    total: Number((120 + ((idx * 47) % 680)).toFixed(2)),
    itemsCount: (idx % 4) + 1,
    status: statuses[idx % statuses.length]!,
    createdAt: `2026-11-${String((idx % 28) + 1).padStart(2, '0')}`,
  }
})
