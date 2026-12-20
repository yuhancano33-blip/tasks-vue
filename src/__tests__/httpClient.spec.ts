import { describe, expect, it, vi } from 'vitest'
import { createHttpClient } from '../api/httpClient'

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

describe('http client', () => {
  it('sends the token and query string when listing tasks', async () => {
    const fetchFn = vi.fn().mockResolvedValue(json(200, { items: [], page: 2, pageSize: 6, totalCount: 0 }))
    const api = createHttpClient('http://localhost:5275/', fetchFn)

    await api.listTasks('abc', { state: 'Done', page: 2, pageSize: 6 })

    const [url, init] = fetchFn.mock.calls[0]
    expect(url).toBe('http://localhost:5275/api/tasks?page=2&pageSize=6&state=Done')
    expect(init.headers.Authorization).toBe('Bearer abc')
  })

  it('turns problem details into readable errors', async () => {
    const fetchFn = vi.fn().mockResolvedValue(json(409, { title: 'The email is already registered.' }))
    const api = createHttpClient('http://api', fetchFn)

    await expect(api.register('a@test.com', 'password123')).rejects.toMatchObject({
      status: 409,
      message: 'The email is already registered.'
    })
  })

  it('uses the first validation error when there is no title', async () => {
    const fetchFn = vi.fn().mockResolvedValue(json(400, { errors: { Title: ['The Title field is required.'] } }))
    const api = createHttpClient('http://api', fetchFn)

    await expect(api.createTask('t', { title: '', description: null, dueDate: null })).rejects.toThrow(
      'The Title field is required.'
    )
  })

  it('handles 204 responses on delete', async () => {
    const fetchFn = vi.fn().mockResolvedValue(new Response(null, { status: 204 }))
    const api = createHttpClient('http://api', fetchFn)

    await expect(api.deleteTask('t', 1)).resolves.toBeUndefined()
  })
})
