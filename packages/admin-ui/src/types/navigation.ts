import type { Component } from 'vue'

export interface NavItem {
  id: string
  label: string
  href?: string
  icon?: Component
  section?: string
  children?: NavItem[]
  badge?: string | number
  disabled?: boolean
  visible?: boolean
  external?: boolean
}

export interface BreadcrumbItem {
  label: string
  href?: string
}

export interface AdminUser {
  name: string
  email: string
  avatarUrl?: string
  role?: string
}

export interface AdminNotification {
  id: string
  title: string
  description?: string
  time?: string
  read?: boolean
  href?: string
}

export interface CommandAction {
  id: string
  label: string
  group?: string
  shortcut?: string
  icon?: Component
  href?: string
  disabled?: boolean
  onSelect?: () => void
}
