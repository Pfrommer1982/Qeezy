import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import Input from '~/components/ui/Input.vue'

describe('Input', () => {
  it('associates label with input via for/id', () => {
    const wrapper = mount(Input, {
      props: {
        label: 'E-mailadres',
        id: 'email-input',
      },
    })

    const label = wrapper.find('label')
    const input = wrapper.find('input')

    expect(label.attributes('for')).toBe('email-input')
    expect(input.attributes('id')).toBe('email-input')
  })

  it('shows error state with aria-describedby', () => {
    const wrapper = mount(Input, {
      props: {
        label: 'Wachtwoord',
        id: 'password-input',
        error: 'Verplicht veld',
      },
    })

    const input = wrapper.find('input')

    expect(input.attributes('aria-invalid')).toBe('true')
    expect(input.attributes('aria-describedby')).toBe('password-input-error')
    expect(wrapper.find('[role="alert"]').text()).toBe('Verplicht veld')
  })
})
