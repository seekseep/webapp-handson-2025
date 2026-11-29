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

export default router
