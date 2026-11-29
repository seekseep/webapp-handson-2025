# Hono のプロジェクトのセットアップ

「Hono のプロジェクトのセットアップ」の節を終えたときのプロジェクトです（Hono ＋ Node.js）。教材の本文は [LECTURE.md](./LECTURE.md) にあります。

## 起動方法

```bash
npm install
npm run dev
```

<http://localhost:3000> で起動します。ファイルを変更すると自動で再起動します。

## npm scripts

| コマンド | 内容 |
| --- | --- |
| `npm run dev` | `tsx watch` で開発用のサーバーを起動する |
| `npm run build` | TypeScript を `dist/` にコンパイルする |
| `npm run start` | コンパイルしたものを起動する |
