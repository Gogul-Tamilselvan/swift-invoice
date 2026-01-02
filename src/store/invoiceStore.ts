import { create } from 'zustand';
import { Invoice, Client, BusinessProfile, InvoiceSettings, LineItem, RecurringInvoice } from '@/types/invoice';
import { addDays, addWeeks, addMonths, addYears } from 'date-fns';
import {
  saveInvoice,
  updateInvoiceDoc,
  deleteInvoiceDoc,
  saveClient,
  updateClientDoc,
  deleteClientDoc,
  saveRecurringInvoice,
  updateRecurringInvoiceDoc,
  deleteRecurringInvoiceDoc,
  saveUserSettings,
  updateBusinessProfileDoc,
  updateSettingsDoc,
} from '@/lib/firestore';

interface InvoiceStore {
  userId: string | null;
  invoices: Invoice[];
  clients: Client[];
  recurringInvoices: RecurringInvoice[];
  businessProfile: BusinessProfile;
  settings: InvoiceSettings;
  sidebarOpen: boolean;
  isInitialized: boolean;
  
  // Auth actions
  setUserId: (userId: string | null) => void;
  setIsInitialized: (initialized: boolean) => void;
  
  // Sync actions (for Firestore subscriptions)
  setInvoices: (invoices: Invoice[]) => void;
  setClients: (clients: Client[]) => void;
  setRecurringInvoices: (recurring: RecurringInvoice[]) => void;
  setUserSettings: (businessProfile: BusinessProfile, settings: InvoiceSettings) => void;
  
  // Sidebar actions
  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;
  
  // Invoice actions
  addInvoice: (invoice: Invoice) => Promise<void>;
  updateInvoice: (id: string, invoice: Partial<Invoice>) => Promise<void>;
  deleteInvoice: (id: string) => Promise<void>;
  duplicateInvoice: (id: string) => Promise<Invoice>;
  markAsPaid: (id: string) => Promise<void>;
  markAsUnpaid: (id: string) => Promise<void>;
  
  // Recurring invoice actions
  addRecurringInvoice: (recurring: RecurringInvoice) => Promise<void>;
  updateRecurringInvoice: (id: string, updates: Partial<RecurringInvoice>) => Promise<void>;
  deleteRecurringInvoice: (id: string) => Promise<void>;
  toggleRecurringActive: (id: string) => Promise<void>;
  generateFromRecurring: (recurringId: string) => Promise<Invoice | null>;
  checkAndGenerateRecurringInvoices: () => Promise<Invoice[]>;
  
  // Client actions
  addClient: (client: Client) => Promise<void>;
  updateClient: (id: string, client: Partial<Client>) => Promise<void>;
  deleteClient: (id: string) => Promise<void>;
  
  // Settings actions
  updateBusinessProfile: (profile: Partial<BusinessProfile>) => Promise<void>;
  updateSettings: (settings: Partial<InvoiceSettings>) => Promise<void>;
  
