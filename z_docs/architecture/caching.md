# Caching

Saves results in memory so repeated requests are fast and cheap.

**File:** `lib/cache.ts`
Used in: `app/api/analyze/route.ts`

## Functions

| Function | What it does |
| --- | --- |
| `cacheGet(key)` | Returns the saved value, or nothing if missing or expired |
| `cacheSet(key, value, ttl)` | Saves a value for some time |
| `cacheGetOrSet(key, ttl, fn)` | Returns the saved value, or runs `fn`, saves it and returns it |

## Same-time request protection

If two users ask for the same thing at the same moment, `fn` runs **once** and both get the same result. This is done with an "in-flight" list.

If `fn` fails, nothing is saved, so the next request can try again.

## What is cached

| Cache key | Content | Time |
| --- | --- | --- |
| `repo-tree:owner/repo` | Repo info + filtered file list + priority file contents | 10 minutes |
| `architecture:owner/repo:<outline length>:<content length>` | The AI result | 1 hour |

The AI cache key uses the **length** of the text, not the text itself. If the repo changes but the lengths stay the same, an old result may be returned.

## Important points

- It is a plain in-memory `Map`. It is lost when the server restarts.
- On serverless hosting (like Netlify) each instance has its own cache, so hits are not guaranteed.
- Expired items are removed only when read. There is no size limit.
- Chat and translate are **not** cached.
- Redis is not used. The cache is only in memory.
