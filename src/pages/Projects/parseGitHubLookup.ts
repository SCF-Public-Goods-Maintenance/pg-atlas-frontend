export const ownerPattern = /^[a-z0-9](?:[a-z0-9-]{0,37}[a-z0-9])?$/i;

export function parseGitHubLookup(input: string) {
  const value = input.trim();
  const url = /^https?:\/\/(?:www\.)?github\.com\/([^?#]*)/i.exec(value);
  const parts = (url ? url[1] : value).replace(/\/$/, "").split("/");
  const owner = parts[0].toLowerCase();
  if (!ownerPattern.test(owner)) return null;
  if (parts.length === 1) return { kind: "owner", owner } as const;
  if (parts.length !== 2) return null;

  const repo = parts[1].replace(/\.git$/i, "").toLowerCase();
  if (!/^[a-z0-9_.-]+$/.test(repo) || repo === "." || repo === "..") return null;
  return { kind: "repo", id: `pkg:github/${owner}/${repo}` } as const;
}
