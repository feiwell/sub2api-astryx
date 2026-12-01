import { afterEach, describe, expect, it, vi } from 'vitest'
import { apiClient } from '@/api/client'
import { getAll as getAllGroups } from '@/api/admin/groups'
import { getAll as getAllProxies } from '@/api/admin/proxies'
import { cachedList, clearCachedLists } from '@/api/lookupCache'

afterEach(() => {
  clearCachedLists()
  vi.restoreAllMocks()
  vi.useRealTimers()
})

function stubGet(data: unknown[]) {
  return vi.spyOn(apiClient, 'get').mockImplementation(async () => ({ data }))
}

describe('admin lookup lists', () => {
  it('shares one request between callers and hands each its own array', async () => {
    const get = stubGet([{ id: 1 }])
    const [first, second] = await Promise.all([getAllGroups(), getAllGroups()])
    expect(get).toHaveBeenCalledTimes(1)
    expect(first).toEqual(second)
    first.pop()
    expect(await getAllGroups()).toEqual([{ id: 1 }])
  })

  it('keeps lists for different parameters apart', async () => {
    const get = stubGet([])
    await getAllGroups()
    await getAllGroups('openai')
    expect(get).toHaveBeenCalledTimes(2)
  })

  it('asks again once the entry is 30 seconds old', async () => {
    vi.useFakeTimers()
    const get = stubGet([])
    await getAllProxies()
    vi.advanceTimersByTime(29_000)
    await getAllProxies()
    expect(get).toHaveBeenCalledTimes(1)
    vi.advanceTimersByTime(2_000)
    await getAllProxies()
    expect(get).toHaveBeenCalledTimes(2)
  })

  it('does not keep a failed request', async () => {
    const load = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce([1])
    await expect(cachedList('/admin/groups/all?x', load)).rejects.toThrow('offline')
    await expect(cachedList('/admin/groups/all?x', load)).resolves.toEqual([1])
  })

  it('drops the lists of a resource when it is written to', async () => {
    const get = stubGet([])
    await getAllGroups()
    await getAllProxies()
    // A write through the client runs the request interceptors; the adapter never reaches the network.
    await apiClient.put('/admin/groups/7', {}, { adapter: async (config) => ({ data: { code: 0, data: {} }, status: 200, statusText: 'OK', headers: {}, config }) })
    await getAllGroups()
    await getAllProxies()
    expect(get.mock.calls.map(([url]) => url)).toEqual(['/admin/groups/all', '/admin/proxies/all', '/admin/groups/all'])
  })
})
