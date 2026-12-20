<script setup lang="ts">
import { onMounted, ref } from 'vue'
import type { TaskItem, TaskState } from '../api/types'
import TaskCard from '../components/TaskCard.vue'
import { useTasksStore } from '../stores/tasks'

const tasks = useTasksStore()

const title = ref('')
const description = ref('')
const dueDate = ref('')
const saving = ref(false)

const filters: { label: string; value: TaskState | undefined }[] = [
  { label: 'All', value: undefined },
  { label: 'Pending', value: 'Pending' },
  { label: 'In progress', value: 'InProgress' },
  { label: 'Done', value: 'Done' }
]

onMounted(() => tasks.load())

async function addTask() {
  if (!title.value.trim()) return
  saving.value = true
  const ok = await tasks.create({
    title: title.value.trim(),
    description: description.value.trim() || null,
    dueDate: dueDate.value ? new Date(`${dueDate.value}T00:00:00Z`).toISOString() : null
  })
  saving.value = false
  if (ok) {
    title.value = ''
    description.value = ''
    dueDate.value = ''
  }
}

function confirmDelete(task: TaskItem) {
  if (window.confirm(`Delete "${task.title}"?`)) tasks.remove(task)
}
</script>

<template>
  <section>
    <form class="new-task" @submit.prevent="addTask">
      <h1>Your tasks</h1>
      <div class="new-task-fields">
        <label class="grow">
          <span class="sr-only">Title</span>
          <input v-model="title" placeholder="What do you need to do?" maxlength="200" required />
        </label>
        <label>
          <span class="sr-only">Due date</span>
          <input v-model="dueDate" type="date" />
        </label>
        <button class="primary" type="submit" :disabled="saving || !title.trim()">Add task</button>
      </div>
      <label>
        <span class="sr-only">Description</span>
        <textarea v-model="description" rows="2" placeholder="Notes (optional)" maxlength="2000"></textarea>
      </label>
    </form>

    <div class="toolbar" role="group" aria-label="Filter by state">
      <button
        v-for="f in filters"
        :key="f.label"
        type="button"
        class="chip"
        :aria-pressed="tasks.filter === f.value"
        @click="tasks.setFilter(f.value)"
      >
        {{ f.label }}
      </button>
      <span class="count muted">{{ tasks.totalCount }} {{ tasks.totalCount === 1 ? 'task' : 'tasks' }}</span>
    </div>

    <p v-if="tasks.error" class="error" role="alert">{{ tasks.error }}</p>

    <p v-if="tasks.loading && !tasks.items.length" class="muted">Loading…</p>
    <p v-else-if="!tasks.items.length" class="empty">
      {{ tasks.filter ? 'No tasks with this state.' : 'No tasks yet. Add your first one above.' }}
    </p>

    <div class="list">
      <TaskCard
        v-for="task in tasks.items"
        :key="task.id"
        :task="task"
        @change-state="(state) => tasks.changeState(task, state)"
        @delete="confirmDelete(task)"
      />
    </div>

    <nav v-if="tasks.totalPages > 1" class="pager" aria-label="Pages">
      <button type="button" :disabled="tasks.page === 1" @click="tasks.goToPage(tasks.page - 1)">Previous</button>
      <span>Page {{ tasks.page }} of {{ tasks.totalPages }}</span>
      <button type="button" :disabled="tasks.page === tasks.totalPages" @click="tasks.goToPage(tasks.page + 1)">Next</button>
    </nav>
  </section>
</template>
