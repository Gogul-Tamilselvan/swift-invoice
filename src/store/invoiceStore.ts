import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Invoice, Client, BusinessProfile, InvoiceSettings, LineItem } from '@/types/invoice';

interface InvoiceStore {
  invoices: Invoice[];
  clients: Client[];
  businessProfile: BusinessProfile;
  settings: InvoiceSettings;
  
  // Invoice actions
  addInvoice: (invoice: Invoice) => void;
  updateInvoice: (id: string, invoice: Partial<Invoice>) => void;
  deleteInvoice: (id: string) => void;
  duplicateInvoice: (id: string) => Invoice;
  markAsPaid: (id: string) => void;
  markAsUnpaid: (id: string) => void;
  
  // Client actions
  addClient: (client: Client) => void;
  updateClient: (id: string, client: Partial<Client>) => void;
  deleteClient: (id: string) => void;
  
  // Settings actions
  updateBusinessProfile: (profile: Partial<BusinessProfile>) => void;
  updateSettings: (settings: Partial<InvoiceSettings>) => void;
  
  // Utils
  getNextInvoiceNumber: () => string;
  getInvoiceById: (id: string) => Invoice | undefined;
  getClientById: (id: string) => Client | undefined;
}

const defaultBusinessProfile: BusinessProfile = {
  name: 'Your Business Name',
  email: 'hello@yourbusiness.com',
  address: '123 Business Street',
  city: 'New York',
  country: 'USA',
};

const defaultSettings: InvoiceSettings = {
  template: 'modern',
  brandColor: '#22c55e',
  font: 'inter',
  showTax: true,
  defaultCurrency: 'USD',
  invoicePrefix: 'INV-',
  nextInvoiceNumber: 1001,
};

export const useInvoiceStore = create<InvoiceStore>()(
  persist(
    (set, get) => ({
      invoices: [],
      clients: [],
      businessProfile: defaultBusinessProfile,
      settings: defaultSettings,

      addInvoice: (invoice) =>
        set((state) => ({
          invoices: [...state.invoices, invoice],
          settings: {
            ...state.settings,
            nextInvoiceNumber: state.settings.nextInvoiceNumber + 1,
          },
        })),

      updateInvoice: (id, updates) =>
        set((state) => ({
          invoices: state.invoices.map((inv) =>
            inv.id === id ? { ...inv, ...updates, updatedAt: new Date().toISOString() } : inv
          ),
        })),

      deleteInvoice: (id) =>
        set((state) => ({
          invoices: state.invoices.filter((inv) => inv.id !== id),
        })),

      duplicateInvoice: (id) => {
        const invoice = get().invoices.find((inv) => inv.id === id);
        if (!invoice) throw new Error('Invoice not found');
        
        const newInvoice: Invoice = {
          ...invoice,
          id: crypto.randomUUID(),
          invoiceNumber: get().getNextInvoiceNumber(),
          status: 'draft',
          issueDate: new Date().toISOString().split('T')[0],
          dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          lineItems: invoice.lineItems.map((item) => ({ ...item, id: crypto.randomUUID() })),
        };
        
        get().addInvoice(newInvoice);
        return newInvoice;
      },

      markAsPaid: (id) =>
        set((state) => ({
          invoices: state.invoices.map((inv) =>
            inv.id === id ? { ...inv, status: 'paid', updatedAt: new Date().toISOString() } : inv
          ),
        })),

      markAsUnpaid: (id) =>
        set((state) => ({
          invoices: state.invoices.map((inv) =>
            inv.id === id ? { ...inv, status: 'sent', updatedAt: new Date().toISOString() } : inv
          ),
        })),

      addClient: (client) =>
        set((state) => ({
          clients: [...state.clients, client],
        })),

      updateClient: (id, updates) =>
        set((state) => ({
          clients: state.clients.map((client) =>
            client.id === id ? { ...client, ...updates } : client
          ),
        })),

      deleteClient: (id) =>
        set((state) => ({
          clients: state.clients.filter((client) => client.id !== id),
        })),

      updateBusinessProfile: (profile) =>
        set((state) => ({
          businessProfile: { ...state.businessProfile, ...profile },
        })),

      updateSettings: (updates) =>
        set((state) => ({
          settings: { ...state.settings, ...updates },
        })),

      getNextInvoiceNumber: () => {
        const { settings } = get();
        return `${settings.invoicePrefix}${settings.nextInvoiceNumber}`;
      },

      getInvoiceById: (id) => get().invoices.find((inv) => inv.id === id),
      getClientById: (id) => get().clients.find((client) => client.id === id),
    }),
    {
      name: 'invoice-storage',
    }
  )
);

// Helper functions
export const calculateLineItemTotal = (item: LineItem): number => {
  const subtotal = item.quantity * item.rate;
  const discountAmount = subtotal * (item.discount / 100);
  const afterDiscount = subtotal - discountAmount;
  const taxAmount = afterDiscount * (item.taxPercent / 100);
  return afterDiscount + taxAmount;
};

export const calculateInvoiceTotals = (lineItems: LineItem[]) => {
  let subtotal = 0;
  let totalDiscount = 0;
  let totalTax = 0;

  lineItems.forEach((item) => {
    const itemSubtotal = item.quantity * item.rate;
    const discountAmount = itemSubtotal * (item.discount / 100);
    const afterDiscount = itemSubtotal - discountAmount;
    const taxAmount = afterDiscount * (item.taxPercent / 100);

    subtotal += itemSubtotal;
    totalDiscount += discountAmount;
    totalTax += taxAmount;
  });

  const grandTotal = subtotal - totalDiscount + totalTax;

  return { subtotal, totalDiscount, totalTax, grandTotal };
};
