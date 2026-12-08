import { ref } from 'vue'
import type { DataTableQueryState } from '@flipozo/admin-ui'
import {
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_USERS,
  type DemoOrderRecord,
  type DemoProductRecord,
  type DemoUserRecord,
} from '@/mocks/data'

const usersStore = ref<DemoUserRecord[]>(structuredClone(INITIAL_USERS))
const productsStore = ref<DemoProductRecord[]>(structuredClone(INITIAL_PRODUCTS))
const ordersStore = ref<DemoOrderRecord[]>(structuredClone(INITIAL_ORDERS))

export const mockConfig = {
  latencyMs: 180,
  simulateErrors: false,
}

async function wait(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, mockConfig.latencyMs))
  if (mockConfig.simulateErrors) {
    throw new Error('Simulated network error from mock API.')
  }
}

export function resetDemoData(): void {
  usersStore.value = structuredClone(INITIAL_USERS)
  productsStore.value = structuredClone(INITIAL_PRODUCTS)
  ordersStore.value = structuredClone(INITIAL_ORDERS)
}

export const mockApi = {
  async listUsers(): Promise<DemoUserRecord[]> {
    await wait()
    return [...usersStore.value]
  },

  async getUser(id: string): Promise<DemoUserRecord | undefined> {
    await wait()
    return usersStore.value.find((u) => u.id === id)
  },

  async saveUser(
    payload: Omit<DemoUserRecord, 'id' | 'createdAt'> & { id?: string },
  ): Promise<DemoUserRecord> {
    await wait()
    if (payload.email.endsWith('@blocked.example')) {
      const err = new Error('Validation failed') as Error & {
        fieldErrors?: Record<string, string>
      }
      err.fieldErrors = { email: 'This email domain is restricted by demo policy.' }
      throw err
    }

    if (payload.id) {
      const idx = usersStore.value.findIndex((u) => u.id === payload.id)
      if (idx !== -1) {
        const updated: DemoUserRecord = {
          ...usersStore.value[idx]!,
          name: payload.name,
          email: payload.email,
          role: payload.role,
          status: payload.status,
        }
        usersStore.value[idx] = updated
        return updated
      }
    }

    const created: DemoUserRecord = {
      id: `u-${Date.now()}`,
      name: payload.name,
      email: payload.email,
      role: payload.role,
      status: payload.status,
      createdAt: new Date().toISOString().slice(0, 10),
    }
    usersStore.value = [created, ...usersStore.value]
    return created
  },

  async deleteUsers(ids: string[]): Promise<void> {
    await wait()
    const idSet = new Set(ids)
    usersStore.value = usersStore.value.filter((u) => !idSet.has(u.id))
  },

  async listProducts(): Promise<DemoProductRecord[]> {
    await wait()
    return [...productsStore.value]
  },

  async saveProduct(
    payload: Omit<DemoProductRecord, 'id'> & { id?: string },
  ): Promise<DemoProductRecord> {
    await wait()
    if (payload.id) {
      const idx = productsStore.value.findIndex((p) => p.id === payload.id)
      if (idx !== -1) {
        const updated = { ...productsStore.value[idx]!, ...payload, id: payload.id }
        productsStore.value[idx] = updated
        return updated
      }
    }
    const created: DemoProductRecord = {
      ...payload,
      id: `p-${Date.now()}`,
    }
    productsStore.value = [created, ...productsStore.value]
    return created
  },

  async listOrdersServer(
    query: DataTableQueryState,
  ): Promise<{ rows: DemoOrderRecord[]; total: number }> {
    await wait()
    let rows = [...ordersStore.value]

    const q = query.search.trim().toLowerCase()
    if (q) {
      rows = rows.filter(
        (r) =>
          r.orderNumber.toLowerCase().includes(q) ||
          r.customer.toLowerCase().includes(q) ||
          r.email.toLowerCase().includes(q),
      )
    }

    const statusFilter = query.filters.status
    if (statusFilter) {
      rows = rows.filter((r) => r.status === statusFilter)
    }

    if (query.sortBy && query.sortDir) {
      const dir = query.sortDir === 'asc' ? 1 : -1
      const key = query.sortBy as keyof DemoOrderRecord
      rows.sort((a, b) => {
        const va = a[key]
        const vb = b[key]
        if (typeof va === 'number' && typeof vb === 'number') return (va - vb) * dir
        return String(va).localeCompare(String(vb)) * dir
      })
    }

    const total = rows.length
    const start = (query.page - 1) * query.pageSize
    return {
      rows: rows.slice(start, start + query.pageSize),
      total,
    }
  },
}
