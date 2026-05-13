-- Adicionar role de admin ao usuário wankenobbyss@hotmail.com
INSERT INTO public.user_roles (user_id, role)
SELECT id, 'admin'::app_role
FROM auth.users
WHERE email = 'wankenobbyss@hotmail.com'
ON CONFLICT (user_id, role) DO NOTHING;