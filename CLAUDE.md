# CLAUDE.md

このファイルは、本リポジトリで作業する際の Claude Code 向けガイドです。

## プロジェクト概要

オリジナルのモバイル RSS リーダー。iOS / Android 両対応。サーバーを持たず、端末内の
SQLite に完結してフィードを購読・閲覧する。

## 技術スタック

- **Expo (React Native) / TypeScript**
- **ナビゲーション**: Expo Router（ファイルベースルーティング、`app/` ディレクトリ）
- **状態管理**: Zustand
- **ローカル DB**: expo-sqlite（WAL モード、外部キー有効）
- **RSS/Atom パース**: react-native-rss-parser
- **ネットワーク**: fetch
- **OPML**: 自前の XML 生成 / パース

## ディレクトリ構成（想定）

```
app/                # Expo Router の画面（ファイルベースルーティング）
src/
  db/               # SQLite アクセス層（database.ts, feeds.ts, articles.ts）
  store/            # Zustand ストア
  lib/              # RSS 取得・パース、OPML 入出力などのロジック
  components/       # 再利用 UI コンポーネント
  types.ts          # 共有型（Feed, Article など）— 要作成
  theme.ts          # デザイントークン（作成済み）
```

## データモデル

スキーマは `src/db/database.ts` の `migrate()` を正とする。

- **feeds**: `id`, `url`(UNIQUE), `title`, `category`, `created_at`
- **articles**: `id`, `feed_id`(FK, CASCADE), `guid`, `title`, `link`, `summary`,
  `content`, `published_at`, `is_read`, `is_starred`, `fetched_at`,
  UNIQUE(`feed_id`, `guid`)

規約:

- タイムスタンプは `Date.now()`（ミリ秒の INTEGER）で統一する。
- DB アクセスは必ず `src/db/` の関数経由で行う（画面から直接 SQL を書かない）。
- 接続は `getDb()` のシングルトンを使う。スキーマ変更は `migrate()` に追記する。

## 主要機能（MVP）

- フィード追加 / 削除・カテゴリ管理（`src/db/feeds.ts` 実装済み）
- 記事の取得・保存（`src/db/articles.ts` 要作成）と pull-to-refresh による更新
- 既読 / 未読・スター切り替え（スキーマ対応済み。段階的に実装）
- OPML インポート / エクスポート

## コーディング規約

- コメント・UI 文言は日本語、コードの識別子（変数・関数・型）は英語。既存コードの慣習に合わせる。
- 色・余白・角丸・フォントサイズは `src/theme.ts` のトークンを使い、ハードコードしない。
- async/await ベースで書く。
- 新規の共有型は `src/types.ts` に集約する。

## 開発コマンド

※ Expo プロジェクト初期化後に実値で更新する。

- `npx expo start` — 開発サーバー起動
- `npx expo start --ios` / `--android` — 各プラットフォームで起動
- `npx tsc --noEmit` — 型チェック

## 現状と次のステップ

**作成済み**: `src/theme.ts`, `src/db/database.ts`, `src/db/feeds.ts`

**未着手**:

1. **Expo プロジェクトの初期化**（次の一手）— `package.json` / `app.json` / `tsconfig.json`
   等がまだ無いため、まず Expo + Expo Router + TypeScript のプロジェクトを初期化する。
2. `src/types.ts`（`Feed`, `Article` 型）
3. `src/db/articles.ts`（記事の CRUD・既読/スター操作）
4. Zustand ストア（`src/store/`）
5. RSS 取得・パースロジック（`src/lib/`）
6. `app/` の画面（フィード一覧・記事一覧・記事詳細・設定）
7. OPML 入出力
