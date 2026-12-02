import { act, renderHook, waitFor } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { useLoadWhileShown } from './useLoadWhileShown'

it('discards late results and clears old rows when the current filtered load fails', async () => {
  let finish!: (rows: number[]) => void
  const pending = new Promise<number[]>(resolve => { finish = resolve })
  const load = vi.fn().mockResolvedValueOnce([1]).mockReturnValueOnce(pending).mockResolvedValueOnce([3]).mockRejectedValueOnce(Error('fixture'))
  const { result, rerender } = renderHook(({ version }) => useLoadWhileShown<number[]>({ version, load, isActive: true,
    clearOnFailure: true, isKept: () => true }), { initialProps: { version: 'A' } })
  await waitFor(() => expect(result.current.answer).toEqual([1]))
  rerender({ version: 'B' }); rerender({ version: 'C' })
  await waitFor(() => expect(result.current.answer).toEqual([3]))
  await act(async () => finish([2]))
  expect(result.current.answer).toEqual([3])
  rerender({ version: 'D' })
  await waitFor(() => expect(result.current.hasFailed).toBe(true))
  expect(result.current.answer).toBeNull()
})
