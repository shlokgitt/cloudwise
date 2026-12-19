import Link from "next/link";

const serviceRules = [
  ["OS control required", "IaaS", "Virtual machines provide operating-system control."],
  ["No OS control; custom code, or no ready-made product", "PaaS", "A managed platform runs custom applications without requiring VM administration."],
  ["No OS control; ready-made software selected; custom code not needed", "SaaS", "A finished product is the appropriate fit when the workload does not need custom code."]
];
const deploymentRules = [
  ["Campus data + public traffic", "Hybrid", "Keep restricted data local while serving public-facing traffic."],
  ["Campus data + no public traffic", "Private", "Keep the deployment on campus for internal use."],
  ["No campus data restriction", "Public", "A public deployment is suitable when the workload has no campus-only data requirement."],
  ["Shared with other institutions explicitly selected", "Community may be considered", "Community cloud is mentioned as an option, but does not replace the primary deployment rule above."]
];

export default function HowWeDecidePage() {
  return <main className="max-w-5xl mx-auto p-5 md:p-8">
    <nav className="flex gap-3 text-sm mb-6"><Link className="text-blue-300 underline" href="/">Estimate</Link><Link className="text-blue-300 underline" href="/scenarios">Scenarios</Link><Link className="text-blue-300 underline" href="/compare">Compare</Link></nav>
    <h1 className="text-3xl font-bold">How We Decide</h1>
    <p className="text-slate-400 mt-2">CloudWise uses transparent input-based rules. Recommendations are guidance for this simulation, not production architecture advice.</p>
    <RuleTable title="Service model rules" rows={serviceRules} />
    <RuleTable title="Deployment model rules" rows={deploymentRules} />

    <section className="panel p-5 mt-5">
      <h2 className="text-xl font-bold">The six cloud models</h2>
      <div className="grid md:grid-cols-2 gap-4 mt-4 text-sm">
        <Model title="IaaS" text="Infrastructure as a Service provides virtual machines and infrastructure that the customer configures and manages, including the operating system." />
        <Model title="PaaS" text="Platform as a Service provides a managed platform to deploy custom application code without managing the underlying operating system." />
        <Model title="SaaS" text="Software as a Service is a ready-made application paid for per user in this fictional rate card." />
        <Model title="Public cloud" text="Cloud resources are provided on a shared provider platform and are reachable for workloads without a campus-only restriction." />
        <Model title="Private cloud" text="Cloud infrastructure is dedicated to one organization; this app uses it as the recommendation for campus-only internal workloads." />
        <Model title="Hybrid cloud" text="A connected mix of local/private and public resources; recommended when the workload has both campus data and public traffic." />
        <Model title="Community cloud" text="Infrastructure shared by organizations with common requirements. It is considered only when the explicit shared-institutions checkbox is selected; it is not the primary model selected by the rules." />
      </div>
    </section>

    <section className="panel p-5 mt-5">
      <h2 className="text-xl font-bold">Cost and simulator assumptions</h2>
      <ul className="list-disc pl-5 text-sm text-slate-300 space-y-2 mt-3">
        <li>A month is fixed at 30 days or 720 hours; the target provisioning utilization is 70%, with at least one instance.</li>
        <li>VM and PaaS monthly costs provision enough instances for the daily peak and charge all 720 hours. IaaS evaluates all three VM sizes and picks the lowest compute cost.</li>
        <li>Reserved IaaS pays 60% of the selected on-demand VM compute cost. SaaS is ₹150 per user per month.</li>
        <li>Storage is ₹2/GB-month and monthly data transfer out is ₹5/GB for every option, including SaaS; the SaaS subscription does not include either charge.</li>
        <li>On-premise is amortised across 36 months, plus ₹3,000 monthly maintenance per server. Server count is sized to peak demand at 70% utilization.</li>
        <li>Traffic values are requests per second by hour. The default API curve is the 24-hour curve shown on the main form.</li>
        <li>Scale requests take one hour: the first hour starts correctly sized; each later hour uses the prior hour's requested instance count. Scale-down uses the same one-hour rule.</li>
        <li>SLA breaches use the hard limit of 100% of available instance capacity. Fixed-plan waste is (fixed capacity-hours − sum of traffic req/s-hours) ÷ fixed capacity-hours × 100.</li>
        <li>Break-even compares best cloud monthly total against on-premise upfront purchase plus monthly maintenance, storage, and transfer. It is a separate cash-flow model from amortised comparison.</li>
      </ul>
      <p className="text-amber-300 text-sm mt-4">All prices are simulated using the fictional ABES Cloud rate card. No estimate represents an actual cloud invoice.</p>
    </section>
  </main>;
}

function RuleTable({ title, rows }) {
  return <section className="panel p-5 mt-5">
    <h2 className="text-xl font-bold">{title}</h2>
    <div className="overflow-x-auto mt-3"><table className="w-full text-sm text-left"><thead className="text-slate-400"><tr><th className="py-2">Input</th><th>Recommendation</th><th>Reason</th></tr></thead>
      <tbody>{rows.map(([input, recommendation, reason]) => <tr key={input} className="border-t border-slate-700"><td className="py-3 pr-3">{input}</td><td className="pr-3 font-semibold">{recommendation}</td><td>{reason}</td></tr>)}</tbody>
    </table></div>
  </section>;
}

function Model({ title, text }) {
  return <div><h3 className="font-bold text-blue-300">{title}</h3><p className="text-slate-300 mt-1">{text}</p></div>;
}
