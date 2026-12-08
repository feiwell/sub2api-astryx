import {
  memo,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type UIEvent,
} from 'react'
import { createPortal } from 'react-dom'
import { Icon } from '@astryxdesign/core/Icon'
import {
  CheckIcon,
  ChevronDownIcon,
  MagnifyingGlassIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline'

export interface FastSelectOption {
  value: string
  label: string
}

const INITIAL_VISIBLE = 32
const LOAD_MORE_STEP = 48

export const FastSearchSelect = memo(function FastSearchSelect({
  label,
  options,
  value,
  onChange,
  searchPlaceholder = '搜索...',
  emptySearchText = '无匹配项',
  width = '100%',
  isDisabled = false,
}: {
  label: string
  options: readonly FastSelectOption[]
  value: string
  onChange: (value: string) => void
  searchPlaceholder?: string
  emptySearchText?: string
  width?: string | number
  isDisabled?: boolean
}) {
  const [isOpen, setIsOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [visibleLimit, setVisibleLimit] = useState(INITIAL_VISIBLE)
  const [activeIndex, setActiveIndex] = useState(0)
  const [popupStyle, setPopupStyle] = useState<CSSProperties>({})

  const labelId = useId()
  const listboxId = useId()
  const triggerRef = useRef<HTMLButtonElement>(null)
  const popupRef = useRef<HTMLDivElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  const selectedOption = useMemo(
    () => options.find((opt) => opt.value === value) ?? options[0],
    [options, value],
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return options
    return options.filter((opt) => opt.label.toLowerCase().includes(q))
  }, [options, query])

  const shown = useMemo(
    () => (filtered.length > visibleLimit ? filtered.slice(0, visibleLimit) : filtered),
    [filtered, visibleLimit],
  )

  const updatePosition = useCallback(() => {
    const btn = triggerRef.current
    if (!btn) return
    const rect = btn.getBoundingClientRect()
    const vw = window.innerWidth || 1024
    const vh = window.innerHeight || 768
    const w = Math.min(Math.max(rect.width, 200), vw - 16)
    const left = Math.max(8, Math.min(rect.left, vw - w - 8))
    const spaceBelow = vh - rect.bottom - 12
    const spaceAbove = rect.top - 12
    const placeAbove = spaceBelow < 220 && spaceAbove > spaceBelow

    if (placeAbove) {
      setPopupStyle({
        position: 'fixed',
        left,
        bottom: vh - rect.top + 4,
        width: w,
        maxHeight: Math.min(330, Math.max(160, spaceAbove)),
        zIndex: 9000,
      })
    } else {
      setPopupStyle({
        position: 'fixed',
        left,
        top: rect.bottom + 4,
        width: w,
        maxHeight: Math.min(330, Math.max(160, spaceBelow)),
        zIndex: 9000,
      })
    }
  }, [])

  const openMenu = useCallback(() => {
    if (isDisabled) return
    setQuery('')
    const idx = options.findIndex((opt) => opt.value === value)
    const startIdx = idx >= 0 ? idx : 0
    setActiveIndex(startIdx)
    setVisibleLimit(Math.max(INITIAL_VISIBLE, startIdx + 12))
    updatePosition()
    setIsOpen(true)
  }, [isDisabled, options, updatePosition, value])

  const closeMenu = useCallback((restoreFocus = false) => {
    setIsOpen(false)
    if (restoreFocus) {
      triggerRef.current?.focus()
    }
  }, [])

  useLayoutEffect(() => {
    if (!isOpen) return
    updatePosition()
    const raf = requestAnimationFrame(() => {
      searchInputRef.current?.focus({ preventScroll: true })
    })
    const onScrollOrResize = (e: Event) => {
      // Scrolling inside the dropdown listbox itself doesn't move the trigger
      if (popupRef.current && e.target instanceof Node && popupRef.current.contains(e.target)) {
        return
      }
      updatePosition()
    }
    window.addEventListener('resize', onScrollOrResize, { passive: true })
    window.addEventListener('scroll', onScrollOrResize, { capture: true, passive: true })
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onScrollOrResize)
      window.removeEventListener('scroll', onScrollOrResize, true)
    }
  }, [isOpen, updatePosition])

  useEffect(() => {
    if (!isOpen) return
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null
      if (!target) return
      if (triggerRef.current?.contains(target) || popupRef.current?.contains(target)) return
      setIsOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown, true)
    return () => document.removeEventListener('pointerdown', onPointerDown, true)
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return
    const listEl = listRef.current
    if (!listEl) return
    const activeEl = listEl.querySelector<HTMLElement>(`[data-opt-idx="${activeIndex}"]`)
    activeEl?.scrollIntoView?.({ block: 'nearest' })
  }, [activeIndex, isOpen])

  const selectValue = useCallback(
    (nextValue: string) => {
      setIsOpen(false)
      if (nextValue !== value) {
        onChange(nextValue)
      }
    },
    [onChange, value],
  )

  const handleListScroll = useCallback(
    (e: UIEvent<HTMLDivElement>) => {
      if (visibleLimit >= filtered.length) return
      const el = e.currentTarget
      if (el.scrollTop + el.clientHeight >= el.scrollHeight - 80) {
        setVisibleLimit((lim) => Math.min(filtered.length, lim + LOAD_MORE_STEP))
      }
    },
    [filtered.length, visibleLimit],
  )

  const handleSearchKeyDown = useCallback(
    (e: KeyboardEvent<HTMLInputElement>) => {
      if ((e.nativeEvent as globalThis.KeyboardEvent).isComposing) return
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        setActiveIndex((prev) => {
          const next = Math.min(filtered.length - 1, prev + 1)
          if (next >= visibleLimit - 4) {
            setVisibleLimit((lim) => Math.min(filtered.length, lim + LOAD_MORE_STEP))
          }
          return Math.max(0, next)
        })
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setActiveIndex((prev) => Math.max(0, prev - 1))
      } else if (e.key === 'Enter') {
        e.preventDefault()
        const target = filtered[activeIndex]
        if (target) selectValue(target.value)
      } else if (e.key === 'Escape') {
        e.preventDefault()
        closeMenu(true)
      } else if (e.key === 'Tab') {
        setIsOpen(false)
      }
    },
    [activeIndex, closeMenu, filtered, selectValue, visibleLimit],
  )

  return (
    <div className="fast-select-field" style={{ width }}>
      <span id={labelId} className="fast-select-label" onClick={() => triggerRef.current?.focus()}>
        {label}
      </span>
      <button
        ref={triggerRef}
        type="button"
        disabled={isDisabled}
        aria-labelledby={labelId}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={isOpen ? listboxId : undefined}
        className={'fast-select-trigger' + (isOpen ? ' is-open' : '')}
        onClick={() => (isOpen ? closeMenu() : openMenu())}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
            if (!isOpen) {
              e.preventDefault()
              openMenu()
            }
          }
        }}
      >
        <span className="fast-select-trigger__text">{selectedOption?.label ?? ''}</span>
        <span className={'fast-select-trigger__chevron' + (isOpen ? ' is-open' : '')} aria-hidden="true">
          <Icon icon={ChevronDownIcon} size="sm" color="secondary" />
        </span>
      </button>

      {isOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div ref={popupRef} className="fast-select-popup" style={popupStyle}>
            <div className="fast-select-search">
              <Icon icon={MagnifyingGlassIcon} size="sm" color="secondary" />
              <input
                ref={searchInputRef}
                type="text"
                className="fast-select-search__input"
                value={query}
                placeholder={searchPlaceholder}
                aria-label={label}
                aria-controls={listboxId}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setActiveIndex(0)
                  setVisibleLimit(INITIAL_VISIBLE)
                }}
                onKeyDown={handleSearchKeyDown}
              />
              {query && (
                <button
                  type="button"
                  className="fast-select-search__clear"
                  aria-label="Clear"
                  onClick={() => {
                    setQuery('')
                    setActiveIndex(0)
                    setVisibleLimit(INITIAL_VISIBLE)
                    searchInputRef.current?.focus()
                  }}
                >
                  <Icon icon={XMarkIcon} size="xsm" />
                </button>
              )}
            </div>
            <div
              ref={listRef}
              id={listboxId}
              role="listbox"
              aria-labelledby={labelId}
              className="fast-select-list"
              onScroll={handleListScroll}
            >
              {shown.length === 0 ? (
                <div className="fast-select-empty">{emptySearchText}</div>
              ) : (
                shown.map((opt, idx) => {
                  const isSelected = opt.value === value
                  const isKeyActive = idx === activeIndex
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      role="option"
                      data-opt-idx={idx}
                      aria-selected={isSelected}
                      className={
                        'fast-select-option' +
                        (isSelected ? ' is-selected' : '') +
                        (isKeyActive ? ' is-key-active' : '')
                      }
                      onClick={() => selectValue(opt.value)}
                    >
                      <span className="fast-select-option__label">{opt.label}</span>
                      {isSelected && (
                        <span className="fast-select-option__check" aria-hidden="true">
                          <Icon icon={CheckIcon} size="sm" />
                        </span>
                      )}
                    </button>
                  )
                })
              )}
            </div>
          </div>,
          triggerRef.current?.closest('[data-astryx-theme]') || document.body,
        )}
    </div>
  )
})
