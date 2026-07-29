import type { Config } from 'tailwindcss'
import { theme } from './app/config/theme'

export default {
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: theme.colors.primary,
          hover: theme.colors.primaryHover,
        },
        surface: {
          DEFAULT: theme.colors.surface,
          muted: theme.colors.surfaceMuted,
        },
        border: theme.colors.border,
        text: {
          DEFAULT: theme.colors.text,
          muted: theme.colors.textMuted,
        },
        error: theme.colors.error,
        success: theme.colors.success,
        warning: theme.colors.warning,
      },
      borderRadius: theme.radius,
    },
  },
} satisfies Config
