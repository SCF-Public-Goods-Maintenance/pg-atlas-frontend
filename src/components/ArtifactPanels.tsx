export function MetaRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-surface-dark/45 dark:text-white/50">
        {label}
      </dt>
      <dd className="mt-1 text-sm text-surface-dark dark:text-white">
        {children}
      </dd>
    </div>
  );
}

export function ErrorDetailPanel({ error }: { error: string }) {
  return (
    <section className="rounded-2xl border border-red-200 bg-red-50/50 p-6 dark:border-red-500/30 dark:bg-red-500/5">
      <h3 className="mb-2 text-base font-semibold text-red-700 dark:text-red-300">
        Error detail
      </h3>
      <pre className="max-h-64 overflow-auto whitespace-pre-wrap break-all rounded-lg bg-white p-3 font-mono text-xs text-red-800 dark:bg-red-500/10 dark:text-red-200">
        {error}
      </pre>
    </section>
  );
}

export function RawArtifactPanel({ raw }: { raw: string | null | undefined }) {
  return (
    <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-xs dark:border-white/15 dark:bg-white/5">
      <h3 className="mb-3 text-base font-semibold text-surface-dark dark:text-white">
        Raw artifact
      </h3>
      {raw ? (
        <pre className="max-h-[60vh] overflow-auto whitespace-pre rounded-lg bg-gray-50 p-3 font-mono text-xs text-surface-dark dark:bg-white/5 dark:text-white/80">
          {raw}
        </pre>
      ) : (
        <p className="text-sm text-surface-dark/50 dark:text-white/50">
          No raw artifact content available for this attempt.
        </p>
      )}
    </section>
  );
}
