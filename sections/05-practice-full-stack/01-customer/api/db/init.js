import { readFileSync } from 'node:fs'
import sqlite3 from 'sqlite3'

// init.sql を読み込んで、database.sqlite に流す（テーブルを作り直して、最初のデータを入れる）
const sql = readFileSync(new URL('./init.sql', import.meta.url), 'utf8')
const db = new sqlite3.Database('./database.sqlite')

db.exec(sql, (error) => {
  if (error) {
    console.error(error)
    process.exitCode = 1
  } else {
    console.log('database.sqlite を初期化しました')
  }
  db.close()
})
