/**
 * Repos feature — TanStack Query hooks wrapping @pg-atlas/data-sdk.
 *
 * Key convention: ["repos", action, ...params]
 */
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import {
  listRepos,
  getRepo,
  getRepoDependsOn,
  getRepoHasDependents,
  getRepoContributors,
  type ListReposData,
  type GetRepoContributorsData,
} from "@pg-atlas/data-sdk";
import { client } from "../client";

type ListReposQuery = NonNullable<ListReposData["query"]>;
type GetRepoContributorsQuery = NonNullable<GetRepoContributorsData["query"]>;

export const repoKeys = {
  all: ["repos"] as const,
  lists: () => [...repoKeys.all, "list"] as const,
  list: (params: ListReposQuery) => [...repoKeys.lists(), params] as const,
  details: () => [...repoKeys.all, "detail"] as const,
  detail: (canonicalId: string) =>
    [...repoKeys.details(), canonicalId] as const,
  dependsOn: (canonicalId: string) =>
    [...repoKeys.all, "depends-on", canonicalId] as const,
  hasDependents: (canonicalId: string) =>
    [...repoKeys.all, "has-dependents", canonicalId] as const,
  contributors: (canonicalId: string, params: GetRepoContributorsQuery = {}) =>
    [...repoKeys.all, "contributors", canonicalId, params] as const,
};

/* ── list ──────────────────────────────────────────────── */

async function fetchReposList(query: ListReposQuery) {
  const { data } = await listRepos({
    client,
    query,
    throwOnError: true,
  });
  return data;
}

export function useReposListSuspense(query: ListReposQuery = {}) {
  return useSuspenseQuery({
    queryKey: repoKeys.list(query),
    queryFn: () => fetchReposList(query),
  });
}

export function useReposList(query: ListReposQuery = {}) {
  return useQuery({
    queryKey: repoKeys.list(query),
    queryFn: () => fetchReposList(query),
  });
}

/* ── detail ────────────────────────────────────────────── */

export class RepoDetailRequestError extends Error {
  constructor(
    readonly response: Response | undefined,
    cause: unknown,
  ) {
    super(
      response ? `HTTP ${response.status}` : "Could not reach PG Atlas",
      { cause },
    );
  }
}

export async function fetchRepo(canonicalId: string) {
  const { data, error, response } = await getRepo({
    client,
    path: { canonical_id: canonicalId },
    throwOnError: false,
  });

  if (data === undefined) {
    throw new RepoDetailRequestError(response, error);
  }

  return data;
}

export function useRepoDetailSuspense(canonicalId: string) {
  return useSuspenseQuery({
    queryKey: repoKeys.detail(canonicalId),
    queryFn: () => fetchRepo(canonicalId),
  });
}

export function useRepoDetail(canonicalId: string) {
  return useQuery({
    queryKey: repoKeys.detail(canonicalId),
    queryFn: () => fetchRepo(canonicalId),
    enabled: Boolean(canonicalId),
  });
}

/* ── depends-on ────────────────────────────────────────── */

async function fetchRepoDependsOn(canonicalId: string) {
  const { data } = await getRepoDependsOn({
    client,
    path: { canonical_id: canonicalId },
    throwOnError: true,
  });
  return data;
}

export function useRepoDependsOnSuspense(canonicalId: string) {
  return useSuspenseQuery({
    queryKey: repoKeys.dependsOn(canonicalId),
    queryFn: () => fetchRepoDependsOn(canonicalId),
  });
}

export function useRepoDependsOn(canonicalId: string) {
  return useQuery({
    queryKey: repoKeys.dependsOn(canonicalId),
    queryFn: () => fetchRepoDependsOn(canonicalId),
    enabled: Boolean(canonicalId),
  });
}

/* ── has-dependents ────────────────────────────────────── */

async function fetchRepoHasDependents(canonicalId: string) {
  const { data } = await getRepoHasDependents({
    client,
    path: { canonical_id: canonicalId },
    throwOnError: true,
  });
  return data;
}

export function useRepoHasDependentsSuspense(canonicalId: string) {
  return useSuspenseQuery({
    queryKey: repoKeys.hasDependents(canonicalId),
    queryFn: () => fetchRepoHasDependents(canonicalId),
  });
}

export function useRepoHasDependents(canonicalId: string) {
  return useQuery({
    queryKey: repoKeys.hasDependents(canonicalId),
    queryFn: () => fetchRepoHasDependents(canonicalId),
    enabled: Boolean(canonicalId),
  });
}

/* ── contributors ──────────────────────────────────────── */

async function fetchRepoContributors(
  canonicalId: string,
  query: GetRepoContributorsQuery,
) {
  const { data } = await getRepoContributors({
    client,
    path: { canonical_id: canonicalId },
    query,
    throwOnError: true,
  });
  return data;
}

export function useRepoContributorsSuspense(
  canonicalId: string,
  query: GetRepoContributorsQuery = {},
) {
  return useSuspenseQuery({
    queryKey: repoKeys.contributors(canonicalId, query),
    queryFn: () => fetchRepoContributors(canonicalId, query),
  });
}

export function useRepoContributors(
  canonicalId: string,
  query: GetRepoContributorsQuery = {},
) {
  return useQuery({
    queryKey: repoKeys.contributors(canonicalId, query),
    queryFn: () => fetchRepoContributors(canonicalId, query),
    enabled: Boolean(canonicalId),
  });
}
