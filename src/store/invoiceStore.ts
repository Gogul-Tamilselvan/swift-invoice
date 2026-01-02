import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Invoice, Client, BusinessProfile, InvoiceSettings, LineItem, RecurringInvoice } from '@/types/invoice';
import { addDays, addWeeks, addMonths, addYears } from 'date-fns';

interface InvoiceStore {
  invoices: Invoice[];
  clients: Client[];
  recurringInvoices: RecurringInvoice[];
  businessProfile: BusinessProfile;
  settings: InvoiceSettings;
  sidebarOpen: boolean;
  
  // Sidebar actions
  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;
  
  // Invoice actions
  addInvoice: (invoice: Invoice) => void;
  updateInvoice: (id: string, invoice: Partial<Invoice>) => void;
  deleteInvoice: (id: string) => void;
  duplicateInvoice: (id: string) => Invoice;
  markAsPaid: (id: string) => void;
  markAsUnpaid: (id: string) => void;
  
  // Recurring invoice actions
  addRecurringInvoice: (recurring: RecurringInvoice) => void;
  updateRecurringInvoice: (id: string, updates: Partial<RecurringInvoice>) => void;
  deleteRecurringInvoice: (id: string) => void;
  toggleRecurringActive: (id: string) => void;
  generateFromRecurring: (recurringId: string) => Invoice | null;
  checkAndGenerateRecurringInvoices: () => Invoice[];
  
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
  getRecurringById: (id: string) => RecurringInvoice | undefined;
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

const getNextDueDate = (frequency: RecurringInvoice['frequency'], currentDate: Date): Date => {
  switch (frequency) {
    case 'weekly':
      return addWeeks(currentDate, 1);
    case 'monthly':
      return addMonths(currentDate, 1);
    case 'quarterly':
      return addMonths(currentDate, 3);
    case 'yearly':
      return addYears(currentDate, 1);
    default:
      return addMonths(currentDate, 1);
  }
};

export const useInvoiceStore = create<InvoiceStore>()(
  persist(
    (set, get) => ({
      invoices: [],
      clients: [],
      recurringInvoices: [],
      businessProfile: defaultBusinessProfile,
      settings: defaultSettings,
      sidebarOpen: true,

      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),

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
          recurringId: undefined,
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

      // Recurring invoice actions
      addRecurringInvoice: (recurring) =>
        set((state) => ({
          recurringInvoices: [...state.recurringInvoices, recurring],
        })),

      updateRecurringInvoice: (id, updates) =>
        set((state) => ({
          recurringInvoices: state.recurringInvoices.map((rec) =>
            rec.id === id ? { ...rec, ...updates } : rec
          ),
        })),

      deleteRecurringInvoice: (id) =>
        set((state) => ({
          recurringInvoices: state.recurringInvoices.filter((rec) => rec.id !== id),
        })),

      toggleRecurringActive: (id) =>
        set((state) => ({
          recurringInvoices: state.recurringInvoices.map((rec) =>
            rec.id === id ? { ...rec, isActive: !rec.isActive } : rec
          ),
        })),

      generateFromRecurring: (recurringId) => {
        const recurring = get().recurringInvoices.find((r) => r.id === recurringId);
        if (!recurring) return null;

        const invoiceNumber = get().getNextInvoiceNumber();
        const issueDate = new Date().toISOString().split('T')[0];
        const dueDate = addDays(new Date(), 30).toISOString().split('T')[0];

        const newInvoice: Invoice = {
          id: crypto.randomUUID(),
          invoiceNumber,
          client: recurring.client,
          issueDate,
          dueDate,
          lineItems: recurring.lineItems.map((item) => ({ ...item, id: crypto.randomUUID() })),
          notes: recurring.notes,
          terms: recurring.terms,
          status: 'sent',
          currency: recurring.currency,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          recurringId: recurring.id,
        };

        get().addInvoice(newInvoice);

        // Update recurring invoice
        const nextDueDate = getNextDueDate(recurring.frequency, new Date(recurring.nextDueDate));
        get().updateRecurringInvoice(recurring.id, {
          lastGeneratedDate: new Date().toISOString(),
          nextDueDate: nextDueDate.toISOString().split('T')[0],
          generatedCount: recurring.generatedCount + 1,
        });

        return newInvoice;
      },

      checkAndGenerateRecurringInvoices: () => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const generatedInvoices: Invoice[] = [];

        get().recurringInvoices.forEach((recurring) => {
          if (!recurring.isActive) return;
          
          const nextDue = new Date(recurring.nextDueDate);
          nextDue.setHours(0, 0, 0, 0);

          if (recurring.endDate) {
            const endDate = new Date(recurring.endDate);
            if (today > endDate) return;
          }

          if (nextDue <= today) {
            const invoice = get().generateFromRecurring(recurring.id);
            if (invoice) generatedInvoices.push(invoice);
          }
        });

        return generatedInvoices;
      },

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
      getRecurringById: (id) => get().recurringInvoices.find((rec) => rec.id === id),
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
