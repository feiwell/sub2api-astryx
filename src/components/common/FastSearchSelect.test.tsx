import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { FastSearchSelect } from './FastSearchSelect'

describe('FastSearchSelect', () => {
  const manyOptions = [
    { value: '__all__', label: '全部分组' },
    ...Array.from({ length: 150 }, (_, i) => ({ value: String(i + 1), label: `Group-${i + 1}` })),
  ]

  it('mounts 0 options when closed, windows to 32 options on open, and filters across all 151 options', async () => {
    const onChange = vi.fn()
    const user = userEvent.setup()
    render(<FastSearchSelect label="分组" options={manyOptions} value="__all__" onChange={onChange} />)

    expect(screen.queryAllByRole('option')).toHaveLength(0)

    await user.click(screen.getByRole('button', { name: '分组' }))
    expect(screen.getAllByRole('option')).toHaveLength(32)

    const input = screen.getByRole('textbox', { name: '分组' })
    await user.type(input, 'Group-149')
    const filtered = screen.getAllByRole('option')
    expect(filtered).toHaveLength(1)
    expect(filtered[0]).toHaveTextContent('Group-149')

    await user.click(filtered[0])
    expect(onChange).toHaveBeenCalledWith('149')
  })
})
