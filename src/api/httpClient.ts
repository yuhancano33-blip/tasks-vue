import { ApiError, type AuthResponse, type Paged, type TaskInput, type TaskItem, type TaskQuery, type TasksApi, type TaskUpdate } from './types'

/** Talks to the real ASP.NET Core Tasks API. */
export function createHttpClient(baseUrl: string, fetchFn: typeof fetch = fetch): TasksApi {
  const root = baseUrl.replace(/\/$/, '')

  async function request<T>(path: string, init: RequestInit & { token?: string } = {}): Promise<T> {
    const headers: Record<string, string> = { Accept: 'application/json' }
    if (init.body) headers['Content-Type'] = 'application/json'
    if (init.token) headers.Authorization = `Bearer ${init.token}`

    const response = await fetchFn(`${root}${path}`, { ...init, headers })

    if (!response.ok) {
      let message = `Request failed (${response.status})`
      try {
        const problem = await response.json()
        message = problem.title ?? Object.values<string[]>(problem.errors ?? {}).flat()[0] ?? message
      } catch {
        // body was not JSON; keep the generic message
      }
      if (response.status === 401 && !init.token) message = 'Invalid email or password.'
      throw new ApiError(response.status, message)
    }

    return response.status === 204 ? (undefined as T) : ((await response.json()) as T)
  }

  return {
    register: (email, password) =>
      request<AuthResponse>('/api/auth/register', { method: 'POST', body: JSON.stringify({ email, password }) }),

    login: (email, password) =>
      request<AuthResponse>('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),

    listTasks: (token, query: TaskQuery) => {
      const params = new URLSearchParams({ page: String(query.page), pageSize: String(query.pageSize) })
      if (query.state) params.set('state', query.state)
      return request<Paged<TaskItem>>(`/api/tasks?${params}`, { token })
    },

    createTask: (token, input: TaskInput) =>
      request<TaskItem>('/api/tasks', { method: 'POST', token, body: JSON.stringify(input) }),

    updateTask: (token, id, input: TaskUpdate) =>
      request<TaskItem>(`/api/tasks/${id}`, { method: 'PUT', token, body: JSON.stringify(input) }),

    deleteTask: (token, id) => request<void>(`/api/tasks/${id}`, { method: 'DELETE', token })
  }
}
