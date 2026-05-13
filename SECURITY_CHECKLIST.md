# ✅ Checklist de Segurança - Pré-Deploy

## 🔴 CRÍTICO - Antes de Qualquer Deploy

### 1. Row Level Security (RLS)

- [ ] Todas as tabelas com dados de usuários têm RLS ativado
- [ ] Todas as políticas RLS usam `auth.uid()` corretamente
- [ ] Nenhuma tabela com dados sensíveis permite acesso público
- [ ] Políticas RLS testadas com usuários diferentes

**Tabelas que DEVEM ter RLS:**
- [ ] `profiles` - emails e dados pessoais
- [ ] `virtual_wallets` - dados financeiros
- [ ] `virtual_bets` - histórico de apostas
- [ ] `user_notifications` - notificações privadas
- [ ] `favorites` - preferências do usuário
- [ ] `referral_codes` - códigos de referência
- [ ] `referral_uses` - usos de referência
- [ ] `notification_preferences` - configurações
- [ ] `user_onboarding` - progresso do tutorial
- [ ] `user_roles` - roles do usuário
- [ ] `user_badges` - conquistas
- [ ] `partnership_keys` - chaves de parceria (apenas admin)

### 2. Autenticação

- [ ] Auto-confirm email configurado (desenvolvimento)
- [ ] Leaked password protection ativado (produção)
- [ ] Email redirect URLs configuradas corretamente
- [ ] Site URL configurado corretamente
- [ ] OAuth providers configurados (se aplicável)

### 3. Funções de Banco de Dados

- [ ] Todas as funções têm `SECURITY DEFINER` quando necessário
- [ ] Todas as funções têm `SET search_path = 'public'`
- [ ] Funções `has_role()` implementada corretamente
- [ ] Nenhuma função expõe dados sensíveis

### 4. Edge Functions

- [ ] CORS headers configurados corretamente
- [ ] Secrets nunca expostos no código
- [ ] Autenticação verificada em endpoints protegidos
- [ ] Rate limiting implementado onde necessário
- [ ] Erros 402 e 429 tratados adequadamente

### 5. Dados Sensíveis

- [ ] Emails nunca expostos publicamente
- [ ] Dados financeiros protegidos
- [ ] Histórico de apostas privado
- [ ] Chaves de parceria apenas para admins
- [ ] Notificações privadas apenas para destinatários

### 6. Roles e Permissões

- [ ] Sistema de roles implementado corretamente
- [ ] Função `has_role()` usada em políticas RLS
- [ ] Tabela `user_roles` protegida
- [ ] Admins podem gerenciar recursos administrativos
- [ ] Usuários premium têm acesso a recursos premium

## 🟡 IMPORTANTE - Boas Práticas

### 7. Performance

- [ ] Índices criados em colunas `user_id`
- [ ] Índices criados em colunas de busca frequente
- [ ] Queries otimizadas (sem N+1)
- [ ] Paginação implementada em listas grandes

### 8. Auditoria

- [ ] Campos `created_at` e `updated_at` em todas as tabelas
- [ ] Triggers de `updated_at` configurados
- [ ] Logs de ações importantes (admin)
- [ ] Histórico de alterações críticas

### 9. Validação de Dados

- [ ] Validação no frontend (Zod)
- [ ] Validação no backend (Edge Functions)
- [ ] Constraints de NOT NULL onde apropriado
- [ ] Foreign keys configuradas corretamente

### 10. Monitoramento

- [ ] Security scan executado e aprovado
- [ ] Logs de erros monitorados
- [ ] Alertas configurados para falhas críticas
- [ ] Backup automático configurado

## 🟢 OPCIONAL - Melhorias

### 11. Segurança Avançada

- [ ] 2FA implementado para admins
- [ ] IP whitelist para funções administrativas
- [ ] Rate limiting por IP
- [ ] Detecção de atividade suspeita

### 12. Privacidade

- [ ] Política de privacidade publicada
- [ ] Termos de uso publicados
- [ ] Cookie consent implementado
- [ ] GDPR compliance (se aplicável)

### 13. Testes

- [ ] Testes de RLS automatizados
- [ ] Testes de edge functions
- [ ] Testes de integração
- [ ] Testes de penetração (produção)

## 📊 Score de Segurança

**Calcule seu score:**
- ✅ Cada item CRÍTICO = 5 pontos
- ✅ Cada item IMPORTANTE = 3 pontos
- ✅ Cada item OPCIONAL = 1 ponto

**Mínimo para deploy:**
- 🔴 Desenvolvimento: 60+ pontos (todos os críticos)
- 🟡 Staging: 80+ pontos (críticos + importantes)
- 🟢 Produção: 100+ pontos (todos os itens)

## 🚨 Como Usar Este Checklist

### Antes de Criar Nova Tabela
1. Marque todos os itens aplicáveis
2. Execute o security scan
3. Corrija todos os problemas encontrados
4. Re-execute o security scan
5. Documente as decisões de segurança

### Antes de Deploy
1. Execute o checklist completo
2. Execute o security scan
3. Revise todos os avisos
4. Teste com usuários reais (staging)
5. Deploy apenas se score mínimo atingido

### Manutenção Regular
- ✅ Semanal: Revisar logs de erro
- ✅ Mensal: Executar security scan completo
- ✅ Trimestral: Revisar políticas RLS
- ✅ Semestral: Auditoria de segurança completa

---

## 📝 Template de Report de Segurança

```markdown
# Security Audit Report - [DATA]

## Status Geral
- Score: __/100
- Problemas Críticos: __
- Avisos: __
- Itens Opcionais: __

## Problemas Encontrados
1. [Descrição do problema]
   - Severidade: CRÍTICO/IMPORTANTE/OPCIONAL
   - Tabela/Função afetada: __
   - Correção aplicada: __
   - Status: RESOLVIDO/PENDENTE

## Recomendações
1. [Recomendação 1]
2. [Recomendação 2]

## Próximos Passos
- [ ] Ação 1
- [ ] Ação 2

## Assinatura
Auditado por: __
Data: __
```

---

## 🔗 Links Úteis

- [Security Guidelines](./SECURITY_GUIDELINES.md)
- [RLS Policy Templates](./SECURITY_GUIDELINES.md#template-de-nova-tabela-segura)
- [Lovable Security Docs](https://docs.lovable.dev/features/security)
