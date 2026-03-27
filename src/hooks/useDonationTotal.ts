import { useState, useEffect } from 'react';

const INITIAL_RAISED = 542300;
const STORAGE_KEY = 'rescuepaw_donation_total';

export const useDonationTotal = () => {
  const [total, setTotal] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? Number(saved) : INITIAL_RAISED;
  });

  const addDonation = (amount: number) => {
    const newTotal = total + amount;
    setTotal(newTotal);
    localStorage.setItem(STORAGE_KEY, newTotal.toString());
    // Dispatch a custom event to notify other components in the same tab
    window.dispatchEvent(new Event('donation_updated'));
  };

  useEffect(() => {
    const handleUpdate = () => {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setTotal(Number(saved));
    };

    window.addEventListener('donation_updated', handleUpdate);
    window.addEventListener('storage', handleUpdate); // For other tabs
    
    return () => {
      window.removeEventListener('donation_updated', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, []);

  return { total, addDonation };
};
