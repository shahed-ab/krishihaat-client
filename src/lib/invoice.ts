import { jsPDF } from "jspdf";
import { formatDate } from "@/lib/format";
import type { Order, Payment } from "@/types";

function formatBdt(amount: number): string {
  return `BDT ${amount.toLocaleString("en-US")}`;
}

export function downloadOrderInvoice(order: Order, payment?: Payment | null): void {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 48;
  const contentWidth = pageWidth - margin * 2;

  // Brand header bar
  doc.setFillColor(26, 92, 56);
  doc.rect(0, 0, pageWidth, 88, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.text("KrishiHaat", margin, 46);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text("Farm-to-Home Harvest Pre-Order Invoice", margin, 64);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text("INVOICE", pageWidth - margin, 46, { align: "right" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(order.tranId, pageWidth - margin, 64, { align: "right" });

  let y = 122;
  doc.setTextColor(30, 41, 35);

  // Meta row (left: Billed To, right: Order Info)
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text("BILLED TO", margin, y);
  doc.text("INVOICE DETAILS", pageWidth / 2 + 12, y);

  y += 16;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);

  const buyerLines = [
    order.buyerName,
    order.buyerEmail,
    order.buyerPhone,
    order.deliveryAddress,
    order.deliveryDistrict,
  ].filter(Boolean);

  buyerLines.forEach((line, idx) => {
    doc.text(String(line), margin, y + idx * 14);
  });

  const infoRows: [string, string][] = [
    ["Order Date:", formatDate(order.createdAt)],
    ["Harvest Date:", formatDate(order.harvestDate)],
    ["Payment Status:", order.paymentStatus.replace(/_/g, " ").toUpperCase()],
    ["Payment Method:", payment?.cardType || "Stripe"],
    ["Order Status:", order.status.toUpperCase()],
  ];

  infoRows.forEach(([label, value], idx) => {
    const rowY = y + idx * 14;
    doc.setFont("helvetica", "bold");
    doc.text(label, pageWidth / 2 + 12, rowY);
    doc.setFont("helvetica", "normal");
    doc.text(value, pageWidth - margin, rowY, { align: "right" });
  });

  y += Math.max(buyerLines.length, infoRows.length) * 14 + 34;

  // Farm / Seller box
  doc.setFillColor(244, 247, 242);
  doc.roundedRect(margin, y, contentWidth, 42, 6, 6, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(26, 92, 56);
  doc.text("PRODUCER / FARM GROUP", margin + 14, y + 17);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(30, 41, 35);
  doc.text(`${order.farmName}  (${order.operatorEmail})`, margin + 14, y + 32);

  y += 66;

  // Items table header
  doc.setFillColor(26, 92, 56);
  doc.rect(margin, y, contentWidth, 28, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text("Harvest Batch", margin + 12, y + 18);
  doc.text("Qty", margin + 275, y + 18, { align: "right" });
  doc.text("Unit Price", margin + 365, y + 18, { align: "right" });
  doc.text("Amount", pageWidth - margin - 12, y + 18, { align: "right" });

  y += 28;
  const subtotal = order.quantityKg * order.pricePerKg;

  // Item row
  doc.setTextColor(30, 41, 35);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  const titleLines = doc.splitTextToSize(order.batchTitle, 210) as string[];
  doc.text(titleLines, margin + 12, y + 20);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(100, 110, 105);
  doc.text(order.cropName, margin + 12, y + 20 + titleLines.length * 13);

  doc.setFontSize(10);
  doc.setTextColor(30, 41, 35);
  doc.text(`${order.quantityKg} kg`, margin + 275, y + 20, { align: "right" });
  doc.text(formatBdt(order.pricePerKg), margin + 365, y + 20, { align: "right" });
  doc.text(formatBdt(subtotal), pageWidth - margin - 12, y + 20, { align: "right" });

  y += Math.max(46, titleLines.length * 13 + 30);
  doc.setDrawColor(220, 226, 220);
  doc.line(margin, y, pageWidth - margin, y);

  // Totals section
  y += 24;
  const totalsLabelX = pageWidth - margin - 190;
  const totalsValX = pageWidth - margin - 12;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text("Subtotal", totalsLabelX, y);
  doc.text(formatBdt(subtotal), totalsValX, y, { align: "right" });

  y += 20;
  doc.text("Delivery Charge", totalsLabelX, y);
  doc.text(formatBdt(order.deliveryCharge), totalsValX, y, { align: "right" });

  y += 14;
  doc.setDrawColor(26, 92, 56);
  doc.setLineWidth(1.2);
  doc.line(totalsLabelX, y, pageWidth - margin, y);

  y += 22;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(26, 92, 56);
  doc.text("Total Paid", totalsLabelX, y);
  doc.text(formatBdt(order.totalAmount), totalsValX, y, { align: "right" });

  if (payment?.valId) {
    y += 42;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(100, 110, 105);
    doc.text(`Payment Reference: ${payment.valId}`, margin, y);
  }

  // Footer
  const footerY = doc.internal.pageSize.getHeight() - 48;
  doc.setDrawColor(225, 230, 225);
  doc.setLineWidth(0.75);
  doc.line(margin, footerY - 16, pageWidth - margin, footerY - 16);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(110, 120, 115);
  doc.text(
    "Thank you for pre-ordering directly from verified Bangladeshi farmer groups with KrishiHaat.",
    pageWidth / 2,
    footerY,
    { align: "center" }
  );

  doc.save(`KrishiHaat-Invoice-${order.tranId}.pdf`);
}
