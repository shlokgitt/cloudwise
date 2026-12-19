"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const costKeys = [["onDemand", "On-demand IaaS"], ["reserved", "Reserved IaaS"], ["paas", "PaaS"], ["saas", "SaaS"], ["onPremise", "On-premise"]];
const money = value => `₹${Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

export default function ComparePage() {
  const [scenarios, setScenarios] = useState([]);
  const [first, setFirst] = useState("");
  const [second, setSecond] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    setFirst(params.get("a") || "");
    setSecond(params.get("b") || "");
    fetch("/api/scenarios").then(async response => {
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not load scenarios.");
      setScenarios(data.filter(item => item.result));
    }).catch(issue => setError(issue.message));
  }, []);

  function choose(which, value) {
    const nextFirst = which === "a" ? value : first;
    const nextSecond = which === "b" ? value : second;
    setFirst(nextFirst);
    setSecond(nextSecond);
    const params = new URLSearchParams();
    if (nextFirst) params.set("a", nextFirst);
    if (nextSecond) params.set("b", nextSecond);
    history.replaceState(null, "", `/compare${params.size ? `?${params}` : ""}`);
  }

  const a = scenarios.find(item => item.id === first);
  const b = scenarios.find(item => item.id === second);
  const left = a?.result;
  const right = b?.result;
  const rows = left && right ? [
    ["Users", left.workload.users, right.workload.users],
    ["Storage (GB)", left.workload.storageGB, right.workload.storageGB],
    ["Monthly transfer (GB)", left.workload.dataOutGB, right.workload.dataOutGB],
    ["Peak traffic (req/s)", Math.max(...left.workload.traffic), Math.max(...right.workload.traffic)],
    ["Recommended service model", left.recommendation.serviceModel, right.recommendation.serviceModel],
    ["Recommended deployment model", left.recommendation.deploymentModel, right.recommendation.deploymentModel],
    ...costKeys.map(([key, label]) => [`${label} monthly cost`, left.costs[key].total, right.costs[key].total]),
    ["Cheapest option", left.costs.cheapest.name, right.costs.cheapest.name],
    ["Elasticity monthly savings", left.scaling.monthlySavings, right.scaling.monthlySavings],
    ["SLA breach hours", left.scaling.breaches.length, right.scaling.breaches.length]
  ] : [];

  return <main className="max-w-6xl mx-auto p-5 md:p-8">
    <nav className="flex gap-3 text-sm mb-6"><Link className="text-blue-300 underline" href="/">Estimate</Link><Link className="text-blue-300 underline" href="/scenarios">Scenarios</Link><Link className="text-blue-300 underline" href="/how-we-decide">How we decide</Link></nav>
    <h1 className="text-3xl font-bold">Compare scenarios</h1>
    <div className="grid md:grid-cols-2 gap-4 mt-5">
      <label>First scenario<select className="field mt-1" value={first} onChange={event => choose("a", event.target.value)}><option value="">Select a saved scenario</option>{scenarios.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
      <label>Second scenario<select className="field mt-1" value={second} onChange={event => choose("b", event.target.value)}><option value="">Select a saved scenario</option>{scenarios.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
    </div>
    {error && <p role="alert" className="panel p-4 mt-5 text-amber-300">{error}</p>}
    {left && right && <div className="panel p-5 mt-5 overflow-x-auto">
      <table className="w-full text-sm text-left"><thead><tr className="text-slate-400 border-b border-slate-700"><th className="py-3">Measure</th><th>{a.name}</th><th>{b.name}</th></tr></thead>
        <tbody>{rows.map(([label, valueA, valueB]) => {
          const numeric = typeof valueA === "number" && typeof valueB === "number";
          return <tr key={label} className="border-b border-slate-800"><td className="py-3 pr-3">{label}</td>
            <td className={numeric && valueA < valueB ? "text-green-300 font-bold" : ""}>{label.includes("cost") || label.includes("savings") ? money(valueA) : valueA}</td>
            <td className={numeric && valueB < valueA ? "text-green-300 font-bold" : ""}>{label.includes("cost") || label.includes("savings") ? money(valueB) : valueB}</td>
          </tr>;
        })}</tbody>
      </table>
      <p className="text-slate-400 text-xs mt-3">Lower values are highlighted where the row compares numeric quantities. Costs are simulated.</p>
    </div>}
  </main>;
}
