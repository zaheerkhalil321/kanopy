/** The dark green area under the header. */
export function Band({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-canopy text-white">
      <div className="mx-auto max-w-5xl px-5 pt-6 pb-10 sm:pt-10 sm:pb-12">{children}</div>
    </div>
  );
}
