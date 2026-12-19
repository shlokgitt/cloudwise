"use client";

import { useMemo } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { calculateMixedPlan } from "@/lib/mixedPlan";
import { CONFIG } from "@/lib/config";

const money = value => `₹${Number(value).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

export default function MixedPlan({ scaling, hourlyPrice }) {
  const plan = useMemo(() => calculateMixedPlan(scaling.required, hourlyPrice), [scaling, hourlyPrice]);
  const allDemand = scaling.required.reduce((sum, count) => sum + count * hourlyPrice, 0) * 30;
  const allReserved = Math.max(...scaling.required) * hourlyPrice * (1 - CONFIG.reservedDiscount) * CONFIG.monthHours;
  const chartData = [
    { plan: "All on-demand", monthly: allDemand },
    { plan: "Mixed", monthly: plan.monthly },
    { plan: "All reserved", monthly: allReserved }
  ];
  return <section className="panel p-5 mt-5">
    <h2 className="text-xl font-bold">Mixed reserved + on-demand plan</h2>
    <p className="text-slate-400 text-sm mt-1">Reserved capacity runs all 720 hours; above-baseline hourly demand is multiplied by 30 days.</p>
    <div className="grid sm:grid-cols-3 gap-3 mt-4">
      <Metric title="Chosen reserved baseline" value={`${plan.reservedInstances} instances`} />
      <Metric title="Mixed monthly compute" value={money(plan.monthly)} />
      <Metric title="All on-demand / all reserved" value={`${money(allDemand)} / ${money(allReserved)}`} />
    </div>
    <div className="h-56 mt-4"><ResponsiveContainer width="100%" height="100%">
      <BarChart data={chartData}><CartesianGrid stroke="#29364b" /><XAxis dataKey="plan" tick={{ fill: "#94a3b8", fontSize: 11 }} /><YAxis tick={{ fill: "#94a3b8" }} /><Tooltip formatter={money} /><Bar dataKey="monthly" name="Monthly compute cost" fill="#60a5fa" /></BarChart>
    </ResponsiveContainer></div>
  </section>;
}

function Metric({ title, value }) {
  return <div className="bg-slate-900 rounded-xl p-3"><p className="text-xs text-slate-400">{title}</p><p className="font-bold mt-1">{value}</p></div>;
}
