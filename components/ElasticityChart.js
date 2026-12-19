"use client";

import { Bar, CartesianGrid, Cell, ComposedChart, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export default function ElasticityChart({ traffic, scaling, capacity }) {
  const rows = traffic.map((value, hour) => ({
    hour: `${String(hour).padStart(2, "0")}:00`,
    traffic: value,
    capacity: scaling.available[hour] * capacity,
    required: scaling.required[hour],
    available: scaling.available[hour],
    breach: scaling.breaches.includes(hour)
  }));
  return <div className="space-y-6">
    <div className="h-72">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={rows}><CartesianGrid stroke="#29364b" /><XAxis dataKey="hour" tick={{ fill: "#94a3b8", fontSize: 10 }} interval={3} /><YAxis tick={{ fill: "#94a3b8" }} /><Tooltip /><Legend />
          <Bar dataKey="traffic" name="Traffic (req/s)">{rows.map((row, index) => <Cell key={index} fill={row.breach ? "#ef4444" : "#60a5fa"} />)}</Bar>
          <Line dataKey="capacity" name="Available hard capacity" stroke="#34d399" strokeWidth={2} />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={rows}><CartesianGrid stroke="#29364b" /><XAxis dataKey="hour" tick={{ fill: "#94a3b8", fontSize: 10 }} interval={3} /><YAxis allowDecimals={false} tick={{ fill: "#94a3b8" }} /><Tooltip /><Legend />
          <Line dataKey="required" name="Instances requested" stroke="#fbbf24" strokeWidth={2} />
          <Line dataKey="available" name="Instances available (1-hour delay)" stroke="#34d399" strokeWidth={2} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  </div>;
}
