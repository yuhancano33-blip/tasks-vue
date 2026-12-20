import { ApiError, type AuthResponse, type TaskItem, type TasksApi } from './types'

interface DemoDb {
  users: { email: string; password: string }[]
  tasks: (TaskItem & { owner: string })[]
  nextId: number
}

const KEY = 'tasks-vue-demo'

/**
 * In-browser stand-in for the Tasks API, used when no API URL is configured
 * (for example on GitHub Pages). It follows the same rules as the real API:
 * unique emails, 8+ character passwords and per-user tasks.
 * The "token" is simply the user's email; this is a demo, not security.
 */
export function createDemoClient(storage: Pick<Storage, 'getItem' | 'setItem'> = localStorage): TasksApi {
  const load = (): DemoDb => {
    try {
      const raw = storage.getItem(KEY)
      if (raw) return JSON.parse(raw) as DemoDb
    } catch {
      // corrupted or unavailable storage: start fresh
    }
    return { users: [], tasks: [], nextId: 1 }
  }
  const save = (db: DemoDb) => {
    try {
      storage.setItem(KEY, JSON.stringify(db))
    } catch {
      // storage full or blocked: the demo keeps working for this session
    }
  }

  const auth = (email: string): AuthResponse => ({
    token: email,
    email,
    expiresAt: new Date(Date.now() + 60 * 60 * 1000).toISOString()
  })

  const owned = (db: DemoDb, token: string, id: number) => {
    const task = db.tasks.find((t) => t.id === id && t.owner === token)
    if (!task) throw new ApiError(404, 'Task not found.')
    return task
  }

  const strip = ({ owner: _owner, ...task }: TaskItem & { owner: string }): TaskItem => task

  const delay = <T>(value: T) => new Promise<T>((resolve) => setTimeout(() => resolve(value), 120))

  return {
    async register(email, password) {
      const db = load()
      const normalized = email.trim().toLowerCase()
      if (password.length < 8) throw new ApiError(400, 'The password must have at least 8 characters.')
      if (db.users.some((u) => u.email === normalized)) throw new ApiError(409, 'The email is already registered.')
      db.users.push({ email: normalized, password })
      save(db)
      return delay(auth(normalized))
    },

    async login(email, password) {
      const db = load()
      const normalized = email.trim().toLowerCase()
      const user = db.users.find((u) => u.email === normalized && u.password === password)
      if (!user) throw new ApiError(401, 'Invalid email or password.')
      return delay(auth(normalized))
    },

    async listTasks(token, query) {
      const db = load()
      const mine = db.tasks
        .filter((t) => t.owner === token && (!query.state || t.state === query.state))
        .sort((a, b) => {
          if (a.dueDate && b.dueDate) return a.dueDate.localeCompare(b.dueDate)
          if (a.dueDate) return -1
          if (b.dueDate) return 1
          return b.createdAt.localeCompare(a.createdAt)
        })
      const start = (query.page - 1) * query.pageSize
      return delay({
        items: mine.slice(start, start + query.pageSize).map(strip),
        page: query.page,
        pageSize: query.pageSize,
        totalCount: mine.length
      })
    },

    async createTask(token, input) {
      const db = load()
      if (!input.title.trim()) throw new ApiError(400, 'The title is required.')
      const task = {
        id: db.nextId++,
        title: input.title.trim(),
        description: input.description,
        dueDate: input.dueDate,
        state: 'Pending' as const,
        createdAt: new Date().toISOString(),
        updatedAt: null,
        owner: token
      }
      db.tasks.push(task)
      save(db)
      return delay(strip(task))
    },

    async updateTask(token, id, input) {
      const db = load()
      const task = owned(db, token, id)
      Object.assign(task, {
        title: input.title.trim(),
        description: input.description,
        dueDate: input.dueDate,
        state: input.state,
        updatedAt: new Date().toISOString()
      })
      save(db)
      return delay(strip(task))
    },

    async deleteTask(token, id) {
      const db = load()
      owned(db, token, id)
      db.tasks = db.tasks.filter((t) => t.id !== id)
      save(db)
      return delay(undefined)
    }
  }
}
