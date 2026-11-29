# データベースとWebAPIの連携

「データベースとWebAPIの連携」の節を終えたときのプロジェクトです（Express ＋ SQLite）。教材の本文は [LECTURE.md](./LECTURE.md) にあります。

## 起動方法

データベース（`database.sqlite`）はリポジトリに入っていません。本文の「データベースの用意」の SQL を流して作ります。

```bash
npm install
sqlite3 database.sqlite
node app.js
```

<http://localhost:3000> で起動します。
