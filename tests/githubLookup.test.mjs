import assert from "node:assert/strict";
import test from "node:test";
import { parseGitHubLookup } from "../src/pages/Projects/parseGitHubLookup.ts";

test("profile URLs and bare owners select the same filter", () => {
  for (const input of [" Alpha-Org ", "https://github.com/Alpha-Org/?tab=repositories"]) {
    assert.deepEqual(parseGitHubLookup(input), { kind: "owner", owner: "alpha-org" });
  }
});

test("repository URLs and slugs select the canonical repository", () => {
  for (const input of ["Org/Repo", "https://github.com/Org/Repo.git", "https://github.com/org/repo/#readme"]) {
    assert.deepEqual(parseGitHubLookup(input), { kind: "repo", id: "pkg:github/org/repo" });
  }
});

test("rejects malformed input, unrelated hosts and nested paths", () => {
  for (const input of ["", "two words", "https://github.com/", "https://example.org/org", "org/..", "org/repo/issues"]) {
    assert.equal(parseGitHubLookup(input), null, input);
  }
});
