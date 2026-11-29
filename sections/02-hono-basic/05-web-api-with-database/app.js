import express from 'express';
import cors from 'cors';
import sqlite from 'sqlite3';

const app = express();

app.use(cors());

app.get('/', (req, res) => {
  res.send('Hello World!');
});

app.get('/companies', async (req, res) => {
  const db = new sqlite.Database('./database.sqlite');

  const companies = []

  await new Promise((resolve, reject) => {
    db.serialize(() => {
      db.all('SELECT * FROM company', (err, rows) => {
        if (err) {
          reject(err);
        } else {
          for (const row of rows) {
            companies.push({
              id: row.id,
              name: row.name,
              address: row.address
            })
          }
        }
        resolve();
      })
    })
  })

  db.close();

  res.json(companies)
})

app.get('/companies/:id', async (req, res) => {
  const db = new sqlite.Database('./database.sqlite');

  const id = req.params.id;

  let company = null;

  await new Promise((resolve, reject) => {
    db.serialize(() => {
      db.get(`
        SELECT
          company.id AS company_id,
          company.name AS company_name,
          company.address AS
          company_address,
          team.id AS team_id,
          team.name AS team_name
        FROM
          company
        JOIN
          team
        ON
          company.id = team.company_id
        WHERE
          company.id = ?
      `, [id], (err, row) => {
        if (err) {
          reject(err);
        } else {

          if (company === null) {
            company = {
              id: row.company_id,
              name: row.company_name,
              address: row.company_address,
              teams: []
            }
          }

          company.teams.push({
            id: row.team_id,
            name: row.team_name
          })
        }
        resolve();
      })
    })
  })

  db.close();

  if (company) {
    res.json(company)
  } else {
    res.status(404).json({ message: "Not Found" })
  }
})

app.post('/companies', express.json(), async (req, res) => {
  const db = new sqlite.Database('./database.sqlite');

  const name = req.body.name;
  const address = req.body.address;

  let id = null;

  await new Promise((resolve, reject) => {
    db.serialize(() => {
      db.run('INSERT INTO company (name, address) VALUES (?, ?)', [name, address], function(err) {
        if (err) {
          reject(err);
        } else {
          id = this.lastID;
        }
        resolve();
      })
    })
  })

  db.close();

  res.json({ id })
})

app.put('/companies/:id', express.json(), async (req, res) => {
  const db = new sqlite.Database('./database.sqlite');

  const id = req.params.id;
  const name = req.body.name;
  const address = req.body.address;

  let result = null;

  await new Promise((resolve, reject) => {
    db.serialize(() => {
      db.run('UPDATE company SET name = ?, address = ? WHERE id = ?', [name, address, id], function(err) {
        if (err) {
          reject(err);
        } else {
          result = this.changes;
        }
        resolve();
      })
    })
  })

  db.close();

  if (result === 1) {
    res.json({ id })
  } else {
    res.status(404).json({ message: "Not Found" })
  }
})

app.delete('/companies/:id', async (req, res) => {
  const db = new sqlite.Database('./database.sqlite');

  const id = req.params.id;

  let result = null;

  await new Promise((resolve, reject) => {
    db.serialize(() => {
      db.run('DELETE FROM company WHERE id = ?', [id], function(err) {
        if (err) {
          reject(err);
        } else {
          result = this.changes;
        }
        resolve();
      })
    })
  })

  db.close();

  if (result === 1) {
    res.json({ id })
  } else {
    res.status(404).json({ message: "Not Found" })
  }
})

app.listen(3000, () => {
  console.log("Server is running on http://localhost:3000");
})

