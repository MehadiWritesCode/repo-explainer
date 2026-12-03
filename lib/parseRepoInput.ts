/**
 * Accepts any of these and returns a canonical GitHub URL:
 *  - https://github.com/owner/repo
 *  - http://github.com/owner/repo/
 *  - github.com/owner/repo
 *  - www.github.com/owner/repo
 *  - https://github.com/owner/repo.git
 *  - https://github.com/owner/repo/tree/main/src
 *  - git@github.com:owner/repo.git
 *  - owner/repo
 *
 * Returns null if the input can't be understood.
 */
export function normalizeRepoInput(
  raw: string,
): { owner: string; repo: string; url: string } | null {
  let s = raw.trim();
  if (!s) return null;

  // git@github.com:owner/repo(.git)
  s = s.replace(/^git@github\.com:/i, "");

  // strip protocol + optional www + github.com/
  s = s.replace(/^(https?:\/\/)?(www\.)?github\.com\//i, "");

  // drop query / hash
  s = s.split(/[?#]/)[0];

  const parts = s.split("/").filter(Boolean);
  if (parts.length < 2) return null;

  const owner = parts[0];
  const repo = parts[1].replace(/\.git$/i, "");

  // GitHub rules: owner = letters/digits/hyphen, repo = letters/digits/._-
  if (!/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/.test(owner)) return null;
  if (!/^[A-Za-z0-9._-]{1,100}$/.test(repo)) return null;

  return { owner, repo, url: `https://github.com/${owner}/${repo}` };
}
