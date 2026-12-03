import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function validatePosts(raw: string): string[] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    throw new Error(`POSTS.json is not valid JSON: ${(err as Error).message}`);
  }
  if (typeof parsed !== 'object' || parsed === null || !Array.isArray((parsed as { posts?: unknown }).posts)) {
    throw new Error('POSTS.json must be an object with a "posts" array');
  }
  const posts = (parsed as { posts: unknown[] }).posts;
  if (posts.length !== 4) {
    throw new Error(`"posts" must contain exactly 4 entries, found ${posts.length}`);
  }
  for (const post of posts) {
    if (typeof post !== 'string' || !post.startsWith('https://x.com/')) {
      throw new Error(`every entry in "posts" must be an https://x.com/ string, got ${JSON.stringify(post)}`);
    }
  }
  return posts as string[];
}

const sourcePath = join(BOT_DIR, 'POSTS.json');
const targetPath = join(OUTPUT_DIR, 'POSTS.json');

try {
  validatePosts(readFileSync(sourcePath, 'utf8'));
  mkdirSync(OUTPUT_DIR, { recursive: true });
  copyFileSync(sourcePath, targetPath);
} catch (err) {
  console.error(`POSTS.json could not be copied from bot dir ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}
