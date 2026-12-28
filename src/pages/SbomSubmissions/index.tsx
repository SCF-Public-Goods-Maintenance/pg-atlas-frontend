import { Link } from "@tanstack/react-router";
import RefreshButton from "./RefreshButton";
import { Search } from "lucide-react";
import { MaterialReactTable, type MRT_ColumnDef } from "material-react-table";
import type { SbomSubmissionResponse } from "@pg-atlas/data-sdk";
import Button from "../../components/atoms/Button";
import MuiThemeProvider from "../../components/atoms/MuiThemeProvider";
import { StatusBadge } from "../../components/atoms/StatusBadge";
import { useSbomSubmissions } from "../../lib/api/queries/sbom";
import { sbomIndexRoute } from "../../routes/sbom";

const columns: MRT_ColumnDef<SbomSubmissionResponse>[] = [
  {
    accessorKey: "id",
    header: "ID",
    size: 80,
    Cell: ({ row }) => (
      <Link
        to="/sbom/$submissionId"
        search
        params={{ submissionId: String(row.original.id) }}
        onClick={(event) => event.stopPropagation()}
        className="font-medium text-primary-600 hover:underline dark:text-primary-400"
      >
        #{row.original.id}
      </Link>
    ),
  },
  { accessorKey: "repository_claim", header: "Repository", size: 260 },
  {
    accessorKey: "status",
    header: "Status",
    size: 120,
    Cell: ({ row }) => <StatusBadge status={row.original.status} />,
  },
  { accessorKey: "actor_claim", header: "Submitted by", size: 150 },
  {
    accessorKey: "submitted_at",
    header: "Submitted",
    Cell: ({ row }) => new Date(row.original.submitted_at).toLocaleString(),
  },
  {
    accessorKey: "processed_at",
    header: "Processed",
    Cell: ({ row }) => row.original.processed_at
      ? new Date(row.original.processed_at).toLocaleString()
      : "—",
  },
];

export default function SbomSubmissions() {
  const { repository, pageIndex = 0, pageSize = 20 } = sbomIndexRoute.useSearch();
  const navigate = sbomIndexRoute.useNavigate();
  const pagination = { pageIndex, pageSize };
  const { data, isPending, isFetching, isError, refetch } = useSbomSubmissions({
    repository: repository || undefined,
    limit: pageSize,
    offset: pageIndex * pageSize,
  });

  function filter(value: string) {
    void navigate({
      search: (prev) => ({ ...prev, repository: value.trim() || undefined, pageIndex: 0 }),
    });
  }

  return (
    <div className="text-surface-dark dark:text-white">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-3xl font-bold tracking-tight">SBOM Submissions</h2>
        <RefreshButton fetching={isFetching} refetch={refetch} />
      </div>
      <p className="mt-3 mb-6 max-w-2xl leading-relaxed text-surface-dark/70 dark:text-white/70">
        Track software bill of materials (SBOM) submissions. Select a submission to
        inspect its metadata, processing errors and raw artifact.
      </p>
      <form
        key={repository}
        className="mb-4 flex flex-wrap items-center gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          filter(String(new FormData(event.currentTarget).get("repository") ?? ""));
        }}
      >
        <label className="flex min-w-48 flex-1 items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3 shadow-sm focus-within:ring-2 focus-within:ring-primary-500/30 dark:border-white/15 dark:bg-white/5">
          <Search size={16} aria-hidden="true" />
          <span className="sr-only">Filter by repository</span>
          <input
            type="search"
            name="repository"
            defaultValue={repository}
            placeholder="Filter by repository (owner/repo)"
            className="min-w-0 flex-1 bg-transparent text-sm outline-none"
          />
        </label>
        <Button type="submit">Filter</Button>
        {repository && <Button type="button" variant="secondary" onClick={() => filter("")}>Clear</Button>}
      </form>
      {isError ? (
        <div role="alert" className="flex items-center gap-3 text-sm">
          Unable to load submissions.
          <Button variant="secondary" onClick={() => void refetch()}>Retry</Button>
        </div>
      ) : (
        <MuiThemeProvider>
          <MaterialReactTable
            columns={columns}
            data={data?.items ?? []}
            rowCount={data?.total ?? 0}
            manualPagination
            state={{ pagination, isLoading: isPending }}
            initialState={{ density: "compact" }}
            enableColumnActions={false}
            enableGlobalFilter={false}
            enableColumnFilters={false}
            enableSorting={false}
            onPaginationChange={(updater) => {
              const next = typeof updater === "function" ? updater(pagination) : updater;
              void navigate({ search: (prev) => ({ ...prev, ...next }) });
            }}
            muiTableBodyRowProps={({ row }) => ({
              onClick: () => navigate({
                to: "/sbom/$submissionId",
                search: true,
                params: { submissionId: String(row.original.id) },
              }),
              sx: { cursor: "pointer" },
            })}
          />
        </MuiThemeProvider>
      )}
    </div>
  );
}
