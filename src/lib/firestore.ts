import { 
  collection, 
  doc, 
  getDocs, 
  getDoc,
  setDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where,
  onSnapshot,
  Unsubscribe 
} from 'firebase/firestore';
import { db } from './firebase';
import { Invoice, Client, RecurringInvoice, BusinessProfile, InvoiceSettings } from '@/types/invoice';

// Collection references
const getUserCollection = (userId: string, collectionName: string) => 
  collection(db, 'users', userId, collectionName);

// Invoices
export const subscribeToInvoices = (
  userId: string, 
  callback: (invoices: Invoice[]) => void
): Unsubscribe => {
  const invoicesRef = getUserCollection(userId, 'invoices');
  return onSnapshot(invoicesRef, (snapshot) => {
    const invoices = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as Invoice));
    callback(invoices);
  });
};

export const saveInvoice = async (userId: string, invoice: Invoice) => {
  const invoiceRef = doc(db, 'users', userId, 'invoices', invoice.id);
  await setDoc(invoiceRef, invoice);
};

export const updateInvoiceDoc = async (userId: string, id: string, updates: Partial<Invoice>) => {
  const invoiceRef = doc(db, 'users', userId, 'invoices', id);
  await updateDoc(invoiceRef, { ...updates, updatedAt: new Date().toISOString() });
};

export const deleteInvoiceDoc = async (userId: string, id: string) => {
  const invoiceRef = doc(db, 'users', userId, 'invoices', id);
  await deleteDoc(invoiceRef);
};

// Clients
export const subscribeToClients = (
  userId: string, 
  callback: (clients: Client[]) => void
): Unsubscribe => {
  const clientsRef = getUserCollection(userId, 'clients');
  return onSnapshot(clientsRef, (snapshot) => {
    const clients = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as Client));
    callback(clients);
  });
};

export const saveClient = async (userId: string, client: Client) => {
  const clientRef = doc(db, 'users', userId, 'clients', client.id);
  await setDoc(clientRef, client);
};

export const updateClientDoc = async (userId: string, id: string, updates: Partial<Client>) => {
  const clientRef = doc(db, 'users', userId, 'clients', id);
  await updateDoc(clientRef, updates);
};

export const deleteClientDoc = async (userId: string, id: string) => {
  const clientRef = doc(db, 'users', userId, 'clients', id);
  await deleteDoc(clientRef);
};

// Recurring Invoices
export const subscribeToRecurringInvoices = (
  userId: string, 
  callback: (recurring: RecurringInvoice[]) => void
): Unsubscribe => {
  const recurringRef = getUserCollection(userId, 'recurringInvoices');
  return onSnapshot(recurringRef, (snapshot) => {
    const recurring = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as RecurringInvoice));
    callback(recurring);
  });
};

export const saveRecurringInvoice = async (userId: string, recurring: RecurringInvoice) => {
  const recurringRef = doc(db, 'users', userId, 'recurringInvoices', recurring.id);
  await setDoc(recurringRef, recurring);
};

export const updateRecurringInvoiceDoc = async (userId: string, id: string, updates: Partial<RecurringInvoice>) => {
  const recurringRef = doc(db, 'users', userId, 'recurringInvoices', id);
  await updateDoc(recurringRef, updates);
};

export const deleteRecurringInvoiceDoc = async (userId: string, id: string) => {
  const recurringRef = doc(db, 'users', userId, 'recurringInvoices', id);
  await deleteDoc(recurringRef);
};

// User Settings
export const subscribeToUserSettings = (
  userId: string, 
  callback: (data: { businessProfile: BusinessProfile; settings: InvoiceSettings } | null) => void
): Unsubscribe => {
  const settingsRef = doc(db, 'users', userId, 'settings', 'main');
  return onSnapshot(settingsRef, (snapshot) => {
    if (snapshot.exists()) {
      callback(snapshot.data() as { businessProfile: BusinessProfile; settings: InvoiceSettings });
    } else {
      callback(null);
    }
  });
};

export const saveUserSettings = async (
  userId: string, 
  businessProfile: BusinessProfile, 
  settings: InvoiceSettings
) => {
  const settingsRef = doc(db, 'users', userId, 'settings', 'main');
  await setDoc(settingsRef, { businessProfile, settings });
};

export const updateBusinessProfileDoc = async (userId: string, profile: Partial<BusinessProfile>) => {
  const settingsRef = doc(db, 'users', userId, 'settings', 'main');
  const snapshot = await getDoc(settingsRef);
  if (snapshot.exists()) {
    const data = snapshot.data();
    await updateDoc(settingsRef, { businessProfile: { ...data.businessProfile, ...profile } });
  }
};

export const updateSettingsDoc = async (userId: string, settings: Partial<InvoiceSettings>) => {
  const settingsRef = doc(db, 'users', userId, 'settings', 'main');
  const snapshot = await getDoc(settingsRef);
  if (snapshot.exists()) {
    const data = snapshot.data();
    await updateDoc(settingsRef, { settings: { ...data.settings, ...settings } });
  }
};
