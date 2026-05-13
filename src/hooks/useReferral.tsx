import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { toast } from 'sonner';

interface ReferralCode {
  id: string;
  user_id: string;
  code: string;
  uses: number;
  created_at: string;
  updated_at: string;
}

export const useReferral = () => {
  const { user } = useAuth();
  const [referralCode, setReferralCode] = useState<string>('');
  const [referralCount, setReferralCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    const fetchReferralData = async () => {
      try {
        // Buscar ou criar código de referência usando query manual
        const { data: existingCode, error: fetchError } = await supabase
          .from('referral_codes')
          .select('*')
          .eq('user_id', user.id)
          .maybeSingle();

        if (fetchError) {
          console.error('Error fetching referral code:', fetchError);
          setLoading(false);
          return;
        }

        if (existingCode) {
          const code = existingCode as ReferralCode;
          setReferralCode(code.code);
          setReferralCount(code.uses || 0);
        } else {
          // Criar novo código
          const code = generateReferralCode();
          const { data: newCode, error: createError } = await supabase
            .from('referral_codes')
            .insert({
              user_id: user.id,
              code,
              uses: 0,
            })
            .select()
            .single();

          if (createError) {
            console.error('Error creating referral code:', createError);
          } else if (newCode) {
            const createdCode = newCode as ReferralCode;
            setReferralCode(createdCode.code);
            setReferralCount(0);
          }
        }
      } catch (error) {
        console.error('Error fetching referral data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchReferralData();
  }, [user]);

  const generateReferralCode = (): string => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 8; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  };

  const copyReferralCode = async () => {
    try {
      await navigator.clipboard.writeText(referralCode);
      toast.success('Código copiado!');
    } catch (error) {
      toast.error('Erro ao copiar código');
    }
  };

  const shareReferralLink = () => {
    const url = `${window.location.origin}/auth?ref=${referralCode}`;
    
    if (navigator.share) {
      navigator.share({
        title: 'Junte-se ao TipsterMax',
        text: 'Use meu código de indicação e ganhe bônus!',
        url,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(url);
      toast.success('Link copiado!');
    }
  };

  return {
    referralCode,
    referralCount,
    loading,
    copyReferralCode,
    shareReferralLink,
  };
};
