# クライアントからのWebAPIの呼び出し

「クライアントからのWebAPIの呼び出し」の節を終えたときのプロジェクトです（Web API: Express ＋ Node.js、クライアント: Vite ＋ React）。教材の本文は [LECTURE.md](./LECTURE.md) にあります。

## 起動方法

Web API とクライアントを、別々のターミナルで起動します。

```bash
# ターミナル 1: Web API（http://localhost:3000）
cd api
npm install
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
├── api       … Web API（Express）
└── client    … クライアント（React）
```

## npm scripts（api）

| コマンド | 内容 |
| --- | --- |
| `npm run dev` | ファイルを変えるたびに再起動しながら Web API を起動する |
| `npm run start` | Web API を起動する |

## npm scripts（client）

| コマンド | 内容 |
| --- | --- |
| `npm run dev` | 開発用のサーバーを起動する |
| `npm run build` | `dist/` にビルドする |
| `npm run preview` | ビルドしたものを確かめる |
| `npm run lint` | oxlint でコードを確かめる |
