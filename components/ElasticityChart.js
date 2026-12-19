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
        <ComposedChart data={rows}><CartesianGrid stroke="#e2e8ee" /><XAxis dataKey="hour" tick={{ fill: "#64748b", fontSize: 10 }} interval={3} /><YAxis tick={{ fill: "#64748b" }} /><Tooltip /><Legend />
          <Bar dataKey="traffic" name="Traffic (req/s)">{rows.map((row, index) => <Cell key={index} fill={row.breach ? "#57161a" : "#0066cc"} />)}</Bar>
          <Line dataKey="capacity" name="Available hard capacity" stroke="#810831" strokeWidth={2} />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={rows}><CartesianGrid stroke="#e2e8ee" /><XAxis dataKey="hour" tick={{ fill: "#64748b", fontSize: 10 }} interval={3} /><YAxis allowDecimals={false} tick={{ fill: "#64748b" }} /><Tooltip /><Legend />
          <Line dataKey="required" name="Instances requested" stroke="#810831" strokeWidth={2} />
          <Line dataKey="available" name="Instances available (1-hour delay)" stroke="#0066cc" strokeWidth={2} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  </div>;
}
