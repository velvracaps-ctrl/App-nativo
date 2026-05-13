# 🧪 TESTES FUNCIONAIS DETALHADOS

## 📱 TESTES POR FLUXO DE USUÁRIO

### FLUXO 1: NOVO USUÁRIO FREE
**Objetivo:** Garantir que novo usuário consegue se cadastrar e usar features básicas

#### Passos:
1. [ ] Abrir app em modo anônimo
2. [ ] Clicar em "Entrar" no header
3. [ ] Clicar em "Cadastre-se"
4. [ ] Preencher formulário:
   - Nome completo: "João Teste Silva"
   - Email: "joao.teste@email.com"
   - Senha: "senha123"
5. [ ] Clicar em "Criar Conta"
6. [ ] **ESPERADO:** 
   - ✅ Redirecionado para página inicial
   - ✅ Onboarding aparece
   - ✅ Header mostra nome do usuário
   - ✅ Botão "Upgrade" visível

#### Testes no fluxo:
7. [ ] Fechar onboarding
8. [ ] Recarregar página
9. [ ] **ESPERADO:** Onboarding NÃO aparece novamente
10. [ ] Clicar em 5 partidas diferentes
11. [ ] **ESPERADO:** Todas abrem normalmente
12. [ ] Clicar na 11ª partida
13. [ ] **ESPERADO:** 
    - ❌ Mostra paywall de limite diário
    - 📊 Aviso: "Você atingiu o limite de 10 partidas/dia"
14. [ ] Tentar acessar predição premium
15. [ ] **ESPERADO:** Mostra paywall "Recurso Premium"

---

### FLUXO 2: UPGRADE PARA PREMIUM
**Objetivo:** Verificar que usuário consegue assinar Premium via Stripe

#### Passos:
1. [ ] Login como usuário free
2. [ ] Ir para /plans
3. [ ] Clicar em "Assinar" no card Premium
4. [ ] **ESPERADO:** 
   - ✅ Abre página Stripe Checkout em nova aba
   - ✅ Mostra preço R$ 39,90/mês
5. [ ] Usar cartão de teste Stripe:
   ```
   Número: 4242 4242 4242 4242
   Data: 12/34
   CVC: 123
   ```
6. [ ] Preencher dados e concluir pagamento
7. [ ] **ESPERADO:** Redireciona para /success
8. [ ] Voltar para app
9. [ ] Ir para /profile
10. [ ] **ESPERADO:**
    - ✅ Badge "Premium" visível
    - ✅ Botão "Gerenciar Assinatura" aparece
11. [ ] Ir para página inicial
12. [ ] **ESPERADO:**
    - ✅ Sem avisos de limite
    - ✅ Todas as predições desbloqueadas

#### Teste de Cancelamento:
13. [ ] Ir para /profile
14. [ ] Clicar em "Gerenciar Assinatura"
15. [ ] **ESPERADO:** Abre Stripe Customer Portal
16. [ ] Clicar em "Cancelar assinatura"
17. [ ] **ESPERADO:** Mantém acesso até fim do período
18. [ ] Aguardar expiração (ou mudar data no Stripe)
19. [ ] **ESPERADO:** Volta para plano Free

---

### FLUXO 3: CHAVE DE PARCERIA (ELITE VITALÍCIO)
**Objetivo:** Verificar sistema de chaves para parceiros

#### Parte 1: Admin Gera Chave
1. [ ] Login como admin
2. [ ] Ir para /partnership-keys
3. [ ] Clicar em "Gerar Nova Chave"
4. [ ] Preencher descrição: "Teste Parceiro Beta"
5. [ ] Clicar em "Gerar"
6. [ ] **ESPERADO:**
   - ✅ Chave gerada (formato: PARTNER-XXXX-XXXX-XXXX)
   - ✅ Aparece na lista com status "Ativa"
   - ✅ Botão copiar disponível
7. [ ] Copiar chave gerada

#### Parte 2: Usuário Usa Chave
8. [ ] Fazer logout
9. [ ] Criar nova conta ou usar conta free existente
10. [ ] Ir para /profile
11. [ ] Rolar até "Chave de Parceria"
12. [ ] Colar chave copiada
13. [ ] Clicar em "Resgatar"
14. [ ] **ESPERADO:**
    - ✅ Toast: "Chave aplicada com sucesso!"
    - ✅ Badge "Elite" aparece
    - ✅ Acesso total liberado
