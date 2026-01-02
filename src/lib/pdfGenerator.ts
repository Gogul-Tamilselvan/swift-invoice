import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Invoice, BusinessProfile } from '@/types/invoice';
import { calculateInvoiceTotals } from '@/store/invoiceStore';
import { format } from 'date-fns';

export const generateInvoicePDF = (invoice: Invoice, businessProfile: BusinessProfile): jsPDF => {
  const doc = new jsPDF();
  const totals = calculateInvoiceTotals(invoice.lineItems);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: invoice.currency,
    }).format(amount);
  };

  // Colors
  const primaryColor: [number, number, number] = [34, 197, 94]; // Green
  const textColor: [number, number, number] = [30, 30, 30];
  const mutedColor: [number, number, number] = [120, 120, 120];

  // Header - Business Info
  doc.setFontSize(24);
  doc.setTextColor(...primaryColor);
  doc.text(businessProfile.name, 20, 25);

  doc.setFontSize(10);
  doc.setTextColor(...mutedColor);
  doc.text(businessProfile.email, 20, 32);
  if (businessProfile.phone) {
    doc.text(businessProfile.phone, 20, 37);
  }
  doc.text(businessProfile.address, 20, businessProfile.phone ? 42 : 37);
  if (businessProfile.city) {
    doc.text(`${businessProfile.city}, ${businessProfile.country}`, 20, businessProfile.phone ? 47 : 42);
  }
  if (businessProfile.taxId) {
    doc.text(`Tax ID: ${businessProfile.taxId}`, 20, businessProfile.phone ? 52 : 47);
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
  doc.text(invoice.client.email, 20, 85);
  if (invoice.client.phone) {
    doc.text(invoice.client.phone, 20, 90);
  }
  doc.text(invoice.client.address, 20, invoice.client.phone ? 95 : 90);

  // Dates
  doc.setFontSize(9);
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
      formatCurrency(item.rate),
      `${item.taxPercent}%`,
      formatCurrency(total),
    ];
  });

  autoTable(doc, {
    startY: 110,
    head: [['Description', 'Qty', 'Rate', 'Tax', 'Amount']],
    body: tableData,
    theme: 'plain',
    headStyles: {
      fillColor: [245, 245, 245],
      textColor: [100, 100, 100],
      fontStyle: 'bold',
      fontSize: 9,
    },
    bodyStyles: {
      textColor: [30, 30, 30],
      fontSize: 10,
    },
    columnStyles: {
      0: { cellWidth: 70 },
      1: { cellWidth: 20, halign: 'right' },
      2: { cellWidth: 35, halign: 'right' },
      3: { cellWidth: 25, halign: 'right' },
      4: { cellWidth: 35, halign: 'right' },
    },
    margin: { left: 20, right: 20 },
  });

  // Totals
  const finalY = (doc as any).lastAutoTable.finalY + 10;

  doc.setFontSize(10);
  doc.setTextColor(...mutedColor);
  doc.text('Subtotal', 140, finalY);
  doc.setTextColor(...textColor);
  doc.text(formatCurrency(totals.subtotal), 190, finalY, { align: 'right' });

  if (totals.totalDiscount > 0) {
    doc.setTextColor(...mutedColor);
    doc.text('Discount', 140, finalY + 6);
    doc.setTextColor(220, 38, 38);
    doc.text(`-${formatCurrency(totals.totalDiscount)}`, 190, finalY + 6, { align: 'right' });
  }

  const taxY = totals.totalDiscount > 0 ? finalY + 12 : finalY + 6;
  doc.setTextColor(...mutedColor);
  doc.text('Tax', 140, taxY);
  doc.setTextColor(...textColor);
  doc.text(formatCurrency(totals.totalTax), 190, taxY, { align: 'right' });

  // Total Line
  doc.setDrawColor(230, 230, 230);
  doc.line(140, taxY + 4, 190, taxY + 4);

  doc.setFontSize(14);
  doc.setFont(undefined, 'bold');
  doc.text('Total', 140, taxY + 12);
  doc.setTextColor(...primaryColor);
  doc.text(formatCurrency(totals.grandTotal), 190, taxY + 12, { align: 'right' });

  // Notes & Terms
  const notesY = taxY + 30;
  if (invoice.notes) {
    doc.setFontSize(9);
    doc.setFont(undefined, 'normal');
    doc.setTextColor(...mutedColor);
    doc.text('Notes', 20, notesY);
    doc.setFontSize(10);
    doc.setTextColor(...textColor);
    const splitNotes = doc.splitTextToSize(invoice.notes, 80);
    doc.text(splitNotes, 20, notesY + 5);
  }

  if (invoice.terms) {
    doc.setFontSize(9);
    doc.setTextColor(...mutedColor);
    doc.text('Terms & Conditions', 20, notesY + (invoice.notes ? 25 : 0));
    doc.setFontSize(10);
    doc.setTextColor(...textColor);
    const splitTerms = doc.splitTextToSize(invoice.terms, 170);
    doc.text(splitTerms, 20, notesY + (invoice.notes ? 30 : 5));
  }

  return doc;
};

export const downloadInvoicePDF = (invoice: Invoice, businessProfile: BusinessProfile) => {
  const doc = generateInvoicePDF(invoice, businessProfile);
  doc.save(`${invoice.invoiceNumber}.pdf`);
};
