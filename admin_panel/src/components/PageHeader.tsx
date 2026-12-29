export default function PageHeader({
  title,
  children,
}: {
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        <span className="rounded-md bg-blush px-2 py-1 text-xs font-medium text-crimson-dark">
          Demo data
        </span>
      </div>
      {children}
    </header>
  );
}
