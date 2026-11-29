import express from 'express'
import sqlite3 from 'sqlite3'

const router = express.Router()

router.get('/', async (req, res) => {
  const db = new sqlite3.Database('./database.sqlite')

  const rows = await new Promise((resolve, reject) => {
    db.all('SELECT * FROM company', (err, rows) => {
      if (err) {
        reject(err)
      } else {
        resolve(rows)
      }
    })
  })

  db.close()

  res.json(rows)
})

router.get('/:id', async (req, res) => {
  const db = new sqlite3.Database('./database.sqlite')

  const id = req.params.id

  const rows = await new Promise((resolve, reject) => {
    db.all(`
      SELECT
        company.id AS company_id,
        company.name AS company_name,
        company.address AS company_address,
        team.id AS team_id,
        team.name AS team_name
      FROM
        company
      LEFT JOIN
        team
      ON
        company.id = team.company_id
      WHERE
        company.id = ?
    `, [id], (err, rows) => {
      if (err) {
        reject(err)
      } else {
        resolve(rows)
      }
    })
  })

  db.close()

  if (rows.length === 0) {
    return res.status(404).json({ message: 'Not Found' })
  }

  const company = {
    id: rows[0].company_id,
    name: rows[0].company_name,
    address: rows[0].company_address,
    teams: []
  }

  for (const row of rows) {
    // 部署が 1 つも無い会社は、team_id が null の行が 1 行だけ返ってくる
    if (row.team_id !== null) {
      company.teams.push({
        id: row.team_id,
        name: row.team_name
      })
    }
  }

  res.json(company)
})

router.post('/', async (req, res) => {
  const db = new sqlite3.Database('./database.sqlite')

  const name = req.body.name
  const address = req.body.address

  const id = await new Promise((resolve, reject) => {
    db.run('INSERT INTO company (name, address) VALUES (?, ?)', [name, address], function (err) {
      if (err) {
        reject(err)
      } else {
        resolve(this.lastID)
      }
    })
  })

  db.close()

  res.status(201).json({ id })
})

router.put('/:id', async (req, res) => {
  const db = new sqlite3.Database('./database.sqlite')

  const id = req.params.id
  const name = req.body.name
  const address = req.body.address

  const changes = await new Promise((resolve, reject) => {
    db.run('UPDATE company SET name = ?, address = ? WHERE id = ?', [name, address, id], function (err) {
      if (err) {
        reject(err)
      } else {
        resolve(this.changes)
      }
    })
  })

  db.close()

  if (changes === 0) {
    return res.status(404).json({ message: 'Not Found' })
  }

  res.json({ id })
})

router.delete('/:id', async (req, res) => {
  const db = new sqlite3.Database('./database.sqlite')

  const id = req.params.id

  const changes = await new Promise((resolve, reject) => {
    db.run('DELETE FROM company WHERE id = ?', [id], function (err) {
      if (err) {
        reject(err)
      } else {
        resolve(this.changes)
      }
    })
  })

  db.close()

  if (changes === 0) {
    return res.status(404).json({ message: 'Not Found' })
  }

  res.json({ id })
})

export default router
