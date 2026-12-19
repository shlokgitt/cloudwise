"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function ScenariosPage() {
  const [scenarios, setScenarios] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/scenarios").then(async response => {
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not load scenarios.");
      setScenarios(data);
    }).catch(issue => setError(issue.message));
  }, []);

  return <main className="max-w-5xl mx-auto p-5 md:p-8">
    <nav className="flex gap-3 text-sm mb-6"><Link className="text-blue-300 underline" href="/">Estimate</Link><Link className="text-blue-300 underline" href="/how-we-decide">How we decide</Link><Link className="text-blue-300 underline" href="/compare">Compare</Link></nav>
    <h1 className="text-3xl font-bold">Saved scenarios</h1>
    <p className="text-slate-400 mt-2">Saved estimates are stored in the configured PostgreSQL database.</p>
    {error && <p role="alert" className="panel p-4 mt-5 text-amber-300">{error}</p>}
    {!error && scenarios.length === 0 && <p className="panel p-4 mt-5">No saved scenarios yet.</p>}
    <div className="space-y-3 mt-5">{scenarios.map(scenario => <article key={scenario.id} className="panel p-4 flex flex-wrap justify-between gap-3">
      <div><h2 className="font-bold">{scenario.name}</h2><p className="text-xs text-slate-400">{new Date(scenario.created_at).toLocaleString()}</p></div>
      <Link className="btn-secondary" href={`/scenario/${scenario.id}`}>Open scenario</Link>
    </article>)}</div>
  </main>;
}
