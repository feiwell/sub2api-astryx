import { render, waitFor } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import type { PublicSettings } from '@/types'
import { useAppStore } from '~/stores/app'
import { HomePage } from './HomePage'

it('sanitizes admin home HTML but keeps its layout and styles', async () => {
  useAppStore.setState({
    publicSettings: {
      home_content: '<style>.hero { color: red }</style><h2 class="hero">Welcome</h2>'
        + '<img src="x" onerror="window.__pwned = true"><a href="javascript:alert(1)" target="_blank">go</a>',
    } as PublicSettings,
    fetchPublicSettings: vi.fn(() => Promise.resolve(null)),
  })

  const { container } = render(<HomePage />)

  await waitFor(() => expect(container.querySelector('h2.hero')).toHaveTextContent('Welcome'))
  expect(container.querySelector('style')).toHaveTextContent('.hero')
  expect(container.querySelector('img')).not.toHaveAttribute('onerror')
  const link = container.querySelector('a')
  expect(link).not.toHaveAttribute('href')
  expect(link).toHaveAttribute('target', '_blank')
})
