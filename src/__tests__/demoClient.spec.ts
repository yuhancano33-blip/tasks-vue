import { beforeEach, describe, expect, it } from 'vitest'
import { createDemoClient } from '../api/demoClient'
import { ApiError } from '../api/types'

function memoryStorage() {
  const data = new Map<string, string>()
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value)
  }
}

describe('demo client', () => {
  let api: ReturnType<typeof createDemoClient>

  beforeEach(() => {
    api = createDemoClient(memoryStorage())
  })

  it('registers and logs in with a normalized email', async () => {
    await api.register('  Ana@Test.com ', 'password123')

    const session = await api.login('ana@test.com', 'password123')

    expect(session.email).toBe('ana@test.com')
  })

  it('rejects duplicate emails and short passwords', async () => {
    await api.register('dup@test.com', 'password123')

    await expect(api.register('DUP@test.com', 'password123')).rejects.toMatchObject({ status: 409 })
    await expect(api.register('new@test.com', '123')).rejects.toMatchObject({ status: 400 })
  })

  it('rejects a wrong password', async () => {
    await api.register('a@test.com', 'password123')

    await expect(api.login('a@test.com', 'nope-nope')).rejects.toBeInstanceOf(ApiError)
  })

  it('keeps tasks separate per user', async () => {
    const owner = await api.register('owner@test.com', 'password123')
    const other = await api.register('other@test.com', 'password123')
    const task = await api.createTask(owner.token, { title: 'Private', description: null, dueDate: null })

    const otherList = await api.listTasks(other.token, { page: 1, pageSize: 10 })

    expect(otherList.totalCount).toBe(0)
    await expect(api.deleteTask(other.token, task.id)).rejects.toMatchObject({ status: 404 })
  })

  it('filters by state and paginates', async () => {
    const { token } = await api.register('list@test.com', 'password123')
    for (let i = 1; i <= 5; i++) {
      await api.createTask(token, { title: `Task ${i}`, description: null, dueDate: null })
    }
    const first = (await api.listTasks(token, { page: 1, pageSize: 10 })).items[0]
    await api.updateTask(token, first.id, { ...first, state: 'Done' })

    const pending = await api.listTasks(token, { state: 'Pending', page: 2, pageSize: 3 })
    const done = await api.listTasks(token, { state: 'Done', page: 1, pageSize: 3 })

    expect(pending.totalCount).toBe(4)
    expect(pending.items).toHaveLength(1)
    expect(done.items[0].id).toBe(first.id)
  })
})
