import type { ChangeEvent, FormEvent } from 'react'
import { useEffect, useMemo, useState } from 'react'
import { CheckCircle2, ClipboardList, Loader2, Plus, Trash2 } from 'lucide-react'
import './App.css'

type Priority = 'Low' | 'Normal' | 'High'

type Task = {
  id: number
  title: string
  notes: string
  priority: Priority
  completed: boolean
  created_at: string
}

type TaskForm = {
  title: string
  notes: string
  priority: Priority
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'Something went wrong.'
}

function App() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [form, setForm] = useState<TaskForm>({
    title: '',
    notes: '',
    priority: 'Normal',
  })
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')

  const completedCount = useMemo(
    () => tasks.filter((task) => task.completed).length,
    [tasks],
  )
  const remainingCount = tasks.length - completedCount

  useEffect(() => {
    async function loadTasks() {
      try {
        // API fetching: request the saved task list from the Express server.
        const response = await fetch('/api/tasks')

        if (!response.ok) {
          throw new Error('Unable to load tasks.')
        }

        setTasks(await response.json())
      } catch (loadError) {
        setError(getErrorMessage(loadError))
      } finally {
        setIsLoading(false)
      }
    }

    loadTasks()
  }, [])

  function updateForm(
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) {
    // Keeps React state synced with the form fields.
    const { name, value } = event.target
    setForm((currentForm) => ({ ...currentForm, [name]: value }))
  }

  async function addTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setIsSaving(true)

    try {
      // Form mutation: send the new task to the API so it can be saved in SQLite.
      const response = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })

      if (!response.ok) {
        const body = await response.json()
        throw new Error(body.message || 'Unable to add task.')
      }

      const createdTask = await response.json()
      setTasks((currentTasks) => [createdTask, ...currentTasks])
      setForm({ title: '', notes: '', priority: 'Normal' })
    } catch (saveError) {
      setError(getErrorMessage(saveError))
    } finally {
      setIsSaving(false)
    }
  }

  async function toggleTask(task: Task) {
    setError('')
    const nextCompleted = !task.completed

    // Update the UI first so the completion action feels instant.
    setTasks((currentTasks) =>
      currentTasks.map((currentTask) =>
        currentTask.id === task.id
          ? { ...currentTask, completed: nextCompleted }
          : currentTask,
      ),
    )

    try {
      // Complete mutation: update the selected task's completed value.
      const response = await fetch(`/api/tasks/${task.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: nextCompleted }),
      })

      if (!response.ok) {
        throw new Error('Unable to update task.')
      }
    } catch (updateError) {
      setError(getErrorMessage(updateError))
      setTasks((currentTasks) =>
        currentTasks.map((currentTask) =>
          currentTask.id === task.id ? task : currentTask,
        ),
      )
    }
  }

  async function deleteTask(taskId: number) {
    setError('')

    try {
      // Delete mutation: remove the selected task from SQLite.
      const response = await fetch(`/api/tasks/${taskId}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        throw new Error('Unable to delete task.')
      }

      setTasks((currentTasks) =>
        currentTasks.filter((task) => task.id !== taskId),
      )
    } catch (deleteError) {
      setError(getErrorMessage(deleteError))
    }
  }

  return (
    <main className="app-shell">
      <section className="dashboard-header">
        <div>
          <p className="eyebrow">ReactApp3 SQLite Task Logger</p>
          <h1>Task dashboard</h1>
          <p className="header-copy">
            Track class work with a React form, API fetching, SQLite storage,
            completion updates, and deletes.
          </p>
        </div>

        <div className="summary-grid" aria-label="Task summary">
          <div className="summary-tile">
            <span>Total</span>
            <strong>{tasks.length}</strong>
          </div>
          <div className="summary-tile">
            <span>Open</span>
            <strong>{remainingCount}</strong>
          </div>
          <div className="summary-tile">
            <span>Done</span>
            <strong>{completedCount}</strong>
          </div>
        </div>
      </section>

      {error && <div className="alert alert-danger">{error}</div>}

      <section className="workspace-grid">
        <form className="task-form" onSubmit={addTask}>
          <div className="section-title">
            <Plus size={20} aria-hidden="true" />
            <h2>Add task</h2>
          </div>

          <div className="mb-3">
            <label className="form-label" htmlFor="title">
              Task title
            </label>
            <input
              className="form-control form-control-lg"
              id="title"
              name="title"
              onChange={updateForm}
              placeholder="Enter a task"
              required
              value={form.title}
            />
          </div>

          <div className="mb-3">
            <label className="form-label" htmlFor="notes">
              Notes
            </label>
            <textarea
              className="form-control"
              id="notes"
              name="notes"
              onChange={updateForm}
              placeholder="Add context or due date"
              rows={4}
              value={form.notes}
            />
          </div>

          <div className="mb-4">
            <label className="form-label" htmlFor="priority">
              Priority
            </label>
            <select
              className="form-select"
              id="priority"
              name="priority"
              onChange={updateForm}
              value={form.priority}
            >
              <option>Low</option>
              <option>Normal</option>
              <option>High</option>
            </select>
          </div>

          <button className="btn btn-primary w-100" disabled={isSaving}>
            {isSaving ? (
              <>
                <Loader2 className="spin" size={18} aria-hidden="true" />
                Saving
              </>
            ) : (
              <>
                <Plus size={18} aria-hidden="true" />
                Add task
              </>
            )}
          </button>
        </form>

        <section className="task-list">
          <div className="section-title">
            <ClipboardList size={20} aria-hidden="true" />
            <h2>Tasks from SQLite</h2>
          </div>

          {isLoading ? (
            <div className="empty-state">
              <Loader2 className="spin" size={28} aria-hidden="true" />
              Loading tasks
            </div>
          ) : tasks.length === 0 ? (
            <div className="empty-state">No tasks yet. Add one to begin.</div>
          ) : (
            <div className="task-stack">
              {tasks.map((task) => (
                <article
                  className={`task-item ${task.completed ? 'is-complete' : ''}`}
                  key={task.id}
                >
                  <button
                    className="complete-toggle"
                    onClick={() => toggleTask(task)}
                    title={
                      task.completed
                        ? 'Mark task incomplete'
                        : 'Mark task complete'
                    }
                    type="button"
                  >
                    <CheckCircle2 size={22} aria-hidden="true" />
                  </button>

                  <div className="task-content">
                    <div className="task-heading">
                      <h3>{task.title}</h3>
                      <span className={`priority ${task.priority.toLowerCase()}`}>
                        {task.priority}
                      </span>
                    </div>
                    {task.notes && <p>{task.notes}</p>}
                  </div>

                  <button
                    className="delete-button"
                    onClick={() => deleteTask(task.id)}
                    title="Delete task"
                    type="button"
                  >
                    <Trash2 size={20} aria-hidden="true" />
                  </button>
                </article>
              ))}
            </div>
          )}
        </section>
      </section>
    </main>
  )
}

export default App
