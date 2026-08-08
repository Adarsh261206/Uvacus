import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-8">
      <h1 className="text-4xl font-bold text-charcoal-900">404</h1>
      <p className="text-center text-charcoal-500">The page you are looking for does not exist.</p>
      <Link
        href="/"
        className="rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-primary-600"
      >
        Go home
      </Link>
    </div>
  );
}
