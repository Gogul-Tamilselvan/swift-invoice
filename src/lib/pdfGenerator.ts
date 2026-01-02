import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Invoice, BusinessProfile, InvoiceSettings } from '@/types/invoice';
import { calculateInvoiceTotals } from '@/store/invoiceStore';
import { format } from 'date-fns';

const formatNumberForPDF = (amount: number): string => {
  const fixed = Number.isFinite(amount) ? amount : 0;
  return fixed
    .toFixed(2)
    .replace(/\B(?=(\d{3})+(?!\d))/g, ',');
};

const formatCurrencyForPDF = (amount: number, currency: string): string => {
  const code = (currency || 'USD').toUpperCase();
  return `${code} ${formatNumberForPDF(amount)}`;
};

const hexToRgb = (hex: string): [number, number, number] => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? [parseInt(result[1], 16), parseInt(result[2], 16), parseInt(result[3], 16)]
    : [34, 197, 94];
};

// Template: Modern (default)
const generateModernTemplate = (
  doc: jsPDF,
  invoice: Invoice,
  businessProfile: BusinessProfile,
  totals: ReturnType<typeof calculateInvoiceTotals>,
  primaryColor: [number, number, number]
) => {
  const textColor: [number, number, number] = [30, 30, 30];
  const mutedColor: [number, number, number] = [120, 120, 120];

  // Header - Business Info
  doc.setFontSize(24);
  doc.setTextColor(...primaryColor);
  doc.text(businessProfile.name, 20, 25);

  doc.setFontSize(10);
  doc.setTextColor(...mutedColor);
  let yPos = 32;
  doc.text(businessProfile.email, 20, yPos);
  yPos += 5;
  if (businessProfile.phone) {
    doc.text(businessProfile.phone, 20, yPos);
    yPos += 5;
  }
  doc.text(businessProfile.address, 20, yPos);
  yPos += 5;
  if (businessProfile.city) {
    doc.text(`${businessProfile.city}, ${businessProfile.country}`, 20, yPos);
    yPos += 5;
  }
  if (businessProfile.taxId) {
    doc.text(`Tax ID: ${businessProfile.taxId}`, 20, yPos);
  }

  // Invoice Title
  doc.setFontSize(32);
  doc.setTextColor(...textColor);
  doc.text('INVOICE', 190, 25, { align: 'right' });

  doc.setFontSize(12);
  doc.setTextColor(...mutedColor);
  doc.text(invoice.invoiceNumber, 190, 33, { align: 'right' });

  // Divider
  doc.setDrawColor(230, 230, 230);
  doc.line(20, 60, 190, 60);

  // Bill To Section
  doc.setFontSize(9);
  doc.setTextColor(...mutedColor);
  doc.text('BILL TO', 20, 72);

  doc.setFontSize(12);
  doc.setTextColor(...textColor);
  doc.text(invoice.client.name, 20, 79);

  doc.setFontSize(10);
  doc.setTextColor(...mutedColor);
  let clientY = 85;
  doc.text(invoice.client.email, 20, clientY);
  clientY += 5;
  if (invoice.client.phone) {
    doc.text(invoice.client.phone, 20, clientY);
    clientY += 5;
  }
  doc.text(invoice.client.address, 20, clientY);

  // Dates
  doc.setFontSize(9);
  doc.setTextColor(...mutedColor);
  doc.text('Issue Date', 140, 72);
  doc.setFontSize(10);
  doc.setTextColor(...textColor);
  doc.text(format(new Date(invoice.issueDate), 'MMMM dd, yyyy'), 140, 78);

  doc.setFontSize(9);
  doc.setTextColor(...mutedColor);
  doc.text('Due Date', 140, 88);
  doc.setFontSize(10);
  doc.setTextColor(...textColor);
  doc.text(format(new Date(invoice.dueDate), 'MMMM dd, yyyy'), 140, 94);

  // Line Items Table
  const tableData = invoice.lineItems.map((item) => {
    const subtotal = item.quantity * item.rate;
    const discountAmount = subtotal * (item.discount / 100);
    const afterDiscount = subtotal - discountAmount;
    const taxAmount = afterDiscount * (item.taxPercent / 100);
    const total = afterDiscount + taxAmount;
    return [
      item.description,
      item.quantity.toString(),
      formatCurrencyForPDF(item.rate, invoice.currency),
      `${item.taxPercent}%`,
      formatCurrencyForPDF(total, invoice.currency),
    ];
  });

  autoTable(doc, {
    startY: 110,
    head: [['Description', 'Qty', 'Rate', 'Tax', 'Amount']],
    body: tableData,
    theme: 'plain',
    styles: { font: 'helvetica', fontSize: 10, cellPadding: 3 },
    headStyles: {
      fillColor: [245, 245, 245],
      textColor: [100, 100, 100],
      fontStyle: 'bold',
      fontSize: 9,
      halign: 'right',
    },
    bodyStyles: { textColor: [30, 30, 30], fontSize: 10 },
    columnStyles: {
      0: { cellWidth: 70, halign: 'left' },
      1: { cellWidth: 25, halign: 'right' },
      2: { cellWidth: 40, halign: 'right' },
      3: { cellWidth: 25, halign: 'right' },
      4: { cellWidth: 40, halign: 'right' },
    },
    margin: { left: 10, right: 10 },
  });

  return { textColor, mutedColor };
};

