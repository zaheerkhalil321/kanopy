export function Notice({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-line bg-white px-6 py-16 text-center">
      <h2 className="text-lg font-semibold">{title}</h2>
      <div className="mx-auto mt-2 max-w-md text-muted">{children}</div>
    </div>
  );
}
