import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { Github } from "lucide-react";
import Button from "../../components/atoms/Button";
import { fetchRepo, RepoDetailRequestError } from "../../lib/api/queries/repos";
import { projectsIndexRoute } from "../../routes/projects/index";
import { parseGitHubLookup } from "./parseGitHubLookup";

export default function GitHubLookup({ owner }: { owner?: string }) {
  const navigateProjects = projectsIndexRoute.useNavigate();
  const navigate = useNavigate();
  const [input, setInput] = useState(owner ?? "");
  const [message, setMessage] = useState("");
  const lookup = useMutation({ mutationFn: fetchRepo });

  function filterByOwner(forgeOwner?: string) {
    void navigateProjects({
      search: (prev) => ({ ...prev, forgeOwner, pageIndex: 0 }),
    });
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (lookup.isPending) return;
    const target = parseGitHubLookup(input);
    if (!target) {
      setMessage("Enter a GitHub owner, owner/repo, or a GitHub profile or repository URL.");
      return;
    }

    setMessage("");
    if (target.kind === "owner") {
      filterByOwner(target.owner);
      return;
    }
    lookup.mutate(target.id, {
      onSuccess({ parent_project }) {
        if (!parent_project) {
          setMessage("This repository has no linked project in PG Atlas.");
          return;
        }
        void navigate({
          to: "/projects/$canonicalId",
          params: { canonicalId: parent_project.canonical_id },
        });
      },
      onError(error) {
        setMessage(
          error instanceof RepoDetailRequestError && error.response?.status === 404
            ? "Repository not found in PG Atlas. Check the owner and repository name."
            : "Couldn’t look up this repository. Please try again.",
        );
      },
    });
  }

  return (
    <form onSubmit={submit} className="mb-6 text-sm text-surface-dark dark:text-white">
      <label htmlFor="github-repository" className="mb-2 flex items-center gap-2 font-semibold">
        <Github size={18} aria-hidden="true" />
        Find a project by GitHub owner or repository
      </label>
      <div className="flex max-w-2xl flex-col gap-2 sm:flex-row">
        <input
          id="github-repository"
          className="min-w-0 flex-1 rounded-lg border border-gray-300 bg-white px-3 py-2 outline-none focus:ring-2 focus:ring-primary-500 dark:border-white/20 dark:bg-white/5"
          placeholder="GitHub URL, owner, or owner/repo"
          value={input}
          spellCheck={false}
          autoCapitalize="none"
          readOnly={lookup.isPending}
          aria-describedby="github-feedback"
          onChange={(event) => {
            setInput(event.target.value);
            setMessage("");
          }}
        />
        <Button type="submit" disabled={lookup.isPending || !input.trim()}>
          {lookup.isPending ? "Looking up…" : "Look up"}
        </Button>
      </div>
      {owner && (
        <div className="mt-2 flex items-center gap-3">
          <span>Owner <strong>{owner}</strong></span>
          <Button type="button" variant="secondary" size="sm" disabled={lookup.isPending}
            onClick={() => filterByOwner()}>
            Clear owner filter
          </Button>
        </div>
      )}
      <p id="github-feedback" role="alert" className="mt-2 text-red-700 empty:hidden dark:text-red-300">
        {message}
      </p>
    </form>
  );
}
