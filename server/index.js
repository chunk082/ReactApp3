import cors from 'cors'
import express from 'express'
import sqlite3 from 'sqlite3'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const db = new sqlite3.Database(join(__dirname, 'tasks.sqlite'))
const app = express()
const port = process.env.PORT || 4000

app.use(cors())
app.use(express.json())

const run = (sql, params = []) =>
  new Promise((resolve, reject) => {
    db.run(sql, params, function handleRun(error) {
      if (error) {
        reject(error)
        return
      }

      resolve({ id: this.lastID, changes: this.changes })
    })
  })

const all = (sql, params = []) =>
  new Promise((resolve, reject) => {
    db.all(sql, params, (error, rows) => {
      if (error) {
        reject(error)
        return
      }

      resolve(rows)
    })
  })

const get = (sql, params = []) =>
  new Promise((resolve, reject) => {
    db.get(sql, params, (error, row) => {
      if (error) {
        reject(error)
        return
      }

      resolve(row)
    })
  })

async function initializeDatabase() {
  await run(`
    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      notes TEXT DEFAULT '',
      priority TEXT DEFAULT 'Normal',
      completed INTEGER DEFAULT 0,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `)

  const { total } = await get('SELECT COUNT(*) AS total FROM tasks')

  if (total === 0) {
    await run(
      'INSERT INTO tasks (title, notes, priority) VALUES (?, ?, ?)',
      ['Finish React assignment', 'Build data fetching and form mutations.', 'High'],
    )
    await run(
      'INSERT INTO tasks (title, notes, priority) VALUES (?, ?, ?)',
      ['Record demo screenshots', 'Show the Bootstrap UI and SQLite task flow.', 'Normal'],
    )
  }
}

function normalizeTask(row) {
  return {
    ...row,
    completed: Boolean(row.completed),
  }
}

app.get('/api/tasks', async (request, response) => {
  const rows = await all('SELECT * FROM tasks ORDER BY completed, id DESC')
  response.json(rows.map(normalizeTask))
})

app.post('/api/tasks', async (request, response) => {
  const title = request.body.title?.trim()
  const notes = request.body.notes?.trim() || ''
  const priority = request.body.priority || 'Normal'

  if (!title) {
    response.status(400).json({ message: 'Task title is required.' })
    return
  }

  const result = await run(
    'INSERT INTO tasks (title, notes, priority) VALUES (?, ?, ?)',
    [title, notes, priority],
  )
  const task = await get('SELECT * FROM tasks WHERE id = ?', [result.id])

  response.status(201).json(normalizeTask(task))
})

app.patch('/api/tasks/:id', async (request, response) => {
  const completed = request.body.completed ? 1 : 0
  const result = await run('UPDATE tasks SET completed = ? WHERE id = ?', [
    completed,
    request.params.id,
  ])

  if (result.changes === 0) {
    response.status(404).json({ message: 'Task not found.' })
    return
  }

  const task = await get('SELECT * FROM tasks WHERE id = ?', [request.params.id])

  if (!task) {
    response.status(404).json({ message: 'Task not found.' })
    return
  }

  response.json(normalizeTask(task))
})

app.delete('/api/tasks/:id', async (request, response) => {
  const result = await run('DELETE FROM tasks WHERE id = ?', [request.params.id])

  if (result.changes === 0) {
    response.status(404).json({ message: 'Task not found.' })
    return
  }

  response.status(204).end()
})

await initializeDatabase()

app.listen(port, () => {
  console.log(`SQLite task API running at http://localhost:${port}`)
})
