import { useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface WaitlistEntry {
  id: string;
  email: string;
  full_name: string;
  phone: string | null;
  reason: string | null;
  referral_source: string | null;
  status: 'pending' | 'approved' | 'rejected' | 'registered';
  position: number;
  created_at: string;
  updated_at: string;
  approved_at: string | null;
  approved_by: string | null;
  invitation_sent_at: string | null;
  notes: string | null;
}

export interface WaitlistStats {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  registered: number;
  conversionRate: number;
}

export interface WaitlistFilters {
  status?: string;
  search?: string;
}

export const useWaitlist = () => {
  const [loading, setLoading] = useState(false);
  const [entries, setEntries] = useState<WaitlistEntry[]>([]);
  const [stats, setStats] = useState<WaitlistStats>({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
    registered: 0,
    conversionRate: 0,
  });

  const fetchEntries = useCallback(async (filters?: WaitlistFilters) => {
    setLoading(true);
    try {
      let query = supabase
        .from('waitlist')
        .select('*')
        .order('position', { ascending: true });

      if (filters?.status && filters.status !== 'all') {
        query = query.eq('status', filters.status);
      }

      if (filters?.search) {
        query = query.or(`email.ilike.%${filters.search}%,full_name.ilike.%${filters.search}%`);
      }

      const { data, error } = await query;
      if (error) throw error;

      setEntries((data || []) as WaitlistEntry[]);
    } catch (error) {
      console.error('Error fetching waitlist:', error);
      toast.error('Erro ao carregar lista de espera');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchStats = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('waitlist')
        .select('status');

      if (error) throw error;

      const entries = data || [];
      const pending = entries.filter(e => e.status === 'pending').length;
      const approved = entries.filter(e => e.status === 'approved').length;
      const rejected = entries.filter(e => e.status === 'rejected').length;
      const registered = entries.filter(e => e.status === 'registered').length;
      const total = entries.length;
      const conversionRate = approved > 0 ? (registered / approved) * 100 : 0;

      setStats({
        total,
        pending,
        approved,
        rejected,
        registered,
        conversionRate: Number(conversionRate.toFixed(1)),
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  }, []);

  const addToWaitlist = async (data: {
    email: string;
    full_name: string;
    phone?: string;
    reason?: string;
    referral_source?: string;
  }) => {
    try {
      // Check if email already exists
      const { data: existing } = await supabase
        .from('waitlist')
        .select('id, position')
        .eq('email', data.email.toLowerCase().trim())
        .maybeSingle();

      if (existing) {
        return { success: false, position: existing.position, message: 'Email já cadastrado' };
      }

      const { data: newEntry, error } = await supabase
        .from('waitlist')
        .insert({
          email: data.email.toLowerCase().trim(),
          full_name: data.full_name.trim(),
          phone: data.phone?.trim() || null,
          reason: data.reason?.trim() || null,
          referral_source: data.referral_source?.trim() || null,
        })
        .select('position')
        .single();

      if (error) throw error;

      return { success: true, position: newEntry?.position || 0 };
    } catch (error) {
      console.error('Error adding to waitlist:', error);
      throw error;
    }
  };

  const approveEntry = async (id: string) => {
    try {
      const { error } = await supabase
        .from('waitlist')
        .update({
          status: 'approved',
          approved_at: new Date().toISOString(),
        })
        .eq('id', id);

      if (error) throw error;

      toast.success('Cadastro aprovado!');
      fetchEntries();
      fetchStats();
    } catch (error) {
      console.error('Error approving entry:', error);
      toast.error('Erro ao aprovar');
    }
  };

  const rejectEntry = async (id: string) => {
    try {
      const { error } = await supabase
        .from('waitlist')
        .update({ status: 'rejected' })
        .eq('id', id);

      if (error) throw error;

      toast.success('Cadastro rejeitado');
      fetchEntries();
      fetchStats();
    } catch (error) {
      console.error('Error rejecting entry:', error);
      toast.error('Erro ao rejeitar');
    }
  };

  const bulkApprove = async (ids: string[]) => {
    try {
      const { error } = await supabase
        .from('waitlist')
        .update({
          status: 'approved',
          approved_at: new Date().toISOString(),
        })
        .in('id', ids);

      if (error) throw error;

      toast.success(`${ids.length} cadastros aprovados!`);
      fetchEntries();
      fetchStats();
    } catch (error) {
      console.error('Error bulk approving:', error);
      toast.error('Erro ao aprovar em lote');
    }
  };

  const bulkReject = async (ids: string[]) => {
    try {
      const { error } = await supabase
        .from('waitlist')
        .update({ status: 'rejected' })
        .in('id', ids);

      if (error) throw error;

      toast.success(`${ids.length} cadastros rejeitados`);
      fetchEntries();
      fetchStats();
    } catch (error) {
      console.error('Error bulk rejecting:', error);
      toast.error('Erro ao rejeitar em lote');
    }
  };

  const updateNotes = async (id: string, notes: string) => {
    try {
      const { error } = await supabase
        .from('waitlist')
        .update({ notes })
        .eq('id', id);

      if (error) throw error;

      toast.success('Notas atualizadas');
      fetchEntries();
    } catch (error) {
      console.error('Error updating notes:', error);
      toast.error('Erro ao atualizar notas');
    }
  };

  const sendInvitation = async (id: string) => {
    try {
      const { error } = await supabase
        .from('waitlist')
        .update({
          invitation_sent_at: new Date().toISOString(),
        })
        .eq('id', id);

      if (error) throw error;

      toast.success('Convite marcado como enviado!');
      fetchEntries();
    } catch (error) {
      console.error('Error sending invitation:', error);
      toast.error('Erro ao enviar convite');
    }
  };

  const exportToCSV = () => {
    const headers = ['Posição', 'Nome', 'Email', 'Telefone', 'Status', 'Razão', 'Como Conheceu', 'Data Cadastro'];
    const rows = entries.map(e => [
      e.position,
      e.full_name,
      e.email,
      e.phone || '',
      e.status,
      e.reason || '',
      e.referral_source || '',
      new Date(e.created_at).toLocaleDateString('pt-BR'),
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(',')),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `waitlist-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast.success('CSV exportado!');
  };

  return {
    loading,
    entries,
    stats,
    fetchEntries,
    fetchStats,
    addToWaitlist,
    approveEntry,
    rejectEntry,
    bulkApprove,
    bulkReject,
    updateNotes,
    sendInvitation,
    exportToCSV,
  };
};
