import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import Button from '~/components/ui/Button.vue'
import Spinner from '~/components/ui/Spinner.vue'

describe('Button', () => {
  it('renders primary variant by default', () => {
    const wrapper = mount(Button, {
      slots: { default: 'Click me' },
      global: {
        stubs: { UiSpinner: Spinner },
      },
    })

    expect(wrapper.text()).toContain('Click me')
    expect(wrapper.element.tagName).toBe('BUTTON')
  })

  it('prevents interaction when disabled', async () => {
    const wrapper = mount(Button, {
      props: { disabled: true },
      slots: { default: 'Disabled' },
      global: {
        stubs: { UiSpinner: Spinner },
      },
    })

    expect(wrapper.attributes('disabled')).toBeDefined()
    await wrapper.trigger('click')
    expect(wrapper.emitted('click')).toBeUndefined()
  })

  it('shows loading state with aria-busy', () => {
    const wrapper = mount(Button, {
      props: { loading: true },
      slots: { default: 'Loading' },
      global: {
        stubs: { UiSpinner: Spinner },
      },
    })

    expect(wrapper.attributes('aria-busy')).toBe('true')
    expect(wrapper.attributes('disabled')).toBeDefined()
  })
})
