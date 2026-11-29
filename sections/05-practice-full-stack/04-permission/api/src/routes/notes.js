import express from 'express'
import { isAdmin } from '../auth.js'
import { Note } from '../models/index.js'

const router = express.Router()

router.delete('/:id', async (req, res) => {
  const note = await Note.findByPk(req.params.id)

  if (!note) {
    return res.status(404).json({ message: 'ノートが見つかりません' })
  }

  // ノートは、書いた本人か管理者だけが削除できる
  const user = req.user
  if (note.userId !== user.id && !isAdmin(user)) {
    return res.status(403).json({ message: 'このノートを削除できるのは、書いた本人か管理者だけです' })
  }

  await note.destroy()
  res.status(204).end()
})

export default router
