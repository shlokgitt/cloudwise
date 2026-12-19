import test from "node:test";
import assert from "node:assert/strict";
import { apiEstimateShape, buildEstimate } from "../lib/estimate.js";
import { createEstimatePdf } from "../lib/pdfReport.js";

test("PDF report generates a valid document with estimate summary data", () => {
  const input = {
    appName: "Test workload",
    users: 800,
    storageGB: 100,
    dataOutGB: 50,
    osControl: true,
    dataOnCampus: false
  };
  const estimate = apiEstimateShape(buildEstimate(input));
  const pdf = createEstimatePdf({
    appName: input.appName,
    input,
    recommendation: estimate.recommendation,
    breakdown: estimate.breakdown,
    scaling: estimate.scaling
  });
  const bytes = new Uint8Array(pdf.output("arraybuffer"));
  assert.equal(new TextDecoder().decode(bytes.slice(0, 5)), "%PDF-");
  assert.ok(bytes.length > 1000);
});
