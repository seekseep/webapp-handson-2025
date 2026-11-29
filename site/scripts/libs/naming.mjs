/**
 * レクチャーのパス・配布物の命名規約を一元管理するモジュール。
 *
 *   sections/<sec>/<lec>/example        … 動くコード（配布 ZIP / プレビューの元）
 *   sections/<sec>/<lec>/demos/<name>   … 解説用の小さなデモ（プレビューのみ。ZIP 化しない）
 *   downloads/<sec>-<lec>.zip           … 配布 ZIP（build-downloads.mjs）
 *   downloads/<sec>-<lec>-assets.zip    … 素材だけの ZIP（example/assets/ がある節のみ）
 *   preview/<sec>-<lec>/                … ライブプレビュー（build-previews.mjs）
 *   preview/<sec>-<lec>--<name>/        … デモのライブプレビュー（同上）
 */

const LECTURE_REL_RE = /^sections\/([\w-]+)\/([\w-]+)$/;

/** `sections/<sec>/<lec>` を { sec, lec } に分解する。一致しなければ null。 */
export function parseLectureRel(lectureRel) {
  const m = lectureRel.match(LECTURE_REL_RE);
  return m ? { sec: m[1], lec: m[2] } : null;
}

/** レクチャーの動くコードのディレクトリ（`sections/<sec>/<lec>/example`）。 */
export function exampleDirOf(lectureRel) {
  return `${lectureRel}/example`;
}

/** レクチャーの解説用デモのディレクトリ（`sections/<sec>/<lec>/demos`）。 */
export function demosDirOf(lectureRel) {
  return `${lectureRel}/demos`;
}

/**
 * デモ 1 つのディレクトリ（`sections/<sec>/<lec>/demos/<name>`）。
 * `::codeview{path="demos/<name>"}` に書く相対パスもこの形。
 */
export function demoDirOf(lectureRel, name) {
  return `${demosDirOf(lectureRel)}/${name}`;
}

/**
 * プレビュー配置名。public/preview/ 配下のフォルダ名。
 * demo 名を渡すとデモ用の名前（`<sec>-<lec>--<demo>`）になる。
 */
export function previewNameOf(sec, lec, demo) {
  return demo ? `${sec}-${lec}--${demo}` : `${sec}-${lec}`;
}

/** 配布 ZIP のファイル名（`<sec>-<lec>.zip`）。 */
export function zipBasenameFor(sec, lec) {
  return `${sec}-${lec}.zip`;
}

/**
 * example 方式（静的ブラウザアプリ）の配布 ZIP の中のルートフォルダ名。題材に合わせて変える
 * （ゲームなら `game`、URL 生成ツールなら `url-generator` など）。どの節の ZIP を展開しても同じ名前になるので、
 * 前の節のフォルダに上書き展開して育てていける。::tree のエディタの題・`::assets` の「どこに置くか」の文にも使う。
 */
export const EXAMPLE_ZIP_ROOT = 'game';

/**
 * project 方式の配布 ZIP の中のルートフォルダ名（`<sec>-<lec>`）。どの節の ZIP を展開しても名前がぶつからない。
 * ::tree のエディタの題にも使う。
 */
export function zipRootFor(sec, lec) {
  return `${sec}-${lec}`;
}

/**
 * 教材ファイルかどうか（レクチャー相対パス）。project 方式の ZIP・::tree・::diff の対象から外す。
 * generated/ は ::diff{base="generated"} の比べる相手（コマンドが作った直後のファイル）。
 * README.md はレクチャーの説明なので ZIP には入れるが、ツリーには出さない（isTreeHidden）。
 */
export function isLectureAsset(relToLecture) {
  return (
    relToLecture === 'LECTURE.md' ||
    relToLecture.startsWith('images/') ||
    relToLecture.startsWith('demos/') ||
    relToLecture.startsWith('generated/') ||
    // 本文の途中のデモに出す、完成の手前のコード（::::sheetdemo{stage="..."}。sheets.mjs の codeDirFor）
    relToLecture.startsWith('stages/')
  );
}

/** ::tree に出さないファイル（教材ファイルとレクチャー直下の README.md）。 */
export function isTreeHidden(relToLecture) {
  return isLectureAsset(relToLecture) || relToLecture === 'README.md';
}

/**
 * 環境ごとの配布 ZIP のファイル名（`<sec>-<lec>-excel.zip` / `<sec>-<lec>-sheets.zip`）。
 * Office マクロ系で、Excel には vba/、スプレッドシートには gas/ だけを入れる。
 */
export function platformZipBasenameFor(sec, lec, platform) {
  return `${sec}-${lec}-${platform}.zip`;
}

/** サイト上の配布 ZIP への URL（`<base>/downloads/<sec>-<lec>.zip`）。 */
export function downloadUrlFor(base, sec, lec) {
  return `${base}/downloads/${zipBasenameFor(sec, lec)}`;
}

/** 素材だけの ZIP のファイル名（`<sec>-<lec>-assets.zip`）。 */
export function assetsZipBasenameFor(sec, lec) {
  return `${sec}-${lec}-assets.zip`;
}

/** サイト上の素材 ZIP への URL（`<base>/downloads/<sec>-<lec>-assets.zip`）。 */
export function assetsDownloadUrlFor(base, sec, lec) {
  return `${base}/downloads/${assetsZipBasenameFor(sec, lec)}`;
}

/** サイト上のライブプレビュー URL（`<base>/preview/<sec>-<lec>[--<demo>]/index.html`）。 */
export function previewUrlFor(base, sec, lec, demo) {
  return `${base}/preview/${previewNameOf(sec, lec, demo)}/index.html`;
}