// Template: Classic
const generateClassicTemplate = (
  doc: jsPDF,
  invoice: Invoice,
  businessProfile: BusinessProfile,
  totals: ReturnType<typeof calculateInvoiceTotals>,
  primaryColor: [number, number, number]
) => {
  const textColor: [number, number, number] = [0, 0, 0];
  const mutedColor: [number, number, number] = [80, 80, 80];

  // Border
  doc.setDrawColor(0, 0, 0);
  doc.setLineWidth(0.5);
  doc.rect(15, 15, 180, 267);

  // Header with background
  doc.setFillColor(...primaryColor);
  doc.rect(15, 15, 180, 25, 'F');

  doc.setFontSize(22);
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.text(businessProfile.name, 20, 30);

  doc.setFontSize(18);
  doc.text('INVOICE', 190, 30, { align: 'right' });

  // Business Info
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...mutedColor);
  let yPos = 48;
  doc.text(businessProfile.email, 20, yPos);
  if (businessProfile.phone) {
    doc.text(` | ${businessProfile.phone}`, 20 + doc.getTextWidth(businessProfile.email), yPos);
  }
  yPos += 5;
  doc.text(`${businessProfile.address}${businessProfile.city ? `, ${businessProfile.city}` : ''}`, 20, yPos);

  // Invoice number & dates
  doc.setFontSize(10);
  doc.setTextColor(...textColor);
  doc.text(`Invoice #: ${invoice.invoiceNumber}`, 140, 48);
  doc.text(`Date: ${format(new Date(invoice.issueDate), 'MMM dd, yyyy')}`, 140, 54);
  doc.text(`Due: ${format(new Date(invoice.dueDate), 'MMM dd, yyyy')}`, 140, 60);

  // Divider
  doc.setDrawColor(200, 200, 200);
  doc.line(20, 68, 190, 68);

  // Bill To
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...textColor);
  doc.text('Bill To:', 20, 76);
  doc.setFont('helvetica', 'normal');
  doc.text(invoice.client.name, 20, 82);
  doc.setFontSize(9);
  doc.setTextColor(...mutedColor);
  doc.text(invoice.client.email, 20, 87);
  doc.text(invoice.client.address, 20, 92);

  // Line Items Table
  const tableData = invoice.lineItems.map((item) => {
    const subtotal = item.quantity * item.rate;
    const discountAmount = subtotal * (item.discount / 100);
    const afterDiscount = subtotal - discountAmount;
    const taxAmount = afterDiscount * (item.taxPercent / 100);
    const total = afterDiscount + taxAmount;
    return [
      item.description,
      item.quantity.toString(),
      formatCurrencyForPDF(item.rate, invoice.currency),
      `${item.taxPercent}%`,
      formatCurrencyForPDF(total, invoice.currency),
    ];
  });

  autoTable(doc, {
    startY: 100,
    head: [['Description', 'Qty', 'Rate', 'Tax', 'Amount']],
    body: tableData,
    theme: 'grid',
    styles: { font: 'helvetica', fontSize: 9, cellPadding: 3 },
    headStyles: {
      fillColor: primaryColor,
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 9,
      halign: 'center',
    },
    bodyStyles: { textColor: [0, 0, 0], fontSize: 9 },
    columnStyles: {
      0: { cellWidth: 70, halign: 'left' },
      1: { cellWidth: 20, halign: 'center' },
      2: { cellWidth: 35, halign: 'right' },
      3: { cellWidth: 20, halign: 'center' },
      4: { cellWidth: 35, halign: 'right' },
    },
    margin: { left: 20, right: 20 },
  });

  return { textColor, mutedColor };
};

