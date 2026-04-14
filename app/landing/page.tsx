import Link from "next/link";

export default function LandingPage() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-gradient-to-br from-slateboard-900 via-slateboard-800 to-wood-800 text-ivory-50">
      <div className="pointer-events-none absolute -right-40 top-10 h-96 w-96 rounded-full bg-wood-300/25 blur-3xl" />
      <div className="pointer-events-none absolute -left-40 bottom-0 h-96 w-96 rounded-full bg-slateboard-300/20 blur-3xl" />

      <div className="relative mx-auto flex min-h-screen w-full max-w-6xl flex-col justify-center px-6 py-16">
        <p className="font-heading text-2xl tracking-wide text-wood-200">ChessCoach Platform</p>
        <h1 className="mt-4 max-w-3xl font-heading text-5xl leading-tight md:text-7xl">
          Train smarter with role-based coaching workflows.
        </h1>
        <p className="mt-6 max-w-2xl text-lg text-ivory-100/85">
          Coaches manage batches, attendance, and tactical homework. Students track schedules and solve interactive puzzles in one secure platform.
        </p>

        <div className="mt-10 flex flex-wrap gap-4">
          <Link
            href="/register"
            className="rounded-xl bg-wood-400 px-6 py-3 text-base font-semibold text-slateboard-950 hover:bg-wood-300"
          >
            Create Account
          </Link>
          <Link
            href="/login"
            className="rounded-xl border border-ivory-200/40 px-6 py-3 text-base font-semibold text-ivory-50 hover:bg-ivory-50/10"
          >
            Sign In
          </Link>
        </div>
      </div>
    </main>
  );
}