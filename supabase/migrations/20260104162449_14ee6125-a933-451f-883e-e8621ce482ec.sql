-- Criar tabela de waitlist
CREATE TABLE public.waitlist (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  phone TEXT,
  reason TEXT,
  referral_source TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  position INTEGER,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  approved_at TIMESTAMPTZ,
  approved_by UUID,
  invitation_sent_at TIMESTAMPTZ,
  notes TEXT
);

-- Índices para performance
CREATE INDEX idx_waitlist_status ON waitlist(status);
CREATE INDEX idx_waitlist_position ON waitlist(position);
CREATE INDEX idx_waitlist_email ON waitlist(email);

-- Trigger para atualizar position automaticamente
CREATE OR REPLACE FUNCTION public.set_waitlist_position()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.position IS NULL THEN
    SELECT COALESCE(MAX(position), 0) + 1 INTO NEW.position FROM public.waitlist;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_set_waitlist_position
BEFORE INSERT ON public.waitlist
FOR EACH ROW EXECUTE FUNCTION public.set_waitlist_position();

-- Trigger para updated_at
CREATE TRIGGER update_waitlist_updated_at
BEFORE UPDATE ON public.waitlist
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Habilitar RLS
ALTER TABLE public.waitlist ENABLE ROW LEVEL SECURITY;

-- Permitir INSERT público (para cadastro sem login)
CREATE POLICY "Allow public waitlist insert" ON public.waitlist 
FOR INSERT WITH CHECK (true);

-- Permitir SELECT público para verificar email já cadastrado
CREATE POLICY "Allow public email check" ON public.waitlist 
FOR SELECT USING (true);

-- Admins podem gerenciar tudo
CREATE POLICY "Admins can manage waitlist" ON public.waitlist 
FOR ALL USING (public.has_role(auth.uid(), 'admin'));