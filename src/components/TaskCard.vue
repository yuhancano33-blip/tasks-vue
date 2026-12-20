<script setup lang="ts">
import { computed } from 'vue'
import { TASK_STATES, type TaskItem, type TaskState } from '../api/types'

const props = defineProps<{ task: TaskItem }>()
const emit = defineEmits<{
  (e: 'change-state', state: TaskState): void
  (e: 'delete'): void
}>()

const labels: Record<TaskState, string> = { Pending: 'Pending', InProgress: 'In progress', Done: 'Done' }

const overdue = computed(() => {
  if (!props.task.dueDate || props.task.state === 'Done') return false
  return new Date(props.task.dueDate) < new Date(new Date().toDateString())
})

const due = computed(() =>
  props.task.dueDate
    ? new Date(props.task.dueDate).toLocaleDateString(undefined, { day: 'numeric', month: 'short', timeZone: 'UTC' })
    : ''
)
</script>

<template>
  <article class="task" :class="`is-${task.state.toLowerCase()}`">
    <div class="task-main">
      <h3>{{ task.title }}</h3>
      <p v-if="task.description" class="muted">{{ task.description }}</p>
      <p v-if="due" class="due" :class="{ overdue }">{{ overdue ? 'Overdue since' : 'Due' }} {{ due }}</p>
    </div>
    <div class="task-actions">
      <label class="sr-only" :for="`state-${task.id}`">State of {{ task.title }}</label>
      <select
        :id="`state-${task.id}`"
        :value="task.state"
        @change="emit('change-state', ($event.target as HTMLSelectElement).value as TaskState)"
      >
        <option v-for="state in TASK_STATES" :key="state" :value="state">{{ labels[state] }}</option>
      </select>
      <button type="button" class="link danger" @click="emit('delete')">Delete</button>
    </div>
  </article>
</template>
