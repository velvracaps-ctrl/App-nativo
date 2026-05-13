import { useState, useEffect } from 'react';

interface FeatureFlags {
  newDashboard: boolean;
  advancedStats: boolean;
  aiChatbot: boolean;
  darkModeOnly: boolean;
  betaFeatures: boolean;
}

const defaultFlags: FeatureFlags = {
  newDashboard: false,
  advancedStats: true,
  aiChatbot: false,
  darkModeOnly: false,
  betaFeatures: false,
};

export const useFeatureFlags = () => {
  const [flags, setFlags] = useState<FeatureFlags>(defaultFlags);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Em produção, isso viria de uma API ou Firebase Remote Config
    // Por enquanto, usamos localStorage para simular
    const savedFlags = localStorage.getItem('feature-flags');
    
    if (savedFlags) {
      try {
        setFlags({ ...defaultFlags, ...JSON.parse(savedFlags) });
      } catch (error) {
        console.error('Error parsing feature flags:', error);
      }
    }
    
    setLoading(false);
  }, []);

  const toggleFlag = (flag: keyof FeatureFlags) => {
    const newFlags = { ...flags, [flag]: !flags[flag] };
    setFlags(newFlags);
    localStorage.setItem('feature-flags', JSON.stringify(newFlags));
  };

  const isEnabled = (flag: keyof FeatureFlags): boolean => {
    return flags[flag];
  };

  return {
    flags,
    loading,
    toggleFlag,
    isEnabled,
  };
};
