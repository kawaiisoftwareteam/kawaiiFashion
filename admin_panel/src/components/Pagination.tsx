export default function Pagination({
  page,
  pageSize,
  total,
  onChange,
}: {
  page: number;
  pageSize: number;
  total: number;
  onChange: (page: number) => void;
}) {
  const last = Math.max(0, Math.ceil(total / pageSize) - 1);
  const button =
    "h-9 rounded-lg border border-line px-3 font-medium hover:border-ink disabled:opacity-40 disabled:hover:border-line";
  return (
    <div className="flex items-center justify-between gap-4 border-t border-line px-4 py-3 text-sm">
      <p className="text-muted tabular-nums" aria-live="polite">
        {total === 0
          ? "0 results"
          : `${page * pageSize + 1}–${Math.min(total, (page + 1) * pageSize)} of ${total.toLocaleString("en-US")}`}
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          className={button}
          disabled={page === 0}
          onClick={() => onChange(page - 1)}
        >
          Previous
        </button>
        <button
          type="button"
          className={button}
          disabled={page >= last}
          onClick={() => onChange(page + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}
