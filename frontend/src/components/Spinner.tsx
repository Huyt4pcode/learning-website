export function Spinner({ label = 'Đang tải…' }: { label?: string }) {
  return (
    <div className="spinner" role="status" aria-live="polite">
      <span className="spinner-dot" aria-hidden />
      {label}
    </div>
  );
}
