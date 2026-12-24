export function githubRepositoryId(input: string): string | null {
  const value = input.trim();
  const slug = value
    .replace(/^https?:\/\/(?:www\.)?github\.com\//i, "")
    .split(/[?#]/, 1)[0]
    .replace(/\/$/, "")
    .replace(/\.git$/i, "");

  if (!/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\/[a-z0-9_.-]+$/i.test(slug)) {
    return null;
  }
  if (/\/\.{1,2}$/.test(slug)) return null;
  return `pkg:github/${slug.toLowerCase()}`;
}
