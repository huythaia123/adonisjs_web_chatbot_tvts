import { LucideIcon } from 'lucide-react'

export interface NavSubItem {
  title: string
  url: string
}

interface NavItem {
  title: string
  icon: LucideIcon
  url?: string
  isActive?: boolean
  items?: NavSubItem[]
}

export interface BreadcrumbStep {
  title: string
  href?: string
}

export interface TUser {
  id: number
  fullName: string
  email: string
  googleId?: any
  avatarUrl?: any
  createdAt?: string
  updatedAt?: string
}

export interface TDocument {
  id: number
  name: string
  path: string
  createdAt: string
  meta?: Record<string, any>
}