15. [ ] Verificar no banco de dados:
    ```sql
    SELECT * FROM user_roles WHERE user_id = '[USER_ID]';
    -- Deve mostrar role = 'elite'
    
    SELECT * FROM partnership_keys WHERE key_code = '[CHAVE]';
    -- Deve mostrar used_by = '[USER_ID]'
    ```

#### Parte 3: Validações de Chave
16. [ ] Tentar usar mesma chave em outra conta
17. [ ] **ESPERADO:** ❌ Erro: "Chave já foi utilizada"
18. [ ] Tentar chave inválida: "PARTNER-XXXX-YYYY-ZZZZ"
19. [ ] **ESPERADO:** ❌ Erro: "Chave inválida"

---

### FLUXO 4: FILTROS E NAVEGAÇÃO
**Objetivo:** Garantir que todos os filtros funcionam

#### Teste de Categorias:
1. [ ] Ir para página inicial
2. [ ] Clicar em "Europa Top"
3. [ ] **ESPERADO:** 
   - ✅ Mostrar apenas: Premier League, LaLiga, Serie A, Bundesliga, Ligue 1
   - ✅ Tab "Europa Top" fica destacada
4. [ ] Clicar em "Brasil"
5. [ ] **ESPERADO:**
   - ✅ Mostrar apenas: Brasileirão Serie A, Copa do Brasil
6. [ ] Clicar em "Todas"
7. [ ] **ESPERADO:** Mostrar todas as partidas novamente

#### Teste de Quick Filters:
8. [ ] Ativar "Alta Confiança"
9. [ ] **ESPERADO:** Mostrar apenas jogos com predições >= 85%
10. [ ] Desativar e ativar "Odds Quentes"
11. [ ] **ESPERADO:** Mostrar apenas jogos com odds 75-85%
12. [ ] Ativar "Value Bets"
13. [ ] **ESPERADO:** Mostrar jogos com prob >= 70% e odds >= 2.0
14. [ ] Ativar "Somente Gratuitas"
15. [ ] **ESPERADO:** Mostrar apenas predições não-premium

#### Teste de Busca:
16. [ ] Digitar "Manchester" na busca
17. [ ] **ESPERADO:** Filtrar times com "Manchester" no nome
18. [ ] Limpar busca
19. [ ] **ESPERADO:** Voltar a mostrar todos

#### Teste de Favoritos:
20. [ ] Clicar no ❤️ de 3 partidas diferentes
21. [ ] Ativar filtro "Apenas Favoritos"
22. [ ] **ESPERADO:** Mostrar apenas as 3 partidas favoritadas
23. [ ] Remover 1 favorito
24. [ ] **ESPERADO:** Lista atualiza mostrando 2

---

### FLUXO 5: DETALHES DA PARTIDA
**Objetivo:** Verificar página de detalhes

#### Passos:
1. [ ] Clicar em uma partida qualquer
2. [ ] **ESPERADO:** Abre /match/[ID]
3. [ ] Verificar elementos presentes:
   - [ ] Logos dos times
   - [ ] Nome da liga
   - [ ] Data e hora
   - [ ] Status (Live/Próximo/Finalizado)
   - [ ] Placar (se jogo em andamento/finalizado)
4. [ ] Rolar para "Predições AI"
5. [ ] **ESPERADO:** 
   - ✅ Pelo menos 1 predição visível
   - ✅ Mostra probabilidade, odds, confiança
6. [ ] Se usuário free, tentar ver predição premium
7. [ ] **ESPERADO:** Blur + Paywall
8. [ ] Clicar em "Fazer Aposta Virtual"
9. [ ] Inserir valor: R$ 100
10. [ ] Clicar em "Confirmar"
11. [ ] **ESPERADO:**
    - ✅ Aposta registrada
    - ✅ Saldo da carteira atualiza
12. [ ] Ir para /dashboard
13. [ ] **ESPERADO:** Aposta aparece em "Apostas Recentes"

---

### FLUXO 6: ADMIN DASHBOARD
**Objetivo:** Testar funções administrativas