// Template: Minimal
const generateMinimalTemplate = (
  doc: jsPDF,
  invoice: Invoice,
  businessProfile: BusinessProfile,
  totals: ReturnType<typeof calculateInvoiceTotals>,
  primaryColor: [number, number, number]
) => {
  const textColor: [number, number, number] = [50, 50, 50];
  const mutedColor: [number, number, number] = [150, 150, 150];

  // Simple header
  doc.setFontSize(11);
  doc.setTextColor(...mutedColor);
  doc.text(businessProfile.name.toUpperCase(), 20, 20);

  doc.setFontSize(28);
  doc.setTextColor(...textColor);
  doc.setFont('helvetica', 'normal');
  doc.text('Invoice', 20, 35);

  doc.setFontSize(10);
  doc.setTextColor(...mutedColor);
  doc.text(invoice.invoiceNumber, 20, 42);

  // Dates - right aligned
  doc.text(`Issued: ${format(new Date(invoice.issueDate), 'MMM dd, yyyy')}`, 190, 20, { align: 'right' });
  doc.text(`Due: ${format(new Date(invoice.dueDate), 'MMM dd, yyyy')}`, 190, 26, { align: 'right' });

  // From / To section
  doc.setFontSize(8);
  doc.setTextColor(...mutedColor);
  doc.text('FROM', 20, 58);
  doc.text('TO', 110, 58);

  doc.setFontSize(10);
  doc.setTextColor(...textColor);
  doc.text(businessProfile.name, 20, 64);
  doc.text(invoice.client.name, 110, 64);

  doc.setFontSize(9);
  doc.setTextColor(...mutedColor);
  doc.text(businessProfile.email, 20, 70);
  doc.text(invoice.client.email, 110, 70);
  doc.text(businessProfile.address, 20, 76);
  doc.text(invoice.client.address, 110, 76);

  // Line Items Table
  const tableData = invoice.lineItems.map((item) => {
    const subtotal = item.quantity * item.rate;
    const discountAmount = subtotal * (item.discount / 100);
    const afterDiscount = subtotal - discountAmount;
    const taxAmount = afterDiscount * (item.taxPercent / 100);
    const total = afterDiscount + taxAmount;
    return [
      item.description,
      item.quantity.toString(),
      formatCurrencyForPDF(item.rate, invoice.currency),
      `${item.taxPercent}%`,
      formatCurrencyForPDF(total, invoice.currency),
    ];
  });

  autoTable(doc, {
    startY: 90,
    head: [['Description', 'Qty', 'Rate', 'Tax', 'Amount']],
    body: tableData,
    theme: 'plain',
    styles: { font: 'helvetica', fontSize: 9, cellPadding: 4 },
    headStyles: {
      fillColor: [255, 255, 255],
      textColor: [150, 150, 150],
      fontStyle: 'normal',
      fontSize: 8,
      halign: 'right',
    },
    bodyStyles: { textColor: [50, 50, 50], fontSize: 9 },
    columnStyles: {
      0: { cellWidth: 80, halign: 'left' },
      1: { cellWidth: 20, halign: 'right' },
      2: { cellWidth: 35, halign: 'right' },
      3: { cellWidth: 20, halign: 'right' },
      4: { cellWidth: 35, halign: 'right' },
    },
    margin: { left: 20, right: 20 },
    didDrawCell: (data) => {
      if (data.section === 'head') {
        doc.setDrawColor(220, 220, 220);
        doc.line(data.cell.x, data.cell.y + data.cell.height, data.cell.x + data.cell.width, data.cell.y + data.cell.height);
      }
    },
  });

  return { textColor, mutedColor };
};

