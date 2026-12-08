import { beforeEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, Outlet, RouterProvider } from 'react-router'
import { PageStage, PageTurnContext, PageTurnLink, usePageTurn, useTurnTo } from './PageTurn'

const { preloadPageCode } = vi.hoisted(() => ({
  preloadPageCode: vi.fn<(href: string) => Promise<void>>(),
}))

vi.mock('~/router/pageCode', () => ({
  isPageCodeReady: () => true,
  preloadPageCode,
}))

beforeEach(() => {
  preloadPageCode.mockReset()
  preloadPageCode.mockResolvedValue(undefined)
})

function ProfileButton() {
  const turnTo = useTurnTo()
  return (
    <button type="button" onClick={() => turnTo('/profile')}>
      Profile
    </button>
  )
}

function Shell() {
  const { turnTo, pathname } = usePageTurn()
  return (
    <PageTurnContext value={turnTo}>
      <nav>
        <PageTurnLink href="/keys">Keys</PageTurnLink>
        <PageTurnLink href="/usage">Usage</PageTurnLink>
        <ProfileButton />
      </nav>
      <p>Marked: {pathname}</p>
      <PageStage>
        <Outlet />
      </PageStage>
    </PageTurnContext>
  )
}

function renderShell(at = '/dashboard') {
  const router = createMemoryRouter(
    [
      {
        element: <Shell />,
        children: ['dashboard', 'keys', 'usage', 'profile'].map((name) => ({
          path: `/${name}`,
          element: <h1>{name} page</h1>,
        })),
      },
    ],
    { initialEntries: [at] },
  )
  render(<RouterProvider router={router} />)
  return router
}

describe('instant side nav navigation', () => {
  it('navigates immediately on link press and updates marked pathname', async () => {
    const user = userEvent.setup()
    renderShell()

    await user.click(screen.getByRole('link', { name: 'Keys' }))

    expect(await screen.findByRole('heading', { name: 'keys page' })).toBeInTheDocument()
    expect(screen.getByText('Marked: /keys')).toBeInTheDocument()
    expect(preloadPageCode).toHaveBeenCalledWith('/keys')
  })

  it('navigates immediately for side nav controls using useTurnTo', async () => {
    const user = userEvent.setup()
    renderShell()

    await user.click(screen.getByRole('button', { name: 'Profile' }))

    expect(await screen.findByRole('heading', { name: 'profile page' })).toBeInTheDocument()
    expect(screen.getByText('Marked: /profile')).toBeInTheDocument()
  })

  it('leaves a press with a modifier key to the browser', () => {
    renderShell()
    let tookPress: boolean | undefined
    window.addEventListener(
      'click',
      (event) => {
        tookPress = event.defaultPrevented
        event.preventDefault()
      },
      { once: true },
    )

    fireEvent.click(screen.getByRole('link', { name: 'Keys' }), { ctrlKey: true })

    expect(tookPress).toBe(false)
    expect(screen.getByRole('heading', { name: 'dashboard page' })).toBeInTheDocument()
  })

  it('renders an external link without preloading app chunks', async () => {
    const user = userEvent.setup()
    render(
      <PageTurnLink href="https://example.test/docs" target="_blank">
        Docs
      </PageTurnLink>,
    )
    const link = screen.getByRole('link', { name: 'Docs' })
    await user.hover(link)
    expect(link).toHaveAttribute('href', 'https://example.test/docs')
    expect(preloadPageCode).not.toHaveBeenCalled()
  })

  it('updates correctly on browser back navigation', async () => {
    const user = userEvent.setup()
    const router = renderShell('/dashboard')
    await user.click(screen.getByRole('link', { name: 'Usage' }))
    await screen.findByRole('heading', { name: 'usage page' })

    await act(async () => {
      await router.navigate(-1)
    })

    expect(await screen.findByRole('heading', { name: 'dashboard page' })).toBeInTheDocument()
    expect(screen.getByText('Marked: /dashboard')).toBeInTheDocument()
  })
})
