import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/vue'
import App from '@/app/App.vue'
import { createTestingPinia } from '@pinia/testing'
import { i18n } from '@/plugins/i18n'
import { router } from '@/router'
import Antd from 'ant-design-vue'

function renderApp() {
  return render(App, {
    global: {
      plugins: [createTestingPinia({ createSpy: vi.fn }), i18n, router, Antd],
    },
  })
}

describe('App shell', () => {
  it('renders navigation and toggles dark mode', async () => {
    renderApp()
    expect(await screen.findByText('首页')).toBeTruthy()

    const toggle = await screen.findByRole('switch')
    await fireEvent.click(toggle)
    expect(document.documentElement.classList.contains('dark')).toBe(true)
  })
})
