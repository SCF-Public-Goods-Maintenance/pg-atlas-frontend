import { useQuery } from "@tanstack/react-query";
import {
  getSbomSubmission,
  listSbomSubmissions,
  type ListSbomSubmissionsData,
  type SbomSubmissionDetailResponse,
} from "@pg-atlas/data-sdk";
import { client } from "../client";

type ListQuery = NonNullable<ListSbomSubmissionsData["query"]>;

// Optional until backend #142 and the corresponding SDK are released.
type SubmissionDetail = SbomSubmissionDetailResponse & {
  replaced_by_submission_id?: number | null;
};

export function useSbomSubmissions(query: ListQuery) {
  return useQuery({
    queryKey: ["sbom", "list", query],
    queryFn: async () => {
      const { data } = await listSbomSubmissions({ client, query, throwOnError: true });
      return data;
    },
  });
}

export function useSbomSubmission(id: number) {
  return useQuery({
    queryKey: ["sbom", "detail", id],
    queryFn: async (): Promise<SubmissionDetail | null> => {
      const { data, response, error } = await getSbomSubmission({
        client,
        path: { submission_id: id },
        throwOnError: false,
      });
      if (response?.status === 404) return null;
      if (!data) throw error ?? new Error("Unable to load submission");
      return data;
    },
  });
}
