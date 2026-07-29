import type { Ref } from 'vue'

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'

export function useFocusTrap(
  containerRef: Ref<HTMLElement | null | undefined>,
  isActive: Ref<boolean>,
): void {
  watch([isActive, containerRef], ([active, container], _, onCleanup) => {
    if (!import.meta.client || !active || !container) {
      return
    }

    function getFocusableElements(): HTMLElement[] {
      return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR))
    }

    const focusableElements = getFocusableElements()
    focusableElements[0]?.focus()

    function handleKeydown(event: KeyboardEvent): void {
      if (event.key !== 'Tab') {
        return
      }

      const elements = getFocusableElements()
      if (elements.length === 0) {
        return
      }

      const first = elements[0]
      const last = elements[elements.length - 1]

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    container.addEventListener('keydown', handleKeydown)
    onCleanup(() => container.removeEventListener('keydown', handleKeydown))
  })
}
