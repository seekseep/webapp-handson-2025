import { Hono } from 'hono'
import { requireAdmin } from '../auth.js'
import { Customer, Team } from '../models/index.js'

const teams = new Hono()

function readTeam(body) {
  return {
    name: String(body.name ?? '').trim(),
  }
}

teams.get('/', async (c) => {
  const list = await Team.findAll({ order: [['id', 'ASC']] })
  return c.json(list)
})

teams.get('/:id', async (c) => {
  // 組織に所属する顧客も一緒に返す
  const team = await Team.findByPk(c.req.param('id'), {
    include: 'customers',
    order: [[{ model: Customer, as: 'customers' }, 'id', 'ASC']],
  })

  if (!team) {
    return c.json({ message: '組織が見つかりません' }, 404)
  }

  return c.json(team)
})

teams.post('/', async (c) => {
  const values = readTeam(await c.req.json())

  if (values.name === '') {
    return c.json({ message: '組織の名前を入力してください' }, 400)
  }

  const team = await Team.create(values)
  return c.json(team, 201)
})

teams.put('/:id', async (c) => {
  const team = await Team.findByPk(c.req.param('id'))

  if (!team) {
    return c.json({ message: '組織が見つかりません' }, 404)
  }

  const values = readTeam(await c.req.json())

  if (values.name === '') {
    return c.json({ message: '組織の名前を入力してください' }, 400)
  }

  await team.update(values)
  return c.json(team)
})

// 組織の削除は管理者だけができる
teams.delete('/:id', requireAdmin, async (c) => {
  const team = await Team.findByPk(c.req.param('id'))

  if (!team) {
    return c.json({ message: '組織が見つかりません' }, 404)
  }

  // 所属していた顧客は消さずに「所属なし」になる（init.sql の ON DELETE SET NULL）
  await team.destroy()
  return c.body(null, 204)
})

export default teams
