type Props = Omit<React.ComponentProps<"select">, "children"> & {
  options: Record<string, string>;
};

/** A dropdown whose arrow sits inside the field. The menu is styled in globals.css. */
export function Select({ options, className = "", ...props }: Props) {
  return (
    <div className="relative">
      <select {...props} className={`select w-full pr-11 pl-4 ${className}`}>
        {Object.entries(options).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
      <svg
        aria-hidden
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-muted"
      >
        <path d="m4 6 4 4 4-4" />
      </svg>
    </div>
  );
}
