import { getDb } from './database';
import type { Feed } from '../types';

/** フィードを追加し、生成された id を返す。既に同じ URL があればその id を返す。 */
export async function addFeed(
  url: string,
  title: string,
  category: string | null,
): Promise<number> {
  const db = await getDb();
  const existing = await db.getFirstAsync<{ id: number }>(
    'SELECT id FROM feeds WHERE url = ?',
    url,
  );
  if (existing) return existing.id;

  const result = await db.runAsync(
    'INSERT INTO feeds (url, title, category, created_at) VALUES (?, ?, ?, ?)',
    url,
    title,
    category,
    Date.now(),
  );
  return result.lastInsertRowId;
}

/** 全フィードを記事数付きで取得。 */
export async function listFeeds(): Promise<(Feed & { article_count: number; unread_count: number })[]> {
  const db = await getDb();
  return db.getAllAsync(`
    SELECT
      f.*,
      COUNT(a.id) AS article_count,
      COALESCE(SUM(CASE WHEN a.is_read = 0 THEN 1 ELSE 0 END), 0) AS unread_count
    FROM feeds f
    LEFT JOIN articles a ON a.feed_id = f.id
    GROUP BY f.id
    ORDER BY f.title COLLATE NOCASE ASC
  `);
}

/** 1件のフィードを取得。 */
export async function getFeed(id: number): Promise<Feed | null> {
  const db = await getDb();
  return db.getFirstAsync<Feed>('SELECT * FROM feeds WHERE id = ?', id);
}

/** フィードを削除（記事も CASCADE で削除）。 */
export async function deleteFeed(id: number): Promise<void> {
  const db = await getDb();
  await db.runAsync('DELETE FROM feeds WHERE id = ?', id);
}

/** フィードのカテゴリを更新。 */
export async function updateFeedCategory(id: number, category: string | null): Promise<void> {
  const db = await getDb();
  await db.runAsync('UPDATE feeds SET category = ? WHERE id = ?', category, id);
}

/** 登録済みカテゴリ一覧（重複なし・null除外）。 */
export async function listCategories(): Promise<string[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<{ category: string }>(
    "SELECT DISTINCT category FROM feeds WHERE category IS NOT NULL AND category <> '' ORDER BY category COLLATE NOCASE ASC",
  );
  return rows.map((r) => r.category);
}
