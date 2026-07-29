import { LoginForm } from "./LoginForm";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string }>;
}) {
  const { from } = await searchParams;

  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas px-4">
      <div className="w-full max-w-sm rounded-sm border border-border bg-surface p-8">
        <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">
          Novapul
        </p>
        <h1 className="mt-1 font-display text-2xl font-semibold text-ink">
          UGC Studio
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          Enter the team password to continue.
        </p>
        <div className="mt-6">
          <LoginForm from={from ?? "/"} />
        </div>
      </div>
    </main>
  );
}
