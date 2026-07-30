import type { Component } from 'vue'
import {
  AlertCircle,
  Building2,
  FileQuestion,
  FolderKanban,
  LayoutDashboard,
  LogIn,
  Menu,
  Users,
  X,
} from '@lucide/vue'
import type { NavigationIconName } from '~/config/navigation'

export const iconRegistry: Record<
  NavigationIconName | 'Menu' | 'X' | 'AlertCircle' | 'FileQuestion',
  Component
> = {
  LayoutDashboard,
  Building2,
  Users,
  FolderKanban,
  LogIn,
  Menu,
  X,
  AlertCircle,
  FileQuestion,
}

export type IconName = keyof typeof iconRegistry
