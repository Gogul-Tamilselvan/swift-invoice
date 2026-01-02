export interface Client {
  id: string;
  name: string;
  email: string;
  phone?: string;
  address: string;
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
}

export interface InvoiceSettings {
  template: 'modern' | 'classic' | 'minimal';
  brandColor: string;
  font: 'inter' | 'roboto' | 'poppins';
  showTax: boolean;
  defaultCurrency: string;
  invoicePrefix: string;
  nextInvoiceNumber: number;
}

export type InvoiceStatus = Invoice['status'];
