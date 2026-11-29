# 機能追加（ノート）

「機能追加（ノート）」の節を終えたときの顧客管理アプリ（my-crm）です（Web API: Express ＋ Node.js ＋ SQLite（Sequelize）、クライアント: Vite ＋ React）。教材の本文は [LECTURE.md](./LECTURE.md) にあります。

## 起動方法

Web API とクライアントを、別々のターミナルで起動します。

```bash
# ターミナル 1: Web API（http://localhost:3000）
cd api
npm install
npm run db:init   # database.sqlite を作る（最初の 1 回と、データを戻したいとき）
npm run dev
```

```bash
# ターミナル 2: クライアント（http://localhost:5173）
cd client
npm install
npm run dev
```

ブラウザで <http://localhost:5173/> を開きます。

## ディレクトリ構成

```
.
├── api       … Web API（Express）。ルートは src/routes/、モデルは src/models/
└── client    … クライアント（React）。画面は src/routes/、部品は src/components/
```

## npm scripts（api）

| コマンド | 内容 |
| --- | --- |
| `npm run dev` | ファイルを変えるたびに再起動しながら Web API を起動する |
| `npm run start` | Web API を起動する |
| `npm run db:init` | `db/init.sql` で `database.sqlite` を作り直す |

## npm scripts（client）

| コマンド | 内容 |
| --- | --- |
| `npm run dev` | 開発用のサーバーを起動する |
| `npm run build` | `dist/` にビルドする |
| `npm run preview` | ビルドしたものを確かめる |
| `npm run lint` | oxlint でコードを確かめる |
