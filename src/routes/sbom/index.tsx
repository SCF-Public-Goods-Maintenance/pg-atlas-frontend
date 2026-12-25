import { lazy } from "react";
import { createRoute } from "@tanstack/react-router";
import { z } from "zod";
import { rootRoute } from "../__root";

const searchSchema = z.object({
  repository: z.string().trim().optional().catch(undefined),
  pageIndex: z.number().int().nonnegative().optional().catch(undefined),
  pageSize: z.number().int().min(1).max(100).optional().catch(undefined),
});

export const sbomIndexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/sbom",
  component: lazy(() => import("../../pages/SbomSubmissions")),
  validateSearch: (search) => searchSchema.parse(search),
});

export const sbomDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/sbom/$submissionId",
  validateSearch: (search) => searchSchema.parse(search),
  component: lazy(() => import("../../pages/SbomSubmissions/SubmissionDetail")),
});
