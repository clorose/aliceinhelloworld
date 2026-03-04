// Post view counts in Upstash Redis (Vercel Storage), one key per post: views:<post id>.
// Without the KV_* variables (e.g. local dev) or when Redis fails, counts are null and the page hides them.
import { Redis } from "@upstash/redis";

const url = process.env.KV_REST_API_URL;
const token = process.env.KV_REST_API_TOKEN;
const redis = url && token ? new Redis({ url, token }) : null;

/** Whether there is a store; the post page leaves the 조회 row out without one */
export const hasViews = redis !== null;

const key = (id: string) => `views:${id}`;

/** All-time views of one post, or null when there is no store to ask */
export async function getViews(id: string): Promise<number | null> {
  if (!redis) return null;
  try {
    return (await redis.get<number>(key(id))) ?? 0;
  } catch {
    return null;
  }
}

/** Count one view; returns the new total, or null when there is no store */
export async function addView(id: string): Promise<number | null> {
  if (!redis) return null;
  try {
    return await redis.incr(key(id));
  } catch {
    return null;
  }
}
