export interface Client {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  country?: string;
  taxId?: string;
}

export interface LineItem {
  id: string;
  description: string;
  quantity: number;
  rate: number;
  taxPercent: number;
  discount: number;
}

export interface BusinessProfile {
  name: string;
  email: string;
  phone?: string;
  address: string;
  city?: string;
  country?: string;
  taxId?: string;
  logo?: string;
  signature?: string;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  client: Client;
  issueDate: string;
  dueDate: string;
  lineItems: LineItem[];
  notes?: string;
  terms?: string;
  status: 'draft' | 'sent' | 'paid' | 'overdue';
  currency: string;
  createdAt: string;
  updatedAt: string;
  recurringId?: string; // Links to recurring invoice template
}

export interface RecurringInvoice {
  id: string;
  name: string;
  client: Client;
  lineItems: LineItem[];
  notes?: string;
  terms?: string;
  currency: string;
  frequency: 'weekly' | 'monthly' | 'quarterly' | 'yearly';
  startDate: string;
  endDate?: string;
  nextDueDate: string;
  dayOfMonth?: number; // For monthly recurring
  isActive: boolean;
  createdAt: string;
  invoicePrefix: string;
  lastGeneratedDate?: string;
  generatedCount: number;
}

export interface InvoiceSettings {
  template: 'modern' | 'classic' | 'minimal' | 'professional' | 'corporate' | 'creative';
  brandColor: string;
  font: 'inter' | 'roboto' | 'poppins';
  showTax: boolean;
  defaultCurrency: string;
  invoicePrefix: string;
  nextInvoiceNumber: number;
}

export type InvoiceStatus = Invoice['status'];
export type RecurringFrequency = RecurringInvoice['frequency'];
