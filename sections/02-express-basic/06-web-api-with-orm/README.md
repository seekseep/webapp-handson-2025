# ORMの利用

「ORMの利用」の節を終えたときのプロジェクトです（Express ＋ SQLite）。教材の本文は [LECTURE.md](./LECTURE.md) にあります。

## 起動方法

データベース（`database.sqlite`）はリポジトリに入っていません。`init.sql` から作ります。

```bash
npm install
sqlite3 database.sqlite < init.sql
node app.js
```

<http://localhost:3000> で起動します。
