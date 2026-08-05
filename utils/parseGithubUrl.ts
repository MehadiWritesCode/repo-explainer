export type ParsedRepo = {
  owner: string;
  repo: string;
};

/**
 * Accepts URLs like:
 * https://github.com/owner/repo
 * https://github.com/owner/repo/
 * https://github.com/owner/repo.git
 * github.com/owner/repo
 */
export function parseGithubUrl(input: string): ParsedRepo | null {
  const trimmed = input.trim().replace(/\.git$/, "");

  try {
    const withProtocol = trimmed.startsWith("http")
      ? trimmed
      : `https://${trimmed}`;

    const url = new URL(withProtocol);

    if (!url.hostname.includes("github.com")) return null;

    const parts = url.pathname.split("/").filter(Boolean);
    if (parts.length < 2) return null;

    const [owner, repo] = parts;
    return { owner, repo };
  } catch {
    return null;
  }
}
