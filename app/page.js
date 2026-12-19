"use client";

import { useState } from "react";
import { CONFIG, DEFAULT_TRAFFIC, WORKLOAD_TEMPLATES } from "@/lib/config";
import ElasticityChart from "@/components/ElasticityChart";
import BreakEvenChart from "@/components/BreakEvenChart";
import MixedPlan from "@/components/MixedPlan";
import PdfExportButton from "@/components/PdfExportButton";

const labels = Array.from({ length: 24 }, (_, hour) => `${String(hour).padStart(2, "0")}:00`);
const money = value => `₹${Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
const initialForm = {
  appName: "College ERP", users: "2500", storageGB: "500", dataOutGB: "300",
  osControl: false, dataOnCampus: true, publicTraffic: false,
  customCode: true, readyMadeSoftware: false, sharedInstitutions: false,
  instanceCapacity: CONFIG.defaultSimulatorCapacity, trafficCurve: WORKLOAD_TEMPLATES["College ERP"].traffic
};

export default function Home() {
  const [form, setForm] = useState(initialForm);
  const [description, setDescription] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [scenarioName, setScenarioName] = useState("My CloudWise Scenario");
  const [scenarioUrl, setScenarioUrl] = useState("");
  const [busy, setBusy] = useState(false);

  function update(field, value) {
    setForm(current => ({ ...current, [field]: value }));
  }

  function useTemplate(name) {
    setForm({ ...WORKLOAD_TEMPLATES[name], instanceCapacity: CONFIG.defaultSimulatorCapacity, trafficCurve: [...WORKLOAD_TEMPLATES[name].traffic] });
    setResult(null);
    setError("");
  }

  async function estimate() {
    setError("");
    setScenarioUrl("");
    const numeric = ["users", "storageGB", "dataOutGB"];
    for (const field of numeric) {
      if (form[field] === "" || !Number.isFinite(Number(form[field])) || Number(form[field]) < 0) {
        setError(`${field} must be a non-negative number.`);
        return;
      }
    }
    if (form.trafficCurve.length !== 24 || form.trafficCurve.some(value => !Number.isFinite(Number(value)) || Number(value) < 0)) {
      setError("Enter exactly 24 non-negative requests-per-second values.");
      return;
    }
    const input = {
      ...form, users: Number(form.users), storageGB: Number(form.storageGB),
      dataOutGB: Number(form.dataOutGB), trafficCurve: form.trafficCurve.map(Number)
    };
    setBusy(true);
    try {
      const response = await fetch("/api/estimate", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(input)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not calculate estimate.");
      setResult({ ...data, input });
    } catch (issue) {
      setError(issue.message);
    } finally {
      setBusy(false);
    }
  }

  async function saveScenario() {
    if (!result) return;
    setError("");
    try {
      const response = await fetch("/api/scenarios", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: scenarioName, input: result.input })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not save scenario.");
      setScenarioUrl(`${location.origin}${data.url}`);
    } catch (issue) {
      setError(issue.message);
    }
  }

  function parseDescription() {
    const text = description.toLowerCase();
    const readNumber = regex => {
      const match = text.match(regex);
      return match ? Number(match[1].replace(/,/g, "")) : null;
    };
    const users = readNumber(/([\d,]+)\s*(?:users?|students?)/);
    const storage = readNumber(/([\d,]+)\s*(?:gb\s*)?(?:storage|disk)/);
    const transfer = readNumber(/([\d,]+)\s*(?:gb\s*)?(?:transfer|data\s*out)/);
    setForm(current => ({
      ...current,
      ...(users === null ? {} : { users: String(users) }),
      ...(storage === null ? {} : { storageGB: String(storage) }),
      ...(transfer === null ? {} : { dataOutGB: String(transfer) }),
      osControl: /os[- ]level|root access|os control/.test(text),
      dataOnCampus: /on campus|on-prem|on premise|local data/.test(text),
      publicTraffic: /public traffic|public users|internet facing/.test(text),
      customCode: !/no custom code|ready[- ]made product|off[- ]the[- ]shelf/.test(text)
    }));
    setError("Rule-based fill applied where numbers and keywords were recognized. Review and edit every field.");
  }

  return <main className="max-w-7xl mx-auto p-5 md:p-8">
    <header className="flex flex-wrap justify-between items-center gap-4 mb-8">
      <div>
        <p className="text-blue-400 font-semibold tracking-widest text-xs">ABES CLOUD HACKATHON 2026 · PROBLEM 2</p>
        <h1 className="text-4xl font-bold mt-2">CloudWise<span className="text-blue-400">.</span></h1>
        <p className="text-slate-400 mt-2">Cloud service model and cost advisor</p>
      </div>
      <nav className="flex flex-wrap gap-2 text-sm">
        <a className="btn-secondary" href="/how-we-decide">How we decide</a>
        <a className="btn-secondary" href="/scenarios">Scenarios</a>
        <a className="btn-secondary" href="/compare">Compare</a>
        <a className="btn-secondary" href="/health" target="_blank">Health</a>
      </nav>
    </header>

    <section className="panel p-5 mb-5">
      <h2 className="text-lg font-bold">Start from a workload template</h2>
      <div className="flex flex-wrap gap-2 mt-3">{Object.keys(WORKLOAD_TEMPLATES).map(name =>
        <button key={name} className="btn-secondary" type="button" onClick={() => useTemplate(name)}>{name}</button>)}</div>
      <label className="block text-sm mt-4 mb-1">Describe your app (offline rule-based fill)</label>
      <div className="flex flex-wrap gap-2">
        <textarea className="field min-h-20 flex-1" value={description} onChange={event => setDescription(event.target.value)} placeholder="Example: 800 users, 100 GB storage, 50 GB data transfer, needs OS control" />
        <button className="btn-secondary self-start" type="button" onClick={parseDescription}>Fill recognized fields</button>
      </div>
    </section>

    <section className="grid lg:grid-cols-3 gap-5">
      <div className="panel p-5">
        <h2 className="text-xl font-bold mb-4">Workload details</h2>
        <label className="block text-sm mb-1">Application name</label>
        <input className="field mb-3" value={form.appName} onChange={event => update("appName", event.target.value)} />
        <div className="grid grid-cols-2 gap-3">
          <NumberField label="Users" value={form.users} onChange={value => update("users", value)} />
          <NumberField label="Storage (GB)" value={form.storageGB} onChange={value => update("storageGB", value)} />
          <div className="col-span-2"><NumberField label="Monthly data out (GB)" value={form.dataOutGB} onChange={value => update("dataOutGB", value)} /></div>
        </div>
        <div className="space-y-3 my-5 text-sm">
          <Check label="Need OS-level control" checked={form.osControl} onChange={value => update("osControl", value)} />
          <Check label="Data must stay on campus" checked={form.dataOnCampus} onChange={value => update("dataOnCampus", value)} />
          <Check label="Serve public traffic" checked={form.publicTraffic} onChange={value => update("publicTraffic", value)} />
          <Check label="Custom application code is needed" checked={form.customCode} onChange={value => update("customCode", value)} />
          <Check label="Ready-made software is available" checked={form.readyMadeSoftware} onChange={value => update("readyMadeSoftware", value)} />
          <Check label="Share infrastructure with other institutions" checked={form.sharedInstitutions} onChange={value => update("sharedInstitutions", value)} />
        </div>
        <label className="block text-sm mb-1">Simulator VM size</label>
        <select className="field mb-4" value={form.instanceCapacity} onChange={event => update("instanceCapacity", Number(event.target.value))}>
          {CONFIG.vm.map(vm => <option key={vm.capacity} value={vm.capacity}>{vm.name} · {vm.capacity} req/s · ₹{vm.hourly}/hour</option>)}
        </select>
        <button className="btn w-full" type="button" onClick={estimate} disabled={busy}>{busy ? "Calculating…" : "Generate cloud estimate"}</button>
      </div>

      <div className="panel p-5 lg:col-span-2">
        <div className="flex justify-between items-center gap-3"><h2 className="text-xl font-bold">24-hour traffic curve</h2>
          <button className="btn-secondary text-sm" type="button" onClick={() => update("trafficCurve", [...DEFAULT_TRAFFIC])}>Reset curve</button></div>
        <p className="text-slate-400 text-sm mt-1 mb-4">Requests per second during each hour. Enter exactly 24 non-negative values.</p>
        <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 max-h-96 overflow-y-auto pr-1">
          {form.trafficCurve.map((value, hour) => <label key={hour} className="text-xs text-slate-400">{labels[hour]}
            <input className="field mt-1 px-2 py-2" type="number" min="0" step="any" value={value}
              onChange={event => update("trafficCurve", form.trafficCurve.map((old, index) => index === hour ? event.target.value : old))} />
          </label>)}
        </div>
      </div>
    </section>

    {error && <div role="alert" className="panel p-4 mt-5 text-sm text-amber-300 break-all">{error}</div>}
    {scenarioUrl && <div className="panel p-4 mt-5 text-sm">Scenario saved: <a className="text-blue-300 underline" href={scenarioUrl}>{scenarioUrl}</a></div>}

    {result && <>
      <section className="grid md:grid-cols-2 gap-5 mt-6">
        {[["Recommended service model", result.recommendation.serviceModel], ["Recommended deployment model", result.recommendation.deploymentModel]].map(([label, value]) =>
          <div key={label} className="panel p-5"><p className="text-slate-400 text-sm">{label}</p><h2 className="text-2xl font-bold mt-2">{value}</h2></div>)}
        <div className="panel p-5 md:col-span-2">
          <h3 className="font-bold mb-2">Why this recommendation?</h3>
          <ul className="list-disc pl-5 text-sm text-slate-300 space-y-1">{result.recommendation.reasons.map(reason => <li key={reason}>{reason}</li>)}</ul>
          <a className="text-blue-300 underline text-sm inline-block mt-3" href="/how-we-decide">See all rules and cost assumptions</a>
        </div>
      </section>

      <section className="panel p-5 mt-5">
        <div className="flex flex-wrap justify-between gap-3 items-center mb-4">
          <div><h2 className="text-xl font-bold">Monthly cost comparison</h2><p className="text-amber-300 text-sm mt-1">Simulated costs, not real cloud bills.</p></div>
          <PdfExportButton appName={result.workload.appName} input={result.input} recommendation={result.recommendation} breakdown={result.breakdown} scaling={result.scaling} />
        </div>
        <div className="overflow-x-auto"><table className="w-full text-sm text-left">
          <thead className="text-slate-400 border-b border-slate-700"><tr><th className="py-3">Option</th><th>Instances / size</th><th>Compute</th><th>Storage</th><th>Transfer</th><th>Total</th></tr></thead>
          <tbody>{costRows.map(([key, title]) => {
            const row = result.breakdown[key];
            return <tr key={key} className="border-b border-slate-800"><td className="py-3 font-semibold">{title}{key === result.cheapest ? " · Cheapest" : ""}</td>
              <td>{row.instances ?? "—"} {row.vmSize ?? ""}</td><td>{money(row.compute)}</td><td>{money(row.storage)}</td><td>{money(row.transfer)}</td>
              <td className={key === result.cheapest ? "font-bold text-green-300" : "font-bold"}>{money(row.total)}</td></tr>;
          })}</tbody>
        </table></div>
        <p className="text-slate-400 text-xs mt-3">SaaS uses ₹150/user/month. Storage (₹2/GB-month) and data transfer (₹5/GB) are charged separately for every option.</p>
      </section>

      <section className="panel p-5 mt-5">
        <h2 className="text-xl font-bold">Elasticity simulator</h2>
        <p className="text-slate-400 text-sm mt-1">Requests during an hour use the capacity available at its start. Scale changes requested in hour h become available in hour h+1; the first hour starts correctly sized.</p>
        <div className="grid sm:grid-cols-5 gap-3 my-5">
          <Metric title="Fixed instances" value={result.scaling.fixedInstances} />
          <Metric title="Over-provisioning waste" value={`${result.scaling.wastePercent.toFixed(1)}%`} />
          <Metric title="Daily / monthly saving" value={`${money(result.scaling.dailySavings)} / ${money(result.scaling.monthlySavings)}`} />
          <Metric title="SLA breach hours" value={result.scaling.breaches.length} />
          <Metric title="Elastic / fixed daily cost" value={`${money(result.scaling.elasticDaily)} / ${money(result.scaling.fixedDaily)}`} />
        </div>
        <ElasticityChart traffic={result.workload.traffic} scaling={result.scaling} capacity={form.instanceCapacity} />
        <p className="text-sm text-amber-300 mt-3">Breach hours: {result.scaling.breaches.length ? result.scaling.breaches.map(hour => labels[hour]).join(", ") : "None"}</p>
        <p className="text-slate-400 text-xs mt-2">Fixed-plan waste = (fixed instance capacity-hours − total requested req/s-hours) ÷ fixed capacity-hours × 100. The simulator uses 100% of capacity as the hard SLA limit.</p>
      </section>

      <BreakEvenChart costs={result.breakdown} />
      <MixedPlan scaling={result.scaling} hourlyPrice={result.scaling.hourlyPrice} />

      <section className="panel p-5 mt-5">
        <h2 className="text-xl font-bold">Save this scenario</h2>
        <div className="flex flex-wrap gap-3 mt-3"><input className="field flex-1 min-w-48" value={scenarioName} onChange={event => setScenarioName(event.target.value)} />
          <button className="btn" type="button" onClick={saveScenario}>Save to database</button></div>
        <p className="text-slate-400 text-xs mt-2">Requires a configured PostgreSQL DATABASE_URL.</p>
      </section>
    </>}
    <footer className="text-center text-xs text-slate-500 py-8">CloudWise · Fictional ABES rate card · Simulated costs only</footer>
  </main>;
}

const costRows = [["onDemand", "On-demand IaaS"], ["reserved", "Reserved IaaS"], ["paas", "PaaS"], ["saas", "SaaS"], ["onPremise", "On-premise"]];

function NumberField({ label, value, onChange }) {
  return <label className="text-sm">{label}<input className="field mt-1" type="number" min="0" step="any" value={value} onChange={event => onChange(event.target.value)} /></label>;
}

function Check({ label, checked, onChange }) {
  return <label className="flex gap-2"><input type="checkbox" checked={checked} onChange={event => onChange(event.target.checked)} />{label}</label>;
}

function Metric({ title, value }) {
  return <div className="bg-slate-900 rounded-xl p-3"><p className="text-xs text-slate-400">{title}</p><p className="text-lg font-bold mt-1">{value}</p></div>;
}
