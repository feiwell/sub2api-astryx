import {
  memo,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type UIEvent,
} from 'react'
import { Popover } from '@astryxdesign/core/Popover'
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
  const labelId = useId()
  const listboxId = useId()
  const listRef = useRef<HTMLDivElement>(null)
  const triggerWrapRef = useRef<HTMLDivElement>(null)
  const [popupMinWidth, setPopupMinWidth] = useState<number>(220)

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

  const handleOpenChange = useCallback(
    (nextOpen: boolean) => {
      if (isDisabled && nextOpen) return
      if (nextOpen) {
        const w = triggerWrapRef.current?.offsetWidth
        if (w && w > 0) setPopupMinWidth(Math.max(200, w))
        setQuery('')
        const idx = options.findIndex((opt) => opt.value === value)
        const startIdx = idx >= 0 ? idx : 0
        setActiveIndex(startIdx)
        setVisibleLimit(Math.max(INITIAL_VISIBLE, startIdx + 12))
      }
      setIsOpen(nextOpen)
    },
    [isDisabled, options, value],
  )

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
        setIsOpen(false)
      }
    },
    [activeIndex, filtered, selectValue, visibleLimit],
  )

  const popupContent = isOpen ? (
    <div className="fast-select-popup" style={{ width: popupMinWidth }}>
      <div className="fast-select-search">
        <Icon icon={MagnifyingGlassIcon} size="sm" color="secondary" />
        <input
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
            aria-label=" Clear "
            onClick={() => {
              setQuery('')
              setActiveIndex(0)
              setVisibleLimit(INITIAL_VISIBLE)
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
    </div>
  ) : (
    <div />
  )

  return (
    <div className="fast-select-field" style={{ width }} ref={triggerWrapRef}>
      <span id={labelId} className="fast-select-label">
        {label}
      </span>
      <Popover
        isOpen={isOpen}
        onOpenChange={handleOpenChange}
        isEnabled={!isDisabled}
        placement="below"
        alignment="start"
        padding={0}
        hasCloseButton={false}
        label={label}
        content={popupContent}
      >
        {(triggerProps) => (
          <button
            {...triggerProps}
            type="button"
            disabled={isDisabled}
            aria-labelledby={labelId}
            className={'fast-select-trigger' + (isOpen ? ' is-open' : '')}
          >
            <span className="fast-select-trigger__text">{selectedOption?.label ?? ''}</span>
            <span className={'fast-select-trigger__chevron' + (isOpen ? ' is-open' : '')} aria-hidden="true">
              <Icon icon={ChevronDownIcon} size="sm" color="secondary" />
            </span>
          </button>
        )}
      </Popover>
    </div>
  )
})
