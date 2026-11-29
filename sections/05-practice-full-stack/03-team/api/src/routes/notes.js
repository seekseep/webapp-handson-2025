import express from 'express'
import { Note } from '../models/index.js'

const router = express.Router()

router.delete('/:id', async (req, res) => {
  const note = await Note.findByPk(req.params.id)

  if (!note) {
    return res.status(404).json({ message: 'ノートが見つかりません' })
  }

  await note.destroy()
  res.status(204).end()
})

export default router
