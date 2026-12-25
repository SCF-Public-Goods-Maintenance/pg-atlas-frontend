import type { SubmissionStatus } from "@pg-atlas/data-sdk";

const STATUS_STYLES: Record<SubmissionStatus | "skipped", string> = {
  pending:
    "bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300",
  processed:
    "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300",
  skipped:
    "bg-slate-100 text-slate-700 dark:bg-slate-500/20 dark:text-slate-300",
  failed:
    "bg-red-100 text-red-700 dark:bg-red-500/10 dark:text-red-300",
};

export function StatusBadge({ status }: { status: keyof typeof STATUS_STYLES }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium capitalize ${STATUS_STYLES[status]}`}
    >
      {status}
    </span>
  );
}
