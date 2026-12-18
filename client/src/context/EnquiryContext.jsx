import { createContext, useContext, useEffect, useState } from 'react';

const STORAGE_KEY = 'cartistry_enquiry_items_v1';

const EnquiryContext = createContext(null);

export function EnquiryProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [toast, setToast] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota issues in private browsing
    }
  }, [items]);

  const showToast = (message) => {
    setToast({ id: Date.now(), message });
    setTimeout(() => {
      setToast((current) => (current && Date.now() - current.id >= 2600 ? null : current));
    }, 2800);
  };

  const addEnquiryItem = (item) => {
    const entry = {
      ...item,
      enquiryId: item.enquiryId || `enq_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      addedAt: new Date().toISOString(),
    };
    setItems((prev) => [entry, ...prev]);
    showToast(`Added "${item.title || 'Bespoke Saree'}" to Enquiry`);
    return entry;
  };

  const removeEnquiryItem = (enquiryId) => {
    setItems((prev) => prev.filter((item) => item.enquiryId !== enquiryId));
  };

  const clearEnquiryItems = () => {
    setItems([]);
  };

  return (
    <EnquiryContext.Provider
      value={{
        items,
        count: items.length,
        addEnquiryItem,
        removeEnquiryItem,
        clearEnquiryItems,
        toast,
        showToast,
      }}
    >
      {children}
    </EnquiryContext.Provider>
  );
}

export function useEnquiry() {
  const ctx = useContext(EnquiryContext);
  if (!ctx) {
    throw new Error('useEnquiry must be used within EnquiryProvider');
  }
  return ctx;
}
