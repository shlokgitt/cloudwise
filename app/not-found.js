import Link from "next/link";

export default function NotFound() {
  return <main className="max-w-3xl mx-auto p-8">
    <div className="panel p-6"><p className="text-sm text-blue-300">404 · Scenario not found</p>
      <h1 className="text-2xl font-bold mt-2">We could not find that saved scenario.</h1>
      <p className="text-slate-400 mt-2">It may not exist, or it may have been removed from the database.</p>
      <Link href="/scenarios" className="text-blue-300 underline inline-block mt-4">Browse saved scenarios</Link>
    </div>
  </main>;
}
