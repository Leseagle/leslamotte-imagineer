import PDFDocument from "pdfkit";
import type { Response } from "express";

export interface ReceiptData {
  sessionId: string;
  customerName: string;
  customerEmail: string;
  amountTotal: number;   // cents
  currency: string;
  createdAt: number;     // ms timestamp
  lineItems: {
    name: string;
    quantity: number;
    amountTotal: number; // cents
    currency: string;
  }[];
  cardBrand: string | null;
  cardLast4: string | null;
}

function formatCurrency(cents: number, currency: string): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency.toUpperCase(),
  }).format(cents / 100);
}

function formatDate(ms: number): string {
  return new Date(ms).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function streamReceiptPdf(data: ReceiptData, res: Response): void {
  const doc = new PDFDocument({ margin: 50, size: "LETTER" });

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename="receipt-${data.sessionId.slice(-12)}.pdf"`
  );
  doc.pipe(res);

  // ── Colour palette ────────────────────────────────────────────────────────
  const GOLD = "#C9A84C";
  const DARK = "#1A1612";
  const MID  = "#2C2620";
  const MUTED = "#8A7A6A";
  const WHITE = "#F5F0E8";

  // ── Header background ─────────────────────────────────────────────────────
  doc.rect(0, 0, doc.page.width, 130).fill(DARK);

  // Gold top rule
  doc.rect(0, 0, doc.page.width, 4).fill(GOLD);

  // Brand name
  doc
    .font("Helvetica-Bold")
    .fontSize(22)
    .fillColor(WHITE)
    .text("LES LAMOTTE", 50, 30, { characterSpacing: 4 });

  // Tagline
  doc
    .font("Helvetica")
    .fontSize(9)
    .fillColor(GOLD)
    .text("SPEAKER  ·  AUTHOR  ·  DESIGNER  ·  IMAGINEER", 50, 58, {
      characterSpacing: 1.5,
    });

  // "RECEIPT" label top-right
  doc
    .font("Helvetica-Bold")
    .fontSize(11)
    .fillColor(GOLD)
    .text("RECEIPT", 0, 30, { align: "right", width: doc.page.width - 50, characterSpacing: 3 });

  // Date top-right
  doc
    .font("Helvetica")
    .fontSize(9)
    .fillColor(MUTED)
    .text(formatDate(data.createdAt), 0, 50, { align: "right", width: doc.page.width - 50 });

  // Gold bottom rule of header
  doc.rect(0, 126, doc.page.width, 1).fill(GOLD);

  // ── Customer info ─────────────────────────────────────────────────────────
  let y = 155;

  doc
    .font("Helvetica-Bold")
    .fontSize(9)
    .fillColor(MUTED)
    .text("BILLED TO", 50, y, { characterSpacing: 1.5 });

  y += 16;
  if (data.customerName) {
    doc.font("Helvetica-Bold").fontSize(12).fillColor(DARK).text(data.customerName, 50, y);
    y += 16;
  }
  if (data.customerEmail) {
    doc.font("Helvetica").fontSize(10).fillColor(MUTED).text(data.customerEmail, 50, y);
    y += 14;
  }

  // Order reference right-aligned
  const refY = 155;
  doc
    .font("Helvetica-Bold")
    .fontSize(9)
    .fillColor(MUTED)
    .text("ORDER REFERENCE", 0, refY, { align: "right", width: doc.page.width - 50, characterSpacing: 1.5 });

  doc
    .font("Helvetica")
    .fontSize(8)
    .fillColor(DARK)
    .text(data.sessionId.slice(0, 32) + "…", 0, refY + 16, {
      align: "right",
      width: doc.page.width - 50,
    });

  if (data.cardLast4) {
    doc
      .font("Helvetica")
      .fontSize(9)
      .fillColor(MUTED)
      .text(
        `Paid with ${data.cardBrand ? data.cardBrand.charAt(0).toUpperCase() + data.cardBrand.slice(1) : "Card"} ···· ${data.cardLast4}`,
        0,
        refY + 36,
        { align: "right", width: doc.page.width - 50 }
      );
  }

  y = Math.max(y, refY + 60) + 20;

  // ── Divider ───────────────────────────────────────────────────────────────
  doc.rect(50, y, doc.page.width - 100, 1).fill("#E0D8CC");
  y += 20;

  // ── Line items table header ───────────────────────────────────────────────
  doc.rect(50, y, doc.page.width - 100, 24).fill(MID);

  doc
    .font("Helvetica-Bold")
    .fontSize(9)
    .fillColor(GOLD)
    .text("ITEM", 60, y + 7, { characterSpacing: 1 });

  doc
    .font("Helvetica-Bold")
    .fontSize(9)
    .fillColor(GOLD)
    .text("QTY", 0, y + 7, { align: "center", width: doc.page.width });

  doc
    .font("Helvetica-Bold")
    .fontSize(9)
    .fillColor(GOLD)
    .text("AMOUNT", 0, y + 7, { align: "right", width: doc.page.width - 60, characterSpacing: 1 });

  y += 34;

  // ── Line items ────────────────────────────────────────────────────────────
  data.lineItems.forEach((item, idx) => {
    if (idx % 2 === 0) {
      doc.rect(50, y - 4, doc.page.width - 100, 26).fill("#F9F6F0");
    }

    doc
      .font("Helvetica")
      .fontSize(10)
      .fillColor(DARK)
      .text(item.name, 60, y, { width: 300 });

    doc
      .font("Helvetica")
      .fontSize(10)
      .fillColor(MUTED)
      .text(String(item.quantity), 0, y, { align: "center", width: doc.page.width });

    doc
      .font("Helvetica-Bold")
      .fontSize(10)
      .fillColor(DARK)
      .text(formatCurrency(item.amountTotal, item.currency), 0, y, {
        align: "right",
        width: doc.page.width - 60,
      });

    y += 26;
  });

  y += 10;

  // ── Total row ─────────────────────────────────────────────────────────────
  doc.rect(50, y, doc.page.width - 100, 1).fill("#E0D8CC");
  y += 16;

  doc
    .font("Helvetica-Bold")
    .fontSize(12)
    .fillColor(DARK)
    .text("TOTAL PAID", 60, y);

  doc
    .font("Helvetica-Bold")
    .fontSize(14)
    .fillColor(GOLD)
    .text(formatCurrency(data.amountTotal, data.currency), 0, y - 1, {
      align: "right",
      width: doc.page.width - 60,
    });

  y += 40;

  // ── Thank-you note ────────────────────────────────────────────────────────
  doc.rect(50, y, doc.page.width - 100, 1).fill("#E0D8CC");
  y += 20;

  doc
    .font("Helvetica-Oblique")
    .fontSize(10)
    .fillColor(MUTED)
    .text(
      "Thank you for your purchase. For questions, please contact us at les@leslamotte.com.",
      50,
      y,
      { align: "center", width: doc.page.width - 100 }
    );

  // ── Footer ────────────────────────────────────────────────────────────────
  const footerY = doc.page.height - 60;
  doc.rect(0, footerY - 4, doc.page.width, 1).fill(GOLD);

  doc
    .font("Helvetica")
    .fontSize(8)
    .fillColor(MUTED)
    .text("leslamotte.com  ·  Imagineer Your Future", 50, footerY + 6, {
      align: "center",
      width: doc.page.width - 100,
    });

  doc.end();
}
