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
      0: { cellWidth: 60, halign: 'left' },
      1: { cellWidth: 20, halign: 'right' },
      2: { cellWidth: 35, halign: 'right' },
      3: { cellWidth: 20, halign: 'right' },
      4: { cellWidth: 35, halign: 'right' },
    },
    margin: { left: 20, right: 20 },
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
      0: { cellWidth: 60, halign: 'left' },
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
      0: { cellWidth: 60, halign: 'left' },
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

// Template: Professional
const generateProfessionalTemplate = (
  doc: jsPDF,
  invoice: Invoice,
  businessProfile: BusinessProfile,
  totals: ReturnType<typeof calculateInvoiceTotals>,
  primaryColor: [number, number, number]
) => {
  const textColor: [number, number, number] = [30, 30, 30];
  const mutedColor: [number, number, number] = [100, 100, 100];

  // Left sidebar accent
  doc.setFillColor(...primaryColor);
  doc.rect(0, 0, 8, 297, 'F');

  // Header
  doc.setFontSize(20);
  doc.setTextColor(...textColor);
  doc.setFont('helvetica', 'bold');
  doc.text(businessProfile.name.toUpperCase(), 20, 25);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...mutedColor);
  let yPos = 32;
  doc.text(businessProfile.email, 20, yPos);
  if (businessProfile.phone) {
    yPos += 4;
    doc.text(businessProfile.phone, 20, yPos);
  }
  yPos += 4;
  doc.text(businessProfile.address, 20, yPos);

  // Invoice label with background
  doc.setFillColor(245, 245, 245);
  doc.roundedRect(130, 15, 65, 30, 3, 3, 'F');
  
  doc.setFontSize(14);
  doc.setTextColor(...primaryColor);
  doc.setFont('helvetica', 'bold');
  doc.text('INVOICE', 162.5, 26, { align: 'center' });
  
  doc.setFontSize(10);
  doc.setTextColor(...textColor);
  doc.setFont('helvetica', 'normal');
  doc.text(invoice.invoiceNumber, 162.5, 34, { align: 'center' });
  
  doc.setFontSize(8);
  doc.setTextColor(...mutedColor);
  doc.text(format(new Date(invoice.issueDate), 'MMM dd, yyyy'), 162.5, 40, { align: 'center' });

  // Horizontal line
  doc.setDrawColor(230, 230, 230);
  doc.line(20, 55, 190, 55);

  // Bill To & Due Date
  doc.setFontSize(8);
  doc.setTextColor(...mutedColor);
  doc.text('BILL TO', 20, 65);
  doc.text('DUE DATE', 140, 65);

  doc.setFontSize(11);
  doc.setTextColor(...textColor);
  doc.setFont('helvetica', 'bold');
  doc.text(invoice.client.name, 20, 72);
  doc.setFont('helvetica', 'normal');
  doc.text(format(new Date(invoice.dueDate), 'MMMM dd, yyyy'), 140, 72);

  doc.setFontSize(9);
  doc.setTextColor(...mutedColor);
  doc.text(invoice.client.email, 20, 78);
  doc.text(invoice.client.address, 20, 83);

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
    startY: 95,
    head: [['Description', 'Qty', 'Rate', 'Tax', 'Amount']],
    body: tableData,
    theme: 'striped',
    styles: { font: 'helvetica', fontSize: 9, cellPadding: 4 },
    headStyles: {
      fillColor: primaryColor,
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 9,
      halign: 'center',
    },
    bodyStyles: { textColor: [30, 30, 30], fontSize: 9 },
    alternateRowStyles: { fillColor: [250, 250, 250] },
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

// Template: Corporate
const generateCorporateTemplate = (
  doc: jsPDF,
  invoice: Invoice,
  businessProfile: BusinessProfile,
  totals: ReturnType<typeof calculateInvoiceTotals>,
  primaryColor: [number, number, number]
) => {
  const textColor: [number, number, number] = [20, 20, 20];
  const mutedColor: [number, number, number] = [80, 80, 80];
  const accentColor: [number, number, number] = [40, 40, 40];

  // Top bar
  doc.setFillColor(...accentColor);
  doc.rect(0, 0, 210, 35, 'F');

  // Company name in header
  doc.setFontSize(22);
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.text(businessProfile.name, 20, 22);

  // Invoice badge
  doc.setFillColor(...primaryColor);
  doc.roundedRect(150, 10, 45, 15, 2, 2, 'F');
  doc.setFontSize(10);
  doc.setTextColor(255, 255, 255);
  doc.text('INVOICE', 172.5, 20, { align: 'center' });

  // Business details
  doc.setFontSize(9);
  doc.setTextColor(...mutedColor);
  doc.setFont('helvetica', 'normal');
  let yPos = 45;
  doc.text(businessProfile.email, 20, yPos);
  if (businessProfile.phone) doc.text(` | ${businessProfile.phone}`, 20 + doc.getTextWidth(businessProfile.email), yPos);
  yPos += 5;
  doc.text(businessProfile.address, 20, yPos);

  // Invoice details box
  doc.setFillColor(248, 248, 248);
  doc.rect(130, 40, 65, 30, 'F');
  
  doc.setFontSize(9);
  doc.setTextColor(...mutedColor);
  doc.text('Invoice No:', 135, 50);
  doc.text('Date:', 135, 57);
  doc.text('Due:', 135, 64);
  
  doc.setTextColor(...textColor);
  doc.setFont('helvetica', 'bold');
  doc.text(invoice.invoiceNumber, 190, 50, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.text(format(new Date(invoice.issueDate), 'MMM dd, yyyy'), 190, 57, { align: 'right' });
  doc.setTextColor(...primaryColor);
  doc.text(format(new Date(invoice.dueDate), 'MMM dd, yyyy'), 190, 64, { align: 'right' });

  // Bill To
  doc.setFontSize(8);
  doc.setTextColor(...accentColor);
  doc.setFont('helvetica', 'bold');
  doc.text('BILL TO', 20, 62);
  
  doc.setFontSize(11);
  doc.setTextColor(...textColor);
  doc.text(invoice.client.name, 20, 69);
  
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...mutedColor);
  doc.text(invoice.client.email, 20, 75);
  doc.text(invoice.client.address, 20, 80);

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
      fillColor: accentColor,
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 9,
      halign: 'center',
    },
    bodyStyles: { textColor: [20, 20, 20], fontSize: 9 },
    columnStyles: {
      0: { cellWidth: 70, halign: 'left' },
      1: { cellWidth: 20, halign: 'center' },
      2: { cellWidth: 35, halign: 'right' },
      3: { cellWidth: 20, halign: 'center' },
      4: { cellWidth: 35, halign: 'right' },
    },
    margin: { left: 20, right: 20 },
    didDrawCell: (data) => {
      if (data.section === 'body') {
        doc.setDrawColor(230, 230, 230);
        doc.line(data.cell.x, data.cell.y + data.cell.height, data.cell.x + data.cell.width, data.cell.y + data.cell.height);
      }
    },
  });

  return { textColor, mutedColor };
};

