import * as SQLite from 'expo-sqlite';

// expo-sqlite はアプリ内に1つの接続を使い回す。
// 初回アクセス時にスキーマを作成（マイグレーション）する。

const DB_NAME = 'rssreader.db';

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

async function migrate(db: SQLite.SQLiteDatabase): Promise<void> {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS feeds (
      id         INTEGER PRIMARY KEY NOT NULL,
      url        TEXT NOT NULL UNIQUE,
      title      TEXT NOT NULL,
      category   TEXT,
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS articles (
      id           INTEGER PRIMARY KEY NOT NULL,
      feed_id      INTEGER NOT NULL,
      guid         TEXT NOT NULL,
      title        TEXT NOT NULL,
      link         TEXT NOT NULL,
      summary      TEXT NOT NULL DEFAULT '',
      content      TEXT NOT NULL DEFAULT '',
      published_at INTEGER,
      is_read      INTEGER NOT NULL DEFAULT 0,
      is_starred   INTEGER NOT NULL DEFAULT 0,
      fetched_at   INTEGER NOT NULL,
      FOREIGN KEY (feed_id) REFERENCES feeds (id) ON DELETE CASCADE,
      UNIQUE (feed_id, guid)
    );

    CREATE INDEX IF NOT EXISTS idx_articles_feed       ON articles (feed_id);
    CREATE INDEX IF NOT EXISTS idx_articles_read       ON articles (is_read);
    CREATE INDEX IF NOT EXISTS idx_articles_starred    ON articles (is_starred);
    CREATE INDEX IF NOT EXISTS idx_articles_published  ON articles (published_at);
  `);
}

/** シングルトンのDB接続を返す（初回はスキーマ作成を実行）。 */
export function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = SQLite.openDatabaseAsync(DB_NAME).then(async (db) => {
      await migrate(db);
      return db;
    });
  }
  return dbPromise;
}
