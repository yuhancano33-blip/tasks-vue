import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import type { TaskItem } from '../api/types'
import TaskCard from '../components/TaskCard.vue'

const task = (overrides: Partial<TaskItem> = {}): TaskItem => ({
  id: 1,
  title: 'Prepare demo',
  description: 'Slides and code',
  state: 'Pending',
  dueDate: null,
  createdAt: new Date().toISOString(),
  updatedAt: null,
  ...overrides
})

describe('TaskCard', () => {
  it('shows the title and description', () => {
    const wrapper = mount(TaskCard, { props: { task: task() } })

    expect(wrapper.text()).toContain('Prepare demo')
    expect(wrapper.text()).toContain('Slides and code')
  })

  it('emits the new state when the select changes', async () => {
    const wrapper = mount(TaskCard, { props: { task: task() } })

    await wrapper.find('select').setValue('InProgress')

    expect(wrapper.emitted('change-state')?.[0]).toEqual(['InProgress'])
  })

  it('marks unfinished tasks with a past due date as overdue', () => {
    const wrapper = mount(TaskCard, { props: { task: task({ dueDate: '2020-01-10T00:00:00Z' }) } })

    expect(wrapper.find('.due').classes()).toContain('overdue')
    expect(wrapper.text()).toContain('Overdue')
  })

  it('does not flag finished tasks as overdue', () => {
    const wrapper = mount(TaskCard, { props: { task: task({ dueDate: '2020-01-10T00:00:00Z', state: 'Done' }) } })

    expect(wrapper.find('.due').classes()).not.toContain('overdue')
  })
})
