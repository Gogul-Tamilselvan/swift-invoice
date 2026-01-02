import { useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useInvoiceStore } from '@/store/invoiceStore';
import {
  subscribeToInvoices,
  subscribeToClients,
  subscribeToRecurringInvoices,
  subscribeToUserSettings,
  saveUserSettings,
} from '@/lib/firestore';

export const useFirestoreSync = () => {
  const { user } = useAuth();
  const { 
    setUserId, 
    setInvoices, 
    setClients, 
    setRecurringInvoices,
    setUserSettings,
    setIsInitialized,
    businessProfile,
    settings,
    clearStore,
  } = useInvoiceStore();

  useEffect(() => {
    if (!user) {
      clearStore();
      return;
    }

    setUserId(user.uid);

    // Subscribe to all collections
    const unsubInvoices = subscribeToInvoices(user.uid, setInvoices);
    const unsubClients = subscribeToClients(user.uid, setClients);
    const unsubRecurring = subscribeToRecurringInvoices(user.uid, setRecurringInvoices);
    const unsubSettings = subscribeToUserSettings(user.uid, async (data) => {
      if (data) {
        setUserSettings(data.businessProfile, data.settings);
      } else {
        // Initialize settings for new user
        await saveUserSettings(user.uid, businessProfile, settings);
      }
      setIsInitialized(true);
    });

    return () => {
      unsubInvoices();
      unsubClients();
      unsubRecurring();
      unsubSettings();
    };
  }, [user]);
};