export const generateInvoicePDF = (
  invoice: Invoice,
  businessProfile: BusinessProfile,
  settings?: InvoiceSettings
): jsPDF => {
  const doc = new jsPDF();
  doc.setFont('helvetica', 'normal');
  doc.setCharSpace(0);

  const totals = calculateInvoiceTotals(invoice.lineItems);
  const template = settings?.template || 'modern';

  const primaryColor: [number, number, number] = settings?.brandColor
    ? hexToRgb(settings.brandColor)
    : [34, 197, 94];

  let colors: { textColor: [number, number, number]; mutedColor: [number, number, number] };

  // Generate template-specific content
  switch (template) {
    case 'classic':
      colors = generateClassicTemplate(doc, invoice, businessProfile, totals, primaryColor);
      break;
    case 'minimal':
      colors = generateMinimalTemplate(doc, invoice, businessProfile, totals, primaryColor);
      break;
    default:
      colors = generateModernTemplate(doc, invoice, businessProfile, totals, primaryColor);
  }

  const { textColor, mutedColor } = colors;

  // Totals section
  const finalY = (doc as any).lastAutoTable.finalY + 10;

  doc.setFontSize(10);
  doc.setTextColor(...mutedColor);
  doc.text('Subtotal', 140, finalY);
  doc.setTextColor(...textColor);
  doc.text(formatCurrencyForPDF(totals.subtotal, invoice.currency), 190, finalY, { align: 'right' });

  let currentY = finalY;

  if (totals.totalDiscount > 0) {
    currentY += 6;
    doc.setTextColor(...mutedColor);
    doc.text('Discount', 140, currentY);
    doc.setTextColor(220, 38, 38);
    doc.text(`-${formatCurrencyForPDF(totals.totalDiscount, invoice.currency)}`, 190, currentY, { align: 'right' });
  }

  currentY += 6;
  doc.setTextColor(...mutedColor);
  doc.text('Tax', 140, currentY);
  doc.setTextColor(...textColor);
  doc.text(formatCurrencyForPDF(totals.totalTax, invoice.currency), 190, currentY, { align: 'right' });

  // Total Line
  currentY += 4;
  doc.setDrawColor(230, 230, 230);
  doc.line(140, currentY, 190, currentY);

  currentY += 8;
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('Total', 140, currentY);
  doc.setTextColor(...primaryColor);
  doc.text(formatCurrencyForPDF(totals.grandTotal, invoice.currency), 190, currentY, { align: 'right' });

  // Notes & Terms
  const notesY = currentY + 20;
  if (invoice.notes) {
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...mutedColor);
    doc.text('Notes', 20, notesY);
    doc.setFontSize(10);
    doc.setTextColor(...textColor);
    const splitNotes = doc.splitTextToSize(invoice.notes, 170);
    doc.text(splitNotes, 20, notesY + 5);
  }

  const termsY = notesY + (invoice.notes ? 20 : 0);
  if (invoice.terms) {
    doc.setFontSize(9);
    doc.setTextColor(...mutedColor);
    doc.text('Terms & Conditions', 20, termsY);
    doc.setFontSize(10);
    doc.setTextColor(...textColor);
    const splitTerms = doc.splitTextToSize(invoice.terms, 170);
    doc.text(splitTerms, 20, termsY + 5);
  }

  // Footer - Generated by Epinvoice
  const pageHeight = doc.internal.pageSize.height;
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...mutedColor);
  doc.text('Generated by ', 85, pageHeight - 15);
  doc.setTextColor(...primaryColor);
  doc.textWithLink('Epinvoice', 113, pageHeight - 15, { url: 'https://epinvoice.lovable.app' });

  return doc;
};

export const downloadInvoicePDF = (
  invoice: Invoice,
  businessProfile: BusinessProfile,
  settings?: InvoiceSettings
) => {
  const doc = generateInvoicePDF(invoice, businessProfile, settings);
  doc.save(`${invoice.invoiceNumber}.pdf`);
};
