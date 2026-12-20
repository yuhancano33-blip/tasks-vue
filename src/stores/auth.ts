import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { api } from '../api'
import type { AuthResponse } from '../api/types'

const SESSION_KEY = 'tasks-vue-session'

function readSession(): AuthResponse | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    if (!raw) return null
    const session = JSON.parse(raw) as AuthResponse
    return new Date(session.expiresAt) > new Date() ? session : null
  } catch {
    return null
  }
}

export const useAuthStore = defineStore('auth', () => {
  const session = ref<AuthResponse | null>(readSession())

  const isAuthenticated = computed(() => session.value !== null)
  const token = computed(() => session.value?.token ?? '')
  const email = computed(() => session.value?.email ?? '')

  function setSession(value: AuthResponse | null) {
    session.value = value
    try {
      if (value) localStorage.setItem(SESSION_KEY, JSON.stringify(value))
      else localStorage.removeItem(SESSION_KEY)
    } catch {
      // storage unavailable: the session lives in memory only
    }
  }

  async function login(emailInput: string, password: string) {
    setSession(await api.login(emailInput, password))
  }

  async function register(emailInput: string, password: string) {
    setSession(await api.register(emailInput, password))
  }

  function logout() {
    setSession(null)
  }

  return { session, isAuthenticated, token, email, login, register, logout }
})