// Template: Creative
const generateCreativeTemplate = (
  doc: jsPDF,
  invoice: Invoice,
  businessProfile: BusinessProfile,
  totals: ReturnType<typeof calculateInvoiceTotals>,
  primaryColor: [number, number, number]
) => {
  const textColor: [number, number, number] = [40, 40, 40];
  const mutedColor: [number, number, number] = [120, 120, 120];

  // Decorative circles
  doc.setFillColor(...primaryColor);
  doc.circle(180, 20, 25, 'F');
  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.circle(195, 40, 15, 'F');

  // Company name
  doc.setFontSize(28);
  doc.setTextColor(...primaryColor);
  doc.setFont('helvetica', 'bold');
  doc.text(businessProfile.name, 20, 30);

  doc.setFontSize(9);
  doc.setTextColor(...mutedColor);
  doc.setFont('helvetica', 'normal');
  doc.text(businessProfile.email, 20, 38);
  doc.text(businessProfile.address, 20, 43);

  // Invoice title
  doc.setFontSize(12);
  doc.setTextColor(...textColor);
  doc.setFont('helvetica', 'bold');
  doc.text('INVOICE', 20, 60);
  
  doc.setFontSize(16);
  doc.setTextColor(...primaryColor);
  doc.text(invoice.invoiceNumber, 20, 68);

  // Dates with icons (simplified)
  doc.setFontSize(9);
  doc.setTextColor(...mutedColor);
  doc.text('Issued', 130, 55);
  doc.text('Due', 165, 55);
  
  doc.setFontSize(10);
  doc.setTextColor(...textColor);
  doc.setFont('helvetica', 'normal');
  doc.text(format(new Date(invoice.issueDate), 'MMM dd'), 130, 62);
  doc.text(format(new Date(invoice.dueDate), 'MMM dd'), 165, 62);

  // Wavy line separator
  doc.setDrawColor(...primaryColor);
  doc.setLineWidth(2);
  doc.line(20, 78, 190, 78);

  // Bill To with colored background
  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.roundedRect(20, 85, 80, 25, 3, 3, 'F');
  
  doc.setFontSize(8);
  doc.setTextColor(255, 255, 255);
  doc.text('BILL TO', 25, 92);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text(invoice.client.name, 25, 100);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text(invoice.client.email, 25, 106);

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
    startY: 120,
    head: [['Description', 'Qty', 'Rate', 'Tax', 'Amount']],
    body: tableData,
    theme: 'plain',
    styles: { font: 'helvetica', fontSize: 9, cellPadding: 5 },
    headStyles: {
      fillColor: [255, 255, 255],
      textColor: primaryColor,
      fontStyle: 'bold',
      fontSize: 9,
      halign: 'center',
    },
    bodyStyles: { textColor: [40, 40, 40], fontSize: 9 },
    columnStyles: {
      0: { cellWidth: 70, halign: 'left' },
      1: { cellWidth: 20, halign: 'center' },
      2: { cellWidth: 35, halign: 'right' },
      3: { cellWidth: 20, halign: 'center' },
      4: { cellWidth: 35, halign: 'right' },
    },
    margin: { left: 20, right: 20 },
    didDrawCell: (data) => {
      if (data.section === 'head') {
        doc.setDrawColor(...primaryColor);
        doc.setLineWidth(1);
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
    case 'professional':
      colors = generateProfessionalTemplate(doc, invoice, businessProfile, totals, primaryColor);
      break;
    case 'corporate':
      colors = generateCorporateTemplate(doc, invoice, businessProfile, totals, primaryColor);
      break;
    case 'creative':
      colors = generateCreativeTemplate(doc, invoice, businessProfile, totals, primaryColor);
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

  // Footer - Invoice by business name
  const pageHeight = doc.internal.pageSize.height;
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...mutedColor);
  const footerText = `Invoice by ${businessProfile.name || 'Your Business'}`;
  const footerWidth = doc.getTextWidth(footerText);
  const footerX = (doc.internal.pageSize.width - footerWidth) / 2;
  doc.text(footerText, footerX, pageHeight - 15);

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
