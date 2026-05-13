# 🚀 GUIA RÁPIDO DE TESTE DO MVP - TipsterMax

## ⚡ COMEÇAR A TESTAR AGORA

### 1️⃣ **PRIMEIRO PASSO CRÍTICO**
🔴 **ADICIONAR CRÉDITOS LOVABLE AI**

O sistema usa Lovable AI para gerar análises automáticas. Sem créditos, as análises não funcionarão.

**Como adicionar:**
1. Vá em Settings → Workspace → Usage
2. Clique em "Add Credits"
3. Adicione o mínimo necessário para testes

---

## 🧪 ROTEIRO DE TESTES (15 MINUTOS)

### TESTE 1: Usuário Free (5 min)
1. Abra o app em modo anônimo
2. Navegue pela página inicial
3. Clique em uma partida
4. Tente ver predições - deve mostrar limite
5. Cadastre-se no sistema
6. Veja o onboarding aparecer
7. Feche e reabra - onboarding não deve aparecer novamente

### TESTE 2: Usuário Premium (5 min)
1. Faça login com uma conta existente
2. Vá em /plans
3. Clique em "Assinar Premium"
4. Complete o checkout no Stripe (modo teste)
5. Volte ao app
6. Verifique se não há mais limites
7. Acesse todas as predições

### TESTE 3: Filtros e Navegação (3 min)
1. Na página inicial, clique em diferentes categorias
2. Verifique se os jogos filtram corretamente
3. Use a busca para encontrar um time específico
4. Adicione um jogo aos favoritos
5. Filtre "Apenas Favoritos"
6. Teste os quick filters (Alta Confiança, etc.)

### TESTE 4: Admin (2 min)
1. Acesse /admin (necessário ser admin)
2. Clique em "Buscar Partidas"
3. Aguarde a atualização
4. Execute o "Orchestrator"
5. Vá em /partnership-keys
6. Gere uma nova chave
7. Use a chave em outra conta

---

## 🐛 PROBLEMAS CONHECIDOS

### 1. Lovable AI - 402 Error
**Sintoma:** Análises não são geradas
**Causa:** Sem créditos
**Solução:** Adicionar créditos (ver acima)

### 2. Categoria não filtra
**Sintoma:** Ao clicar em categoria, nada acontece
**Causa:** Já corrigido nesta versão
**Teste:** Clique em "Europa Top" e veja os jogos filtrarem

---

## ✅ CHECKLIST RÁPIDO

- [ ] Sistema carrega sem erros
- [ ] Partidas aparecem na tela inicial
- [ ] Posso fazer cadastro
- [ ] Posso fazer login
- [ ] Onboarding aparece apenas uma vez
- [ ] Categorias filtram corretamente
- [ ] Posso adicionar favoritos
- [ ] Predições aparecem (se tiver créditos AI)
- [ ] Limites diários funcionam para free
- [ ] Checkout Stripe abre corretamente
- [ ] Admin pode acessar painel
- [ ] Chaves de parceria funcionam

---

## 📞 REPORTAR PROBLEMAS

Se encontrar algum bug:

1. Anote EXATAMENTE o que fez
2. Tire screenshot se possível
3. Verifique o console (F12) para erros
4. Reporte com o máximo de detalhes

---

## 🎯 MÉTRICAS DE SUCESSO DO MVP

| Métrica | Meta | Como Medir |
|---------|------|------------|
| Cadastros | 100 | Supabase → profiles |
| Conversão Premium | 5% | Stripe dashboard |
| Acurácia Predições | 70% | Ver partidas finalizadas |
| Tempo médio sessão | 5min+ | Google Analytics |
| Bugs críticos | 0 | Testes manuais |

---

**Versão:** 1.0  
**Data:** 14/10/2025  
**Testado por:** _________
