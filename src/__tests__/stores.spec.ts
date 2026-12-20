import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vitest'
import { useAuthStore } from '../stores/auth'
import { PAGE_SIZE, useTasksStore } from '../stores/tasks'

// No VITE_API_URL in tests, so the stores use the in-browser demo client (jsdom localStorage).
describe('stores', () => {
  beforeEach(() => {
    localStorage.clear()
    setActivePinia(createPinia())
  })

  it('keeps the session after login and clears it on logout', async () => {
    const auth = useAuthStore()

    await auth.register('ana@test.com', 'password123')

    expect(auth.isAuthenticated).toBe(true)
    expect(localStorage.getItem('tasks-vue-session')).toContain('ana@test.com')

    auth.logout()
    expect(auth.isAuthenticated).toBe(false)
    expect(localStorage.getItem('tasks-vue-session')).toBeNull()
  })

  it('creates tasks and paginates them', async () => {
    await useAuthStore().register('list@test.com', 'password123')
    const tasks = useTasksStore()

    for (let i = 1; i <= PAGE_SIZE + 1; i++) {
      await tasks.create({ title: `Task ${i}`, description: null, dueDate: null })
    }

    expect(tasks.totalCount).toBe(PAGE_SIZE + 1)
    expect(tasks.items).toHaveLength(PAGE_SIZE)
    expect(tasks.totalPages).toBe(2)

    await tasks.goToPage(2)
    expect(tasks.items).toHaveLength(1)
  })

  it('drops a task from a filtered list when its state changes', async () => {
    await useAuthStore().register('filter@test.com', 'password123')
    const tasks = useTasksStore()
    await tasks.create({ title: 'Write tests', description: null, dueDate: null })
    await tasks.setFilter('Pending')

    await tasks.changeState(tasks.items[0], 'Done')

    expect(tasks.items).toHaveLength(0)
    await tasks.setFilter('Done')
    expect(tasks.items[0].title).toBe('Write tests')
  })

  it('shows a clear error when the request fails', async () => {
    await useAuthStore().register('err@test.com', 'password123')
    const tasks = useTasksStore()

    const ok = await tasks.create({ title: '   ', description: null, dueDate: null })

    expect(ok).toBe(false)
    expect(tasks.error).toBe('The title is required.')
  })
})
