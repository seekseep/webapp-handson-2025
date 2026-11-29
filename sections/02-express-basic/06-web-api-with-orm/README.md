# ORMの利用

「ORMの利用」の節を終えたときのプロジェクトです（Express ＋ SQLite（Sequelize））。教材の本文は [LECTURE.md](./LECTURE.md) にあります。

## 起動方法

データベース（`database.sqlite`）はリポジトリに入っていません。`init.sql` から作ります。

```bash
npm install
sqlite3 database.sqlite < init.sql
npm run dev
```

PowerShell では `<` が使えないので、`sqlite3 database.sqlite ".read init.sql"` で流します。

<http://localhost:3000> で起動します。ファイルを変更すると自動で再起動します。

## npm scripts

| コマンド | 内容 |
| --- | --- |
| `npm run dev` | `node --watch` で開発用のサーバーを起動する |
| `npm run start` | そのまま起動する |
