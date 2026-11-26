import { getApiBaseUrl } from "@/lib/env";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 px-6 py-16">
      <p className="text-sm font-medium uppercase tracking-wide text-zinc-500">
        Job Board
      </p>
      <h1 className="text-3xl font-semibold tracking-tight">Frontend scaffold</h1>
      <p className="max-w-xl text-lg leading-relaxed text-zinc-600">
        Next.js, Tailwind, TanStack Query, React Hook Form, and Zod are installed.
        The shared API client lives in{" "}
        <code className="rounded bg-zinc-200/80 px-1.5 py-0.5 text-sm">
          src/lib/api
        </code>
        .
      </p>
      <p className="text-sm text-zinc-500">
        API base:{" "}
        <code className="rounded bg-zinc-200/80 px-1.5 py-0.5">
          {getApiBaseUrl()}
        </code>{" "}
        — set{" "}
        <code className="rounded bg-zinc-200/80 px-1.5 py-0.5">
          NEXT_PUBLIC_API_URL
        </code>{" "}
        in <code className="rounded bg-zinc-200/80 px-1.5 py-0.5">.env.local</code>
        . Run dev on port <strong>3001</strong> so it does not clash with the
        Nest API on 3000.
      </p>
    </main>
  );
}