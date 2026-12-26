export interface CommerceProduct {
  id: string
  name: string
  sku: string
  price: number
  category?: string
}

export interface CommerceCustomer {
  id: string
  name: string
  email: string
  ordersCount?: number
  lifetimeValue?: number
  shippingAddress?: string
  billingAddress?: string
}

export interface CommerceOrderLineItem {
  product: CommerceProduct
  quantity: number
}

export interface CreateOrderPayload {
  items: CommerceOrderLineItem[]
  subtotal: number
  discountAmount: number
  total: number
  customer: CommerceCustomer | null
  labels: string[]
}

export interface OrderDetailsItem {
  id: string
  name: string
  price: number
  quantity: number
}

export interface OrderTransaction {
  id: string
  date: string
  gatewayId?: string
  paymentMethod: string
  total: number
  status: string
  statusVariant?: 'default' | 'success' | 'warning' | 'destructive' | 'info' | 'outline'
}

export interface OrderLicense {
  id: string
  key: string
  product: string
  activations: string
  status: string
  statusVariant?: 'default' | 'success' | 'warning' | 'destructive' | 'info' | 'outline'
}

export interface CommerceActivity {
  id: string
  time: string
  title: string
  actor: string
  detail: string
}

export interface OrderDetailsData {
  id: string
  orderNumber: string
  status: string
  paymentStatus?: string
  paymentStatusVariant?: 'default' | 'success' | 'warning' | 'destructive' | 'info' | 'outline'
  createdAt: string
  meta?: string
  subtotal: number
  discount?: number
  shipping: number
  total: number
  totalPaid?: number
  items: OrderDetailsItem[]
  customer: {
    name: string
    email: string
    ordersCount?: number
    lifetimeValue?: number
    shippingAddress?: string
    billingAddress?: string
  }
  transactions?: OrderTransaction[]
  licenses?: OrderLicense[]
  activities?: CommerceActivity[]
  notes?: string
  labels?: string[]
  utmCampaign?: string
}

export interface CouponFormData {
  title: string
  code: string
  priority: number
  type: 'fixed' | 'percentage'
  amount: number
  maxDiscount: string
  minSpend: string
  maxSpend: string
  spendBasedOn: 'subtotal' | 'total'
  includeCategories: string
  excludeCategories: string
  includeProducts: string
  excludeProducts: string
  emailPattern: string
  recurring: boolean
  usageLimit: string
  perUserLimit: string
  status: 'active' | 'disabled' | 'expired'
  notes: string
  stackable: boolean
  startDate: string
  hasEndDate: boolean
  endDate: string
}
