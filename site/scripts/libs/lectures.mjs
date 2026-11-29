/**
 * レクチャーの並びと「前の節」を解決するモジュール。
 *
 * 1 つのプロジェクトを節ごとに育てていく教材では、各レクチャーのディレクトリが
 * 「その節を終えた時点のプロジェクト」になる。前の節のディレクトリと比べれば
 * その節で何が変わったか（::diff / ::tree）が分かる。
 *
 * プロジェクトを持つレクチャー（project lecture）は、PROJECT_MARKERS のどれかを持つもの。
 *   - package.json / compose.yaml … project 方式（Cloudflare 系・Docker 系・NestJS などのモノレポ）
 *   - example                     … example 方式（静的ブラウザアプリ系・Office マクロ系）。
 *                                   ::diff{file="example/main.js"} のように example/ から書く
 *   - apps                        … ルートに apps/api・apps/ui を並べるモノレポ
 *   - api / client                … 節のディレクトリに api/（Web API）と client/（React）を並べる形（03・05 章）
 * 題材に合わせて増やしてよい。環境構築の節のように本文だけのレクチャーは並びには入るが、
 * 「前の節」の候補にはならない。
 */

import { readdirSync, statSync } from 'node:fs';
import path from 'node:path';

import { EXAMPLE_ZIP_ROOT, exampleDirOf, parseLectureRel } from './naming.mjs';
import { ROOT } from './paths.mjs';

const PROJECT_MARKERS = ['package.json', 'compose.yaml', 'example', 'apps', 'api', 'client'];
const NUMBERED = /^\d\d-/;

/**
 * 「前の節」を章をまたいでたどるか。true なら 03 章の最初の節の「前」は 02 章の最後の節。
 * 章ごとに別の題材（別のブック・別のアプリ）で始め直す教材では false にする。章の最初の節は「前」が無くなり、
 * ::tree は作成・変更の印を付けず、::diff は全部の行が `+` になる。1 つの節だけ切りたいときは from="none"。
 */
const PREVIOUS_ACROSS_CHAPTERS = false;

function exists(abs) {
  try {
    statSync(abs);
    return true;
  } catch (e) {
    if (e.code === 'ENOENT') return false;
    throw e;
  }
}

function numberedDirs(abs) {
  try {
    return readdirSync(abs, { withFileTypes: true })
      .filter((d) => d.isDirectory() && NUMBERED.test(d.name))
      .map((d) => d.name)
      .sort();
  } catch (e) {
    if (e.code === 'ENOENT') return [];
    throw e;
  }
}

/** `sections/<sec>/<lec>` をすべて、サイドバーと同じ順に返す。 */
export function listLectures() {
  const out = [];
  for (const sec of numberedDirs(path.join(ROOT, 'sections'))) {
    for (const lec of numberedDirs(path.join(ROOT, 'sections', sec))) {
      out.push(`sections/${sec}/${lec}`);
    }
  }
  return out;
}

/** そのレクチャーがプロジェクト（ui/ や api/）を持つか。 */
export function isProjectLecture(lectureRel) {
  return PROJECT_MARKERS.some((marker) => exists(path.join(ROOT, ...lectureRel.split('/'), marker)));
}

/** example 方式のレクチャーか（`<lec>/example/` を持つ）。配布 ZIP・::tree・::diff は example/ の中だけを扱う。 */
export function isExampleLecture(lectureRel) {
  return exists(path.join(ROOT, ...exampleDirOf(lectureRel).split('/')));
}

/**
 * example 方式の配布 ZIP の中のルートフォルダ名。静的ブラウザアプリ（example/index.html がある）は
 * どの節も EXAMPLE_ZIP_ROOT（前の節のフォルダに上書き展開して育てる）。それ以外（Office マクロ系・
 * 設計書など）は節ごとに独立したフォルダ `<lec>` にする。
 */
export function exampleZipRootOf(lectureRel) {
  const browserApp = exists(path.join(ROOT, ...exampleDirOf(lectureRel).split('/'), 'index.html'));
  return browserApp ? EXAMPLE_ZIP_ROOT : parseLectureRel(lectureRel).lec;
}

/** プロジェクトを持つレクチャーだけを順に返す。 */
export function listProjectLectures() {
  return listLectures().filter(isProjectLecture);
}

/**
 * 直前のプロジェクトを持つレクチャー（`sections/<sec>/<lec>`）。無ければ null。
 * 既定では章をまたいでたどる（PREVIOUS_ACROSS_CHAPTERS）。
 */
export function previousProjectLecture(lectureRel) {
  const all = listLectures();
  const i = all.indexOf(lectureRel);
  const chapter = (rel) => rel.split('/').slice(0, 2).join('/');
  for (let j = (i === -1 ? all.length : i) - 1; j >= 0; j--) {
    if (!PREVIOUS_ACROSS_CHAPTERS && i !== -1 && chapter(all[j]) !== chapter(lectureRel)) return null;
    if (isProjectLecture(all[j])) return all[j];
  }
  return null;
}