  // Utils
  getNextInvoiceNumber: () => string;
  getInvoiceById: (id: string) => Invoice | undefined;
  getClientById: (id: string) => Client | undefined;
  getRecurringById: (id: string) => RecurringInvoice | undefined;
  clearStore: () => void;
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

export const useInvoiceStore = create<InvoiceStore>()((set, get) => ({
  userId: null,
  invoices: [],
  clients: [],
  recurringInvoices: [],
  businessProfile: defaultBusinessProfile,
  settings: defaultSettings,
  sidebarOpen: true,
  isInitialized: false,

  setUserId: (userId) => set({ userId }),
  setIsInitialized: (isInitialized) => set({ isInitialized }),
  
  setInvoices: (invoices) => set({ invoices }),
  setClients: (clients) => set({ clients }),
  setRecurringInvoices: (recurringInvoices) => set({ recurringInvoices }),
  setUserSettings: (businessProfile, settings) => set({ businessProfile, settings }),

  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),

  addInvoice: async (invoice) => {
    const { userId } = get();
    if (!userId) return;
    
    await saveInvoice(userId, invoice);
    
    // Update next invoice number
    const { settings } = get();
    await updateSettingsDoc(userId, { nextInvoiceNumber: settings.nextInvoiceNumber + 1 });
    set((state) => ({
      settings: { ...state.settings, nextInvoiceNumber: state.settings.nextInvoiceNumber + 1 }
    }));
  },

  updateInvoice: async (id, updates) => {
    const { userId } = get();
    if (!userId) return;
    await updateInvoiceDoc(userId, id, updates);
  },

  deleteInvoice: async (id) => {
    const { userId } = get();
    if (!userId) return;
    await deleteInvoiceDoc(userId, id);
  },

  duplicateInvoice: async (id) => {
    const { userId } = get();
    if (!userId) throw new Error('Not authenticated');
    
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
    
    await get().addInvoice(newInvoice);
    return newInvoice;
  },

  markAsPaid: async (id) => {
    const { userId } = get();
    if (!userId) return;
    await updateInvoiceDoc(userId, id, { status: 'paid' });
  },

  markAsUnpaid: async (id) => {
    const { userId } = get();
    if (!userId) return;
    await updateInvoiceDoc(userId, id, { status: 'sent' });
  },

  // Recurring invoice actions
  addRecurringInvoice: async (recurring) => {
    const { userId } = get();
    if (!userId) return;
    await saveRecurringInvoice(userId, recurring);
  },

  updateRecurringInvoice: async (id, updates) => {
    const { userId } = get();
    if (!userId) return;
    await updateRecurringInvoiceDoc(userId, id, updates);
  },

  deleteRecurringInvoice: async (id) => {
    const { userId } = get();
    if (!userId) return;
    await deleteRecurringInvoiceDoc(userId, id);
  },

  toggleRecurringActive: async (id) => {
    const { userId, recurringInvoices } = get();
    if (!userId) return;
    const recurring = recurringInvoices.find(r => r.id === id);
    if (recurring) {
      await updateRecurringInvoiceDoc(userId, id, { isActive: !recurring.isActive });
    }
  },

  generateFromRecurring: async (recurringId) => {
    const { userId } = get();
    if (!userId) return null;
    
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

    await get().addInvoice(newInvoice);

    // Update recurring invoice
    const nextDueDate = getNextDueDate(recurring.frequency, new Date(recurring.nextDueDate));
    await get().updateRecurringInvoice(recurring.id, {
      lastGeneratedDate: new Date().toISOString(),
      nextDueDate: nextDueDate.toISOString().split('T')[0],
      generatedCount: recurring.generatedCount + 1,
    });

    return newInvoice;
  },

  checkAndGenerateRecurringInvoices: async () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const generatedInvoices: Invoice[] = [];

    for (const recurring of get().recurringInvoices) {
      if (!recurring.isActive) continue;
      
      const nextDue = new Date(recurring.nextDueDate);
      nextDue.setHours(0, 0, 0, 0);

      if (recurring.endDate) {
        const endDate = new Date(recurring.endDate);
        if (today > endDate) continue;
      }

      if (nextDue <= today) {
        const invoice = await get().generateFromRecurring(recurring.id);
        if (invoice) generatedInvoices.push(invoice);
      }
    }

    return generatedInvoices;
  },

  addClient: async (client) => {
    const { userId } = get();
    if (!userId) return;
    await saveClient(userId, client);
  },

  updateClient: async (id, updates) => {
    const { userId } = get();
    if (!userId) return;
    await updateClientDoc(userId, id, updates);
  },

  deleteClient: async (id) => {
    const { userId } = get();
    if (!userId) return;
    await deleteClientDoc(userId, id);
  },

  updateBusinessProfile: async (profile) => {
    const { userId, businessProfile } = get();
    if (!userId) return;
    const updated = { ...businessProfile, ...profile };
    set({ businessProfile: updated });
    await updateBusinessProfileDoc(userId, profile);
  },

  updateSettings: async (updates) => {
    const { userId, settings } = get();
    if (!userId) return;
    const updated = { ...settings, ...updates };
    set({ settings: updated });
    await updateSettingsDoc(userId, updates);
  },

  getNextInvoiceNumber: () => {
    const { settings } = get();
    return `${settings.invoicePrefix}${settings.nextInvoiceNumber}`;
  },

  getInvoiceById: (id) => get().invoices.find((inv) => inv.id === id),
  getClientById: (id) => get().clients.find((client) => client.id === id),
  getRecurringById: (id) => get().recurringInvoices.find((rec) => rec.id === id),
  
  clearStore: () => set({
    userId: null,
    invoices: [],
    clients: [],
    recurringInvoices: [],
    businessProfile: defaultBusinessProfile,
    settings: defaultSettings,
    isInitialized: false,
  }),
}));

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
