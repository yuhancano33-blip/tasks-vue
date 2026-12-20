import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { api } from '../api'
import { ApiError, type TaskInput, type TaskItem, type TaskState } from '../api/types'
import { useAuthStore } from './auth'

export const PAGE_SIZE = 6

export const useTasksStore = defineStore('tasks', () => {
  const auth = useAuthStore()

  const items = ref<TaskItem[]>([])
  const totalCount = ref(0)
  const page = ref(1)
  const filter = ref<TaskState | undefined>(undefined)
  const loading = ref(false)
  const error = ref('')

  const totalPages = computed(() => Math.max(1, Math.ceil(totalCount.value / PAGE_SIZE)))

  async function run<T>(action: () => Promise<T>): Promise<T | undefined> {
    error.value = ''
    try {
      return await action()
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        auth.logout()
        error.value = 'Your session expired. Sign in again.'
      } else {
        error.value = e instanceof Error ? e.message : 'Something went wrong.'
      }
      return undefined
    }
  }

  async function load() {
    loading.value = true
    const result = await run(() =>
      api.listTasks(auth.token, { state: filter.value, page: page.value, pageSize: PAGE_SIZE })
    )
    if (result) {
      items.value = result.items
      totalCount.value = result.totalCount
    }
    loading.value = false
  }

  async function setFilter(state: TaskState | undefined) {
    filter.value = state
    page.value = 1
    await load()
  }

  async function goToPage(target: number) {
    page.value = Math.min(Math.max(1, target), totalPages.value)
    await load()
  }

  async function create(input: TaskInput) {
    const created = await run(() => api.createTask(auth.token, input))
    if (created) await load()
    return created !== undefined
  }

  async function changeState(task: TaskItem, state: TaskState) {
    const updated = await run(() =>
      api.updateTask(auth.token, task.id, {
        title: task.title,
        description: task.description,
        dueDate: task.dueDate,
        state
      })
    )
    if (updated) {
      // A filtered list may no longer include the task, so reload instead of patching.
      if (filter.value && filter.value !== state) await load()
      else items.value = items.value.map((t) => (t.id === updated.id ? updated : t))
    }
  }

  async function remove(task: TaskItem) {
    await run(() => api.deleteTask(auth.token, task.id))
    if (!error.value) {
      if (items.value.length === 1 && page.value > 1) page.value -= 1
      await load()
    }
  }

  function reset() {
    items.value = []
    totalCount.value = 0
    page.value = 1
    filter.value = undefined
    error.value = ''
  }

  return { items, totalCount, page, filter, loading, error, totalPages, load, setFilter, goToPage, create, changeState, remove, reset }
})
