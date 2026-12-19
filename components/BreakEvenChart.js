"use client";

import { useMemo } from "react";
import { CartesianGrid, Legend, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { calculateBreakEven } from "@/lib/breakEven";

const money = value => `₹${Number(value).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;

export default function BreakEvenChart({ costs }) {
  const data = useMemo(() => calculateBreakEven(costs), [costs]);
  return <section className="panel p-5 mt-5">
    <h2 className="text-xl font-bold">Break-even comparison</h2>
    <p className="text-slate-400 text-sm mt-1">On-premise uses the ₹2,40,000 upfront purchase plus ₹3,000 monthly maintenance, storage and transfer.</p>
    <p className="text-sm mt-3">{data.breakEvenMonth === null ? "No break-even within 5 years." : `On-premise first costs less in month ${data.breakEvenMonth}.`}</p>
    <div className="h-72 mt-3"><ResponsiveContainer width="100%" height="100%">
      <LineChart data={data.points}><CartesianGrid stroke="#29364b" /><XAxis dataKey="month" tick={{ fill: "#94a3b8" }} label={{ value: "Months", position: "insideBottom", fill: "#94a3b8" }} /><YAxis tickFormatter={money} tick={{ fill: "#94a3b8" }} /><Tooltip formatter={money} /><Legend />
        <Line dataKey="cloud" name="Best cloud monthly option" stroke="#60a5fa" dot={false} />
        <Line dataKey="onPremise" name="On-premise (upfront model)" stroke="#34d399" dot={false} />
        {data.breakEvenMonth !== null && <ReferenceLine x={data.breakEvenMonth} stroke="#fbbf24" strokeDasharray="4 4" label="Break-even" />}
      </LineChart>
    </ResponsiveContainer></div>
  </section>;
}
