import {
  createContext,
  use,
  useCallback,
  useEffect,
  useRef,
  useState,
  type AnchorHTMLAttributes,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { RouterLink } from '~/lib/RouterLink'
import { preloadPageCode } from '~/router/pageCode'

/**
 * Fast, non-blocking sidebar navigation:
 * - No `document.startViewTransition()` viewport freeze while heavy tables/charts mount.
 * - Optimistic `pathname` updates at 0ms on click so the sidebar selection and top progress bar
 *   respond immediately even if a lazy chunk is still arriving over the network.
 */

export function useTurnsPages(): boolean {
  return false
}

export const PageTurnContext = createContext<(href: string) => void>(() => {})

export function usePageTurn(): { turnTo: (href: string) => void; pathname: string } {
  const navigate = useNavigate()
  const location = useLocation()
  const [pendingPath, setPendingPath] = useState<string | null>(null)
  const shownPath = useRef(location.pathname)

  useEffect(() => {
    shownPath.current = location.pathname
    setPendingPath(null)
  }, [location.pathname, location.key])

  const turnTo = useCallback(
    (href: string) => {
      const targetPath = href.split(/[?#]/, 1)[0] || href
      if (targetPath !== shownPath.current) {
        setPendingPath(targetPath)
      }
      void preloadPageCode(href)
      void navigate(href)
    },
    [navigate],
  )

  return { turnTo, pathname: pendingPath ?? location.pathname }
}

export function useTurnTo(): (href: string) => void {
  return use(PageTurnContext)
}

const isPlainPress = (event: MouseEvent) =>
  event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey

type PageTurnLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { ref?: Ref<HTMLAnchorElement>; to?: unknown }

export function PageTurnLink({
  href = '',
  to: _to,
  onClick,
  onPointerEnter,
  onPointerDown,
  onFocus,
  ...rest
}: PageTurnLinkProps) {
  const turnTo = use(PageTurnContext)
  if (!href.startsWith('/') || rest.target === '_blank' || rest.download !== undefined) {
    return (
      <RouterLink
        href={href}
        onClick={onClick}
        onPointerEnter={onPointerEnter}
        onPointerDown={onPointerDown}
        onFocus={onFocus}
        {...rest}
      />
    )
  }
  return (
    <Link
      {...rest}
      to={href}
      onPointerEnter={(event) => {
        onPointerEnter?.(event)
        void preloadPageCode(href)
      }}
      onPointerDown={(event) => {
        onPointerDown?.(event)
        void preloadPageCode(href)
      }}
      onFocus={(event) => {
        onFocus?.(event)
        void preloadPageCode(href)
      }}
      onClick={(event) => {
        onClick?.(event)
        if (event.defaultPrevented || !isPlainPress(event)) return
        event.preventDefault()
        turnTo(href)
      }}
    />
  )
}

export function PageStage({ children }: { children: ReactNode; placeOf?: (pathname: string) => number }) {
  const { pathname } = useLocation()
  return (
    <div key={pathname} className="page-stage page-stage--enter">
      {children}
    </div>
  )
}
