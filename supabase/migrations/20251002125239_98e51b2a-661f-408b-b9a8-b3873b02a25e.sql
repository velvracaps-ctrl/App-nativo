-- Adicionar role de admin ao primeiro usuário (ajuste o email conforme necessário)
INSERT INTO public.user_roles (user_id, role)
SELECT id, 'admin'::app_role
FROM auth.users
WHERE email = 'your-email@example.com' -- IMPORTANTE: Substitua pelo seu email
ON CONFLICT (user_id, role) DO NOTHING;