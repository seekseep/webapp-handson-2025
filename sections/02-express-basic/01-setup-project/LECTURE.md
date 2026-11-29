---
docs: true
title: Express のプロジェクトのセットアップ
---

# Express のプロジェクトのセットアップ

![Express のプロジェクトのセットアップ](./images/00-thumbnail.svg)

この節では Express を使ったWebAPIを作成するためのプロジェクトの準備を行います。

ローカル環境で WebAPI を起動して結果が表示されるところまでを確認します。

## Express

[Express](https://expressjs.com/ja/) は、Node.js で Web サーバーや Web API を作るためのフレームワークです。長く使われていて利用者が多く、使い方を調べやすいのが特徴です。

この章では Express 5 を使います。

## 事前準備

この節では、以下の事前ができていることを確認します。

- エディタ
- Node.js, npm

### エディタ

コードを編集するためのエディタが用意できていることを確認してください。

### Node.js

Node.js と npm がインストールされていることを確認してください。

次のコマンドを実行してバージョンが表示されることを確認してください。

バージョンその時点での最新にすることを推奨します。

```powershell
> node -v
v18.16.0
> npm -v
9.5.0
```

- [Node.js](https://nodejs.org/ja/)

:::notice
このハンズオンで使うパッケージ（Vite 8・Express 5 など）は、Node.js 20.19 以上（22.12 以上を推奨）で動きます。古いバージョンが入っている場合は、[Node.js のインストール](../../00-setup/02-install-nodejs/LECTURE.md) を参考に LTS 版を入れてください。
:::

## Express のプロジェクトのセットアップ

プロジェクトの作成を行います。`my-app` というフォルダを作り、その中で npm のプロジェクトを作って Express を入れます。

```powershell
> mkdir my-app
> cd my-app
> npm init -y
> npm pkg set type=module
> npm pkg set "scripts.dev=node --watch src/index.js"
> npm pkg set "scripts.start=node src/index.js"
> npm pkg delete scripts.test
> npm install express
```

| コマンド | 内容 |
| --- | --- |
| `npm init -y` | `package.json` を作る |
| `npm pkg set type=module` | `import` / `export` の書き方（ES Modules）を使えるようにする |
| `npm pkg set scripts.dev=...` | `npm run dev` で、ファイルを変えるたびに自動で再起動する `node --watch` を動かす |
| `npm pkg set scripts.start=...` | `npm run start` で、そのまま起動する |
| `npm pkg delete scripts.test` | 使わない `test` のスクリプトを消す |
| `npm install express` | Express を入れる |

::diff{file="package.json" by="command"}

### Git で管理しないファイル

Git で管理するときに、`npm install` で入るパッケージ（`node_modules`）を入れないように、`.gitignore` に書いておきます。

::diff{file=".gitignore"}

## WebAPI のプログラム

`src` フォルダを作り、その中にプログラムを書きます。

::diff{file="src/index.js"}

- `express()` で、アプリケーション（`app`）を作ります
- `app.get('/', ...)` で、`GET /` のリクエストが来たときの処理を書きます。関数は `req`（リクエスト）と `res`（レスポンス）を受け取ります
- `res.send(...)` で、文字列をレスポンスとして返します
- `app.listen(3000, ...)` で、ポート `3000` でリクエストを待ち受けます。起動に失敗したとき（ポートがほかのプログラムに使われているときなど）は、関数に `error` が渡されるので、`throw` で止めます

## プロジェクトの確認

ディレクトリの中は次のようになっています。

```
.
├── .gitignore
├── node_modules
├── package-lock.json
├── package.json
└── src
    └── index.js
```

- `.gitignore` : Git で管理しないファイルが記載されています。
- `node_modules` : プロジェクトで利用するパッケージがインストールされます。
- `package-lock.json` : プロジェクトで利用するパッケージのバージョンが記録されます。
- `package.json` : プロジェクトの情報が記載されています。
- `src` : プロジェクトのソースコードが格納されます。
- `src/index.js` : プロジェクトのエントリーポイントです

## プロジェクトの起動

プロジェクトを起動してみます。

```powershell
> npm run dev
Server is running on http://localhost:3000
```

### 動作確認

ブラウザで `http://localhost:3000` にアクセスします。
`Hello Express!` と表示されていれば成功です。

止めるときは、ターミナルで `Ctrl + C` を押します。

## まとめ

この節では、Express を使った WebAPI のプロジェクトを作成しました。

次の節では　WebAPIについて確認します。

## この節を終えたときのディレクトリ

::tree

:::download
[この節を終えたときのファイル](./project.zip)
:::

:::faq

### `npm run dev` を実行したら `Error: listen EADDRINUSE: address already in use :::3000` と出ました

ポート 3000 をほかのプログラム（前に起動した Web API など）が使っています。起動しているターミナルを探して `Ctrl + C` で止めてから、もう一度起動してください。

### `SyntaxError: Cannot use import statement outside a module` と出ました

`package.json` に `"type": "module"` が入っていません。`my-app` のフォルダで `npm pkg set type=module` を実行してください。

:::
