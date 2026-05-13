import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

export const ONBOARDING_STEPS = {
  WELCOME: 'welcome',
  EXPLORE_MATCHES: 'explore_matches',
  VIEW_PREDICTIONS: 'view_predictions',
  VIRTUAL_BET: 'virtual_bet',
  FAVORITES: 'favorites',
  COMPLETE: 'complete',
} as const;

export const useOnboarding = () => {
  const { user } = useAuth();
  const [completedSteps, setCompletedSteps] = useState<string[]>([]);
  const [tutorialCompleted, setTutorialCompleted] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchOnboarding = async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('user_onboarding')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error && error.code !== 'PGRST116') throw error;

      if (!data) {
        // Criar registro de onboarding
        const { data: newData, error: createError } = await supabase
          .from('user_onboarding')
          .insert({ user_id: user.id })
          .select()
          .single();

        if (!createError && newData) {
          setCompletedSteps(newData.completed_steps || []);
          setTutorialCompleted(newData.tutorial_completed);
        }
      } else {
        setCompletedSteps(data.completed_steps || []);
        setTutorialCompleted(data.tutorial_completed);
      }
    } catch (error) {
      console.error('Error fetching onboarding:', error);
    } finally {
      setLoading(false);
    }
  };

  const completeStep = async (step: string) => {
    if (!user || completedSteps.includes(step)) return;

    const newCompletedSteps = [...completedSteps, step];

    try {
      const { error } = await supabase
        .from('user_onboarding')
        .update({ completed_steps: newCompletedSteps })
        .eq('user_id', user.id);

      if (error) throw error;
      setCompletedSteps(newCompletedSteps);
    } catch (error) {
      console.error('Error completing step:', error);
    }
  };

  const completeTutorial = async () => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('user_onboarding')
        .update({ tutorial_completed: true })
        .eq('user_id', user.id);

      if (error) throw error;
      setTutorialCompleted(true);
    } catch (error) {
      console.error('Error completing tutorial:', error);
    }
  };

  const resetTutorial = async () => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('user_onboarding')
        .update({ 
          completed_steps: [],
          tutorial_completed: false 
        })
        .eq('user_id', user.id);

      if (error) throw error;
      setCompletedSteps([]);
      setTutorialCompleted(false);
    } catch (error) {
      console.error('Error resetting tutorial:', error);
    }
  };

  useEffect(() => {
    fetchOnboarding();
  }, [user]);

  return {
    completedSteps,
    tutorialCompleted,
    loading,
    completeStep,
    completeTutorial,
    resetTutorial,
    isStepCompleted: (step: string) => completedSteps.includes(step),
  };
};
