"use client";

export default function RootError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-8">
      <h1 className="text-2xl font-semibold text-charcoal-900">Something went wrong</h1>
      <p className="text-center text-charcoal-500">
        {error.message || "An unexpected error occurred. Please try again."}
      </p>
      <button
        onClick={reset}
        className="rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-primary-600"
      >
        Try again
      </button>
    </div>
  );
}
