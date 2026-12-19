"use client";

import Link from "next/link";
import ElasticityChart from "@/components/ElasticityChart";
import BreakEvenChart from "@/components/BreakEvenChart";
import MixedPlan from "@/components/MixedPlan";
import PdfExportButton from "@/components/PdfExportButton";
import { CONFIG } from "@/lib/config";

const optionRows = [["onDemand", "On-demand IaaS"], ["reserved", "Reserved IaaS"], ["paas", "PaaS"], ["saas", "SaaS"], ["onPremise", "On-premise"]];
const money = value => `₹${Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

export default function ScenarioView({ scenario }) {
  const { result, input } = scenario;
  const costs = { ...result.costs, onPremise: result.costs.onPremise ?? result.costs.onPrem };
  const chartInput = { ...input, trafficCurve: input.trafficCurve ?? input.traffic };
  const capacity = input.instanceCapacity ?? CONFIG.defaultSimulatorCapacity;
  return <main className="max-w-6xl mx-auto p-5 md:p-8">
    <nav className="flex gap-3 text-sm mb-6"><Link className="text-blue-300 underline" href="/">Estimate</Link><Link className="text-blue-300 underline" href="/scenarios">Scenarios</Link><Link className="text-blue-300 underline" href="/compare">Compare</Link></nav>
    <div className="flex flex-wrap justify-between items-center gap-3"><div><h1 className="text-3xl font-bold">{scenario.name}</h1><p className="text-slate-400 mt-1">{input.appName} · saved {new Date(scenario.created_at).toLocaleString()}</p></div>
      <PdfExportButton appName={input.appName} input={input} recommendation={result.recommendation} breakdown={costs} scaling={result.scaling} />
    </div>
    <section className="grid md:grid-cols-2 gap-4 mt-5">
      <div className="panel p-5"><p className="text-slate-400 text-sm">Service model</p><h2 className="text-2xl font-bold mt-2">{result.recommendation.serviceModel}</h2></div>
      <div className="panel p-5"><p className="text-slate-400 text-sm">Deployment model</p><h2 className="text-2xl font-bold mt-2">{result.recommendation.deploymentModel}</h2></div>
    </section>
    <section className="panel p-5 mt-4"><h2 className="font-bold">Recommendation reasons</h2><ul className="list-disc pl-5 text-sm text-slate-300 mt-2 space-y-1">{result.recommendation.reasons.map(reason => <li key={reason}>{reason}</li>)}</ul><Link href="/how-we-decide" className="text-blue-300 underline text-sm inline-block mt-3">How we decide</Link></section>
    <section className="panel p-5 mt-4 overflow-x-auto"><h2 className="text-xl font-bold mb-3">Monthly cost comparison</h2><p className="text-amber-300 text-sm mb-3">Simulated costs, not real cloud bills.</p>
      <table className="w-full text-sm text-left"><thead><tr className="text-slate-400 border-b border-slate-700"><th className="py-2">Option</th><th>Compute</th><th>Storage</th><th>Transfer</th><th>Total</th></tr></thead>
        <tbody>{optionRows.map(([key, title]) => { const row = costs[key]; return <tr className="border-b border-slate-800" key={key}><td className="py-3">{title}</td><td>{money(row.compute)}</td><td>{money(row.storage)}</td><td>{money(row.transfer)}</td><td className="font-bold">{money(row.total)}</td></tr>; })}</tbody>
      </table>
    </section>
    <section className="panel p-5 mt-4"><h2 className="text-xl font-bold">Elasticity summary</h2>
      <div className="grid sm:grid-cols-4 gap-3 mt-4 text-sm">
        <Summary title="Daily / monthly saving" value={`${money(result.scaling.dailySavings)} / ${money(result.scaling.monthlySavings)}`} />
        <Summary title="Fixed-plan waste" value={`${result.scaling.wastePercent.toFixed(1)}%`} />
        <Summary title="SLA breach hours" value={result.scaling.breaches.length} />
        <Summary title="Fixed instances" value={result.scaling.fixedInstances} />
      </div>
      <p className="text-slate-400 text-sm mt-4">One-hour delay is applied: required capacity from hour h becomes available in hour h+1.</p>
      <ElasticityChart traffic={result.workload.traffic} scaling={result.scaling} capacity={capacity} />
    </section>
    <BreakEvenChart costs={costs} />
    <MixedPlan scaling={result.scaling} hourlyPrice={result.scaling.hourlyPrice} />
  </main>;
}

function Summary({ title, value }) {
  return <div className="bg-slate-900 rounded-xl p-3"><p className="text-slate-400 text-xs">{title}</p><p className="font-bold mt-1">{value}</p></div>;
}
