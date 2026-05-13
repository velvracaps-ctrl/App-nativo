import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { MASCOTS, Mascot } from '@/hooks/useMascotSelector';
import { supabase } from '@/integrations/supabase/client';

interface MascotContextType {
  selectedMascot: Mascot;
  selectMascot: (id: string) => void;
  isGalleryOpen: boolean;
  setIsGalleryOpen: (open: boolean) => void;
  mascots: Mascot[];
}

const MascotContext = createContext<MascotContextType | undefined>(undefined);

const STORAGE_KEY = 'tipstermax-selected-mascot';

export const MascotProvider = ({ children }: { children: ReactNode }) => {
  const [selectedMascotId, setSelectedMascotId] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem(STORAGE_KEY) || 'robot';
    }
    return 'robot';
  });
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);

  // Listen for auth changes to load mascot from DB
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserId(session?.user?.id ?? null);
    });
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUserId(session?.user?.id ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);

  // Load mascot from DB when user logs in
  useEffect(() => {
    if (!userId) return;
    supabase
      .from('profiles')
      .select('selected_mascot')
      .eq('id', userId)
      .single()
      .then(({ data }) => {
        if (data?.selected_mascot && data.selected_mascot !== selectedMascotId) {
          setSelectedMascotId(data.selected_mascot);
          localStorage.setItem(STORAGE_KEY, data.selected_mascot);
        }
      });
  }, [userId]);

  // Save to localStorage always
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, selectedMascotId);
  }, [selectedMascotId]);

  const selectedMascot = MASCOTS.find(m => m.id === selectedMascotId) || MASCOTS[0];

  const selectMascot = useCallback((id: string) => {
    setSelectedMascotId(id);
    localStorage.setItem(STORAGE_KEY, id);
    // Save to DB if logged in
    if (userId) {
      supabase
        .from('profiles')
        .update({ selected_mascot: id } as any)
        .eq('id', userId)
        .then(() => {});
    }
  }, [userId]);

  return (
    <MascotContext.Provider value={{
      selectedMascot,
      selectMascot,
      isGalleryOpen,
      setIsGalleryOpen,
      mascots: MASCOTS,
    }}>
      {children}
    </MascotContext.Provider>
  );
};

export const useMascotContext = () => {
  const context = useContext(MascotContext);
  if (!context) {
    throw new Error('useMascotContext must be used within a MascotProvider');
  }
  return context;
};
