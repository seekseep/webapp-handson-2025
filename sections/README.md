---
docs: true
title: 進め方
sidebar:
  label: 進め方
  order: 0
---

# 進め方

このディレクトリには、ハンズオン教材のすべての章と節が入っています。

教材は 2 階層で整理されています。

- **章** — テーマで束ねた親ディレクトリ（`01-react-basic/` など）
- **節** — 1 回分の教材（`01-react-basic/01-setup-project/` など）

各節の本文は `LECTURE.md` です。プロジェクトを作っていく節のディレクトリには、**その節を終えたときのプロジェクト** がそのまま入っています。
本文の最後の「この節を終えたときのディレクトリ」で中身を確かめられ、ZIP でダウンロードできます。
途中の節から始めるときは、本文の最初にある「この節を始めるときのファイル」をダウンロードしてください。

## 章の一覧

1. [環境構築](./00-setup/01-install-vscode/LECTURE.md) — VSCode・Node.js・SQLite を用意する
2. [React を使ったクライアント開発](./01-react-basic/01-setup-project/LECTURE.md) — Vite で作った 1 つのプロジェクトを、節ごとに書き換えながら React の基本を学ぶ
3. [Hono を使った Web API 開発](./02-hono-basic/01-setup-project/LECTURE.md) — Hono で Web API を作り、SQLite と ORM（Sequelize）でデータを扱う
4. [顧客管理アプリの開発（フロントエンド版）](./04-practice-only-frontend/01-introduction/LECTURE.md) — localStorage にデータを保存する顧客管理アプリを、機能を足しながら作る

「クライアントと Web API の連携」と「顧客管理アプリの開発（完全版）」の章は準備中です。

## 起動のしかた

- React（Vite）のプロジェクト: そのディレクトリで `npm install` → `npm run dev`（<http://localhost:5173/>）
- Hono のプロジェクト: そのディレクトリで `npm install` → `npm run dev`（<http://localhost:3000/>）
- Express ＋ SQLite のプロジェクト: `npm install` のあと、本文の手順で `database.sqlite` を作ってから `node app.js`
