import { beforeAll, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LayerProvider } from '@astryxdesign/core/Layer'
import { Theme } from '@astryxdesign/core/theme'
import { neutralTheme } from '@astryxdesign/theme-neutral/built'
import type { Proxy } from '@/types'
import { loadNamespace, setLocale, t } from '~/i18n'
import { ProxyPicker } from './AccountPickers'

beforeAll(() => setLocale('en').then(() => loadNamespace('admin')))
it.each(['relay.example.com', '203.0.113.7', 'EDGE'])('finds a proxy by %s', async query => {
  const user = userEvent.setup()
  render(<Theme theme={neutralTheme} mode="light"><LayerProvider>
    <ProxyPicker value={null} label="Proxy" onChange={() => {}} proxies={[
      { id: 1, name: 'Edge', host: 'relay.example.com', ip_address: '203.0.113.7', protocol: 'http', port: 8080 } as Proxy,
      { id: 2, name: 'Other', host: 'other.example.com', ip_address: '203.0.113.8', protocol: 'http', port: 8080 } as Proxy,
    ]} />
  </LayerProvider></Theme>)
  await user.click(screen.getByRole('button', { name: `Proxy ${t('admin.accounts.noProxy')}` }))
  await user.type(screen.getByPlaceholderText(t('admin.proxies.searchProxies')), query)
  expect(screen.getByRole('option', { name: /Edge/ })).toBeVisible()
  expect(screen.queryByRole('option', { name: /Other/ })).toBeNull()
})
