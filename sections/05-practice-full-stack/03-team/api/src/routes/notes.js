import { Hono } from 'hono'
import { Note } from '../models/index.js'

const notes = new Hono()

notes.delete('/:id', async (c) => {
  const note = await Note.findByPk(c.req.param('id'))

  if (!note) {
    return c.json({ message: 'ノートが見つかりません' }, 404)
  }

  await note.destroy()
  return c.body(null, 204)
})

export default notes
