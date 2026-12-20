export type TaskState = 'Pending' | 'InProgress' | 'Done'

export const TASK_STATES: TaskState[] = ['Pending', 'InProgress', 'Done']

export interface AuthResponse {
  token: string
  expiresAt: string
  email: string
}

export interface TaskItem {
  id: number
  title: string
  description: string | null
  state: TaskState
  dueDate: string | null
  createdAt: string
  updatedAt: string | null
}

export interface TaskInput {
  title: string
  description: string | null
  dueDate: string | null
}

export interface TaskUpdate extends TaskInput {
  state: TaskState
}

export interface Paged<T> {
  items: T[]
  page: number
  pageSize: number
  totalCount: number
}

export interface TaskQuery {
  state?: TaskState
  page: number
  pageSize: number
}

/** Error with the HTTP status and the API's problem-details title. */
export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

/** Everything the UI needs from the backend. Two implementations: real HTTP and an in-browser demo. */
export interface TasksApi {
  register(email: string, password: string): Promise<AuthResponse>
  login(email: string, password: string): Promise<AuthResponse>
  listTasks(token: string, query: TaskQuery): Promise<Paged<TaskItem>>
  createTask(token: string, input: TaskInput): Promise<TaskItem>
  updateTask(token: string, id: number, input: TaskUpdate): Promise<TaskItem>
  deleteTask(token: string, id: number): Promise<void>
}
