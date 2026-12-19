"use client";

import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

export default function PdfExportButton({ appName, input, recommendation, breakdown, scaling }) {
  function download() {
    const pdf = new jsPDF();
    pdf.setFontSize(18);
    pdf.text("CloudWise simulated estimate", 14, 18);
    pdf.setFontSize(11);
    pdf.text(`Application: ${appName}`, 14, 28);
    pdf.text(`Users: ${input.users} | Storage: ${input.storageGB} GB | Transfer: ${input.dataOutGB} GB`, 14, 36);
    pdf.text(`Recommendation: ${recommendation.serviceModel} / ${recommendation.deploymentModel}`, 14, 44);
    let y = 52;
    for (const reason of recommendation.reasons) {
      const lines = pdf.splitTextToSize(`- ${reason}`, 180);
      pdf.text(lines, 14, y);
      y += lines.length * 5 + 2;
    }
    const rows = [
      ["On-demand IaaS", breakdown.onDemand],
      ["Reserved IaaS", breakdown.reserved],
      ["PaaS", breakdown.paas],
      ["SaaS", breakdown.saas],
      ["On-premise", breakdown.onPremise]
    ];
    autoTable(pdf, {
      startY: y + 3,
      head: [["Option", "Compute", "Storage", "Transfer", "Total"]],
      body: rows.map(([name, item]) => [name, item.compute.toFixed(2), item.storage.toFixed(2), item.transfer.toFixed(2), item.total.toFixed(2)])
    });
    const summaryY = pdf.lastAutoTable.finalY + 10;
    pdf.text(`Elastic savings: INR ${scaling.dailySavings.toFixed(2)} daily / INR ${scaling.monthlySavings.toFixed(2)} monthly`, 14, summaryY);
    pdf.text(`Fixed-plan waste: ${scaling.wastePercent.toFixed(1)}% | SLA breach hours: ${scaling.breaches.length}`, 14, summaryY + 7);
    pdf.text("All prices and results are simulated; this is not a real cloud bill.", 14, summaryY + 14);
    pdf.save("cloudwise-estimate.pdf");
  }

  return <button className="btn-secondary" type="button" onClick={download}>Download PDF</button>;
}
