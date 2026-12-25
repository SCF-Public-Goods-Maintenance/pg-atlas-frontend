import RefreshButton from "./RefreshButton";
import { Link } from "@tanstack/react-router";
import { Breadcrumb } from "../../components/atoms/Breadcrumb";
import Button from "../../components/atoms/Button";
import { Skeleton } from "../../components/atoms/Skeleton";
import { StatusBadge } from "../../components/atoms/StatusBadge";
import { ErrorDetailPanel, MetaRow, RawArtifactPanel } from "../../components/ArtifactPanels";
import { useSbomSubmission } from "../../lib/api/queries/sbom";
import { sbomDetailRoute } from "../../routes/sbom";

const linkStyle = "font-medium text-primary-600 hover:underline dark:text-primary-400";

export default function SubmissionDetail() {
  const { submissionId } = sbomDetailRoute.useParams();
  const id = Number(submissionId);
  const valid = /^[1-9]\d*$/.test(submissionId) && Number.isSafeInteger(id);

  return (
    <div className="space-y-5 text-surface-dark dark:text-white">
      <Breadcrumb items={[
        { label: "Dashboard", href: "/" },
        { label: "SBOM Submissions", href: "/sbom", preserveSearch: true },
        { label: valid ? `#${id}` : "Invalid ID" },
      ]} />
      {valid ? <Submission id={id} /> : <p role="alert">Invalid submission ID.</p>}
    </div>
  );
}

function Submission({ id }: { id: number }) {
  const { data, isPending, isFetching, isError, refetch } = useSbomSubmission(id);
  if (isPending) return <Skeleton className="h-64 w-full rounded-xl" />;
  if (isError) return (
    <div role="alert" className="flex items-center gap-3">
      Unable to load submission #{id}.
      <Button variant="secondary" onClick={() => void refetch()}>Retry</Button>
    </div>
  );
  if (!data) return <p role="alert">Submission #{id} was not found.</p>;

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-3xl font-bold tracking-tight">SBOM submission #{id}</h2>
        <div className="flex items-center gap-3">
          <StatusBadge status={data.status} />
          <RefreshButton fetching={isFetching} refetch={refetch} />
        </div>
      </div>
      <section className="rounded-2xl border border-gray-100 bg-white p-6 dark:border-white/15 dark:bg-white/5">
        <h3 className="mb-4 font-semibold">Metadata</h3>
        <dl className="grid gap-4 break-words sm:grid-cols-2">
          <MetaRow label="Repository">
            <Link to="/sbom" search={{ repository: data.repository_claim }} className={linkStyle}>
              {data.repository_claim}
            </Link>
          </MetaRow>
          <MetaRow label="Submitted by">{data.actor_claim}</MetaRow>
          <MetaRow label="Submitted">{new Date(data.submitted_at).toLocaleString()}</MetaRow>
          <MetaRow label="Processed">
            {data.processed_at ? new Date(data.processed_at).toLocaleString() : "—"}
          </MetaRow>
          <MetaRow label="SBOM content hash">
            <code className="break-all text-xs">{data.sbom_content_hash}</code>
          </MetaRow>
          <MetaRow label="Artifact path">
            <code className="break-all text-xs">{data.artifact_path}</code>
          </MetaRow>
          {data.replaced_by_submission_id != null && (
            <MetaRow label="Replaced by">
              <Link
                to="/sbom/$submissionId"
                search
                params={{ submissionId: String(data.replaced_by_submission_id) }}
                className={linkStyle}
              >
                Submission #{data.replaced_by_submission_id}
              </Link>
            </MetaRow>
          )}
        </dl>
      </section>
      {data.error_detail && <ErrorDetailPanel error={data.error_detail} />}
      <RawArtifactPanel raw={data.raw_artifact} />
    </>
  );
}
