# 機能追加（権限）

「機能追加（権限）」の節を終えたときの顧客管理アプリ（my-crm）です（Web API: Express ＋ Node.js ＋ SQLite（Sequelize）、クライアント: Vite ＋ React）。教材の本文は [LECTURE.md](./LECTURE.md) にあります。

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

## 確認用の利用者

画面の上の「操作する人」で選びます。パスワードは無く、選ぶだけです（学習用の簡略化で、本番では使えません）。

| 名前 | 役割 |
| --- | --- |
| 管理者の田中 | admin（顧客・組織・すべてのノートを削除できる） |
| 営業の高橋 | member |
| 営業の伊藤 | member |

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
