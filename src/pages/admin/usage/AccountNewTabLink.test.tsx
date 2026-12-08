import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { AccountNewTabLink } from './AccountNewTabLink'

describe('AccountNewTabLink', () => {
  it('opens external http(s) account names directly in a new tab', () => {
    render(<AccountNewTabLink name="https://newapi.lldapi.com" accountId={12} />)
    const link = screen.getByRole('link', { name: 'https://newapi.lldapi.com' })
    expect(link).toHaveAttribute('href', 'https://newapi.lldapi.com/')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  })

  it('opens non-URL account names in /admin/accounts?search=... in a new tab', () => {
    render(<AccountNewTabLink name="claude-pool-01" accountId={99} />)
    const link = screen.getByRole('link', { name: 'claude-pool-01' })
    expect(link).toHaveAttribute('href', '/admin/accounts?search=claude-pool-01')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  })
})
