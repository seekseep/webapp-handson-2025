import express from 'express'
import Task from '../models/Task.js'

const router = express.Router()

router.get('/', async (req, res) => {
  const tasks = await Task.findAll({ order: [['id', 'ASC']] })
  res.json(tasks)
})

router.get('/:id', async (req, res) => {
  const task = await Task.findByPk(req.params.id)

  if (!task) {
    return res.status(404).json({ message: 'タスクが見つかりません' })
  }

  res.json(task)
})

router.post('/', async (req, res) => {
  // 本文が JSON でないときは req.body が undefined なので、空のオブジェクトとして扱う
  const body = req.body ?? {}
  const title = String(body.title ?? '').trim()

  if (title === '') {
    return res.status(400).json({ message: 'タイトルを入力してください' })
  }

  const task = await Task.create({
    title,
    description: String(body.description ?? ''),
    done: Boolean(body.done),
  })

  res.status(201).json(task)
})

router.put('/:id', async (req, res) => {
  const task = await Task.findByPk(req.params.id)

  if (!task) {
    return res.status(404).json({ message: 'タスクが見つかりません' })
  }

  const body = req.body ?? {}
  const title = String(body.title ?? '').trim()

  if (title === '') {
    return res.status(400).json({ message: 'タイトルを入力してください' })
  }

  await task.update({
    title,
    description: String(body.description ?? ''),
    done: Boolean(body.done),
  })

  res.json(task)
})

router.delete('/:id', async (req, res) => {
  const task = await Task.findByPk(req.params.id)

  if (!task) {
    return res.status(404).json({ message: 'タスクが見つかりません' })
  }

  await task.destroy()

  res.status(204).end()
})

export default router