#### Teste de Buscar Partidas:
1. [ ] Login como admin
2. [ ] Ir para /admin
3. [ ] Clicar em "Buscar Partidas"
4. [ ] **ESPERADO:**
   - ✅ Toast: "Buscando partidas da API..."
   - ✅ Loading spinner no botão
   - ✅ Após 10-30s: Toast de sucesso com quantidade
5. [ ] Verificar console:
   ```
   [FETCH-MATCHES] Total de jogos encontrados - {"count": X}
   [FETCH-MATCHES] Matches processed - {"total": X, "new": Y}
   ```

#### Teste de Orchestrator:
6. [ ] Clicar em "Executar Orchestrator"
7. [ ] **ESPERADO:**
   - ✅ Toast: "Executando sistema completo..."
   - ✅ Executa fetch-matches
   - ✅ Executa auto-analyze-matches
   - ✅ Toast final com estatísticas
8. [ ] Verificar Edge Function Logs:
   - Orchestrator executou sem erros?
   - fetch-matches foi chamado?
   - auto-analyze foi chamado?

#### Teste de Geração Manual de Predições:
9. [ ] Ir para /debug-admin
10. [ ] Selecionar uma partida
11. [ ] Clicar em "Gerar Predição"
12. [ ] **ESPERADO:**
    - ✅ Loading
    - ✅ Predição gerada após 5-15s
    - ✅ Aparece na lista

---

### FLUXO 7: NOTIFICAÇÕES
**Objetivo:** Testar sistema de notificações

#### Configurar Preferências:
1. [ ] Login como usuário premium
2. [ ] Ir para /profile
3. [ ] Rolar até "Preferências de Notificação"
4. [ ] Ativar:
   - [ ] Mudanças de odds
   - [ ] Início de partida
   - [ ] Resultados de apostas
5. [ ] Salvar
6. [ ] **ESPERADO:** Toast: "Preferências salvas"

#### Testar Notificações:
7. [ ] Aguardar uma partida iniciar (ou mudar status manualmente no banco)
8. [ ] **ESPERADO:**
   - ✅ Ícone de sino com badge no header
   - ✅ Notificação aparece ao clicar
9. [ ] Clicar na notificação
10. [ ] **ESPERADO:** 
    - ✅ Marca como lida
    - ✅ Redireciona para partida

---

## 🐛 TESTES DE BUGS COMUNS

### Bug 1: TooltipProvider Error
- [ ] Abrir app
- [ ] Console NÃO deve mostrar erro: "dispatcher.useRef"
- [ ] ✅ RESOLVIDO se sem erro

### Bug 2: Onboarding Loop
- [ ] Cadastrar usuário novo
- [ ] Fechar onboarding
- [ ] Recarregar 3x
- [ ] ✅ RESOLVIDO se aparecer só 1x

### Bug 3: Filtro de Categoria
- [ ] Clicar em "Europa Top"
- [ ] Verificar que APENAS ligas europeias aparecem
- [ ] ✅ RESOLVIDO se filtrar corretamente

### Bug 4: Limites Diários Resetando
- [ ] Como usuário free, visualizar 5 partidas
- [ ] Recarregar página
- [ ] Contador deve continuar em 5, não zerar
- [ ] ✅ RESOLVIDO se mantém contador

---

## 📊 MÉTRICAS DE QUALIDADE

### Performance
- [ ] Página inicial carrega em < 3s
- [ ] Transição entre páginas < 1s
- [ ] Filtros respondem instantaneamente
- [ ] Sem memory leaks (usar DevTools)

### UX
- [ ] Todos os botões têm feedback visual
- [ ] Loading states em requisições assíncronas
- [ ] Mensagens de erro são claras
- [ ] Confirmações antes de ações destrutivas

### Acessibilidade
- [ ] Navegação via teclado funciona
- [ ] Contraste de cores adequado
- [ ] Textos legíveis
- [ ] Sem elementos piscando/distraindo

---

## ✅ APROVAÇÃO FINAL

**Para considerar MVP aprovado:**

- [ ] 90% dos testes passando
- [ ] 0 bugs críticos
- [ ] Máximo 3 bugs médios conhecidos
- [ ] Performance aceitável
- [ ] Todos os fluxos principais funcionam

---

**Data do Teste:** __________  
**Testador:** __________  
**Resultado:** APROVADO ☐ | REVISAR ☐ | REPROVAR ☐  
**Observações:**

_________________________________________________________________
_________________________________________________________________
_________________________________________________________________
