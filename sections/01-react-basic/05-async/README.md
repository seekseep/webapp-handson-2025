# 非同期処理

「非同期処理」の節を終えたときのプロジェクトです（Vite ＋ React）。教材の本文は [LECTURE.md](./LECTURE.md) にあります。

## 起動方法

```bash
npm install
npm run dev
```

ブラウザで <http://localhost:5173/> を開きます。

郵便番号検索API（zipcloud）を呼び出すので、インターネットにつながっている必要があります。

## npm scripts

| コマンド | 内容 |
| --- | --- |
| `npm run dev` | 開発用のサーバーを起動する |
| `npm run build` | `dist/` にビルドする |
| `npm run preview` | ビルドしたものを確かめる |
| `npm run lint` | oxlint でコードを確かめる |
