interface ToastProps {
  message: string | null;
}

export function Toast({ message }: ToastProps) {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-16 left-1/2 -translate-x-1/2 md:top-auto md:left-auto md:translate-x-0 md:bottom-6 md:right-6 z-40 w-[calc(100%-32px)] max-w-sm rounded-lg bg-light-inverse-surface text-light-inverse-on-surface px-gutter-lg py-gutter-md flex items-center gap-gutter-sm shadow-lg print-hide"
    >
      <span className="material-symbols-outlined text-title-md text-light-inverse-primary shrink-0" aria-hidden="true">
        check_circle
      </span>
      <span className="font-body text-body-md">{message}</span>
    </div>
  );
}
