<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { isDemoMode } from '../api'
import { useAuthStore } from '../stores/auth'

const auth = useAuthStore()
const router = useRouter()

const mode = ref<'login' | 'register'>('login')
const email = ref('')
const password = ref('')
const error = ref('')
const busy = ref(false)

async function submit() {
  error.value = ''
  if (mode.value === 'register' && password.value.length < 8) {
    error.value = 'Use at least 8 characters for the password.'
    return
  }
  busy.value = true
  try {
    if (mode.value === 'login') await auth.login(email.value, password.value)
    else await auth.register(email.value, password.value)
    await router.push({ name: 'tasks' })
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Something went wrong.'
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <section class="auth-card">
    <h1>{{ mode === 'login' ? 'Sign in' : 'Create your account' }}</h1>
    <p class="muted">
      {{ isDemoMode ? 'Demo mode: create any account, it is stored only in this browser.' : 'Use your Tasks API account.' }}
    </p>

    <form @submit.prevent="submit" novalidate>
      <label>
        Email
        <input v-model.trim="email" type="email" autocomplete="email" required />
      </label>
      <label>
        Password
        <input
          v-model="password"
          type="password"
          :autocomplete="mode === 'login' ? 'current-password' : 'new-password'"
          required
        />
      </label>
      <p v-if="error" class="error" role="alert">{{ error }}</p>
      <button class="primary" type="submit" :disabled="busy || !email || !password">
        {{ busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account' }}
      </button>
    </form>

    <button type="button" class="link" @click="mode = mode === 'login' ? 'register' : 'login'; error = ''">
      {{ mode === 'login' ? "Don't have an account? Create one" : 'Already have an account? Sign in' }}
    </button>
  </section>
</template>
