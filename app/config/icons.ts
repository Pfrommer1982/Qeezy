import type { Component } from 'vue'
import { AlertCircle, FileQuestion, LayoutDashboard, LogIn, Menu, X } from '@lucide/vue'
import type { NavigationIconName } from '~/config/navigation'

export const iconRegistry: Record<
  NavigationIconName | 'Menu' | 'X' | 'AlertCircle' | 'FileQuestion',
  Component
> = {
  LayoutDashboard,
  LogIn,
  Menu,
  X,
  AlertCircle,
  FileQuestion,
}

export type IconName = keyof typeof iconRegistry
