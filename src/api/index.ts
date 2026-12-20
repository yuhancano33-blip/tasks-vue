import { createDemoClient } from './demoClient'
import { createHttpClient } from './httpClient'
import type { TasksApi } from './types'

const apiUrl = import.meta.env.VITE_API_URL as string | undefined

/** True when the app runs without a backend and keeps data in the browser. */
export const isDemoMode = !apiUrl

export const api: TasksApi = apiUrl ? createHttpClient(apiUrl) : createDemoClient()
