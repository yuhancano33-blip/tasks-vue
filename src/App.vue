<script setup lang="ts">
import { useRouter } from 'vue-router'
import { isDemoMode } from './api'
import { useAuthStore } from './stores/auth'
import { useTasksStore } from './stores/tasks'

const auth = useAuthStore()
const tasks = useTasksStore()
const router = useRouter()

function signOut() {
  auth.logout()
  tasks.reset()
  router.push({ name: 'login' })
}
</script>

<template>
  <header class="topbar">
    <span class="brand">Tasks</span>
    <span v-if="isDemoMode" class="demo" title="No backend configured: data is saved in this browser">Demo mode</span>
    <div v-if="auth.isAuthenticated" class="account">
      <span class="email">{{ auth.email }}</span>
      <button type="button" class="link" @click="signOut">Sign out</button>
    </div>
  </header>
  <main class="page">
    <RouterView />
  </main>
</template>
