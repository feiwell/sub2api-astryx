import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { FastSearchSelect } from './FastSearchSelect'

describe('FastSearchSelect', () => {
  const manyOptions = [
    { value: '__all__', label: '全部分组' },
    ...Array.from({ length: 150 }, (_, i) => ({ value: String(i + 1), label: `Group-${i + 1}` })),
  ]

  it('positions popup directly under trigger, windows to 32 options, and filters across all 151 options', async () => {
    const onChange = vi.fn()
    const user = userEvent.setup()
    render(<FastSearchSelect label="分组" options={manyOptions} value="__all__" onChange={onChange} />)

    expect(screen.queryAllByRole('option')).toHaveLength(0)

    const trigger = screen.getByRole('button', { name: '分组' })
    vi.spyOn(trigger, 'getBoundingClientRect').mockReturnValue({
      x: 420,
      y: 224,
      left: 420,
      top: 224,
      right: 640,
      bottom: 256,
      width: 220,
      height: 32,
      toJSON: () => ({}),
    })

    await user.click(trigger)
    expect(screen.getAllByRole('option')).toHaveLength(32)

    const listbox = screen.getByRole('listbox', { name: '分组' })
    const popup = listbox.parentElement!
    expect(popup.style.left).toBe('420px')
    expect(popup.style.top).toBe('260px')
    expect(popup.style.width).toBe('220px')

    const input = screen.getByRole('textbox', { name: '分组' })
    await user.type(input, 'Group-149')
    const filtered = screen.getAllByRole('option')
    expect(filtered).toHaveLength(1)
    expect(filtered[0]).toHaveTextContent('Group-149')

    await user.click(filtered[0])
    expect(onChange).toHaveBeenCalledWith('149')
  })
})
