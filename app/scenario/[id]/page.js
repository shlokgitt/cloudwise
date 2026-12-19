import { notFound } from "next/navigation";
import { getScenario, getSql } from "@/lib/db";
import ScenarioView from "./ScenarioView";

export const dynamic = "force-dynamic";

export default async function ScenarioPage({ params }) {
  const { id } = await params;
  if (!getSql()) {
    return <main className="max-w-4xl mx-auto p-8"><h1 className="text-2xl font-bold">Database unavailable</h1><p className="text-slate-400 mt-2">Configure DATABASE_URL to load saved scenarios.</p></main>;
  }
  const scenario = await getScenario(id);
  if (!scenario || !scenario.result) notFound();
  return <ScenarioView scenario={scenario} />;
}
