import { Hono } from 'hono'
import { isAdmin } from '../auth.js'
import { Note } from '../models/index.js'

const notes = new Hono()

notes.delete('/:id', async (c) => {
  const note = await Note.findByPk(c.req.param('id'))

  if (!note) {
    return c.json({ message: 'ノートが見つかりません' }, 404)
  }

  // ノートは、書いた本人か管理者だけが削除できる
  const user = c.get('user')
  if (note.userId !== user.id && !isAdmin(user)) {
    return c.json({ message: 'このノートを削除できるのは、書いた本人か管理者だけです' }, 403)
  }

  await note.destroy()
  return c.body(null, 204)
})

export default notes
