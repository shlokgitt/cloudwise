"use client";

import { createEstimatePdf } from "@/lib/pdfReport";

export default function PdfExportButton({ appName, input, recommendation, breakdown, scaling }) {
  function download() {
    createEstimatePdf({ appName, input, recommendation, breakdown, scaling }).save("cloudwise-estimate.pdf");
  }

  return <button className="btn-secondary" type="button" onClick={download}>Download PDF</button>;
}
