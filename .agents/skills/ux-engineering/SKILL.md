---
name: ux-engineering
description: Aplica diretrizes de interface clean, regra dos 3 cliques, UX circular, responsividade (smartphone/tablet/desktop), uso com uma mão, i18n e acessibilidade WCAG 2.2 AA.
---

# UX Engineering (Enxuta)

**Princípio Central:** clean na aparência, simples na operação, focado em produtividade (não é um jogo — zero gamificação ou efeitos lúdicos).

## 1. Visual Clean e Fluxos
- **Hierarquia sem poluição:** priorize tipografia, espaçamento e alinhamento antes de criar cards, bordas ou sombras. Sem modais em cascata nem controles sem rótulo claro.
- **Regra dos 3 Cliques:** tarefas centrais concluídas em até 3 ações de navegação, com ações contextuais diretas.
- **UX Circular:** permita criar/editar entidades relacionadas (ex.: paciente durante agendamento) via drawer/painel mantendo o estado e retornando ao ponto exato de origem.

## 2. Responsividade, Ergonomia e Dispositivos
- **Smartphone:** uso confortável com uma mão (considere destro/canhoto), alvos de toque adequados, safe areas e formulários progressivos.
- **Tablet & Desktop:** aproveite o espaço com split view (lista + detalhe), navegação persistente e atalhos de teclado.
- **Rotação e Redimensionamento:** baseie-se no espaço efetivo disponível e **nunca** perca dados de formulário ou estado ao rotacionar a tela.

## 3. i18n, Temas e Acessibilidade (WCAG 2.2 AA)
- **i18n/l10n desde a origem:** textos em chaves de tradução (sem strings fixas espalhadas), prevendo expansão de texto, moeda, fuso e formatos regionais.
- **Temas:** tokens semânticos de cor (claro/escuro/sistema) com contraste adequado.
- **a11y:** foco visível, navegação por teclado, labels reais (nunca só placeholder), estados não dependentes apenas de cor e respeito a `prefers-reduced-motion`.
- **Feedback:** estados claros (*Salvando, Salvo, Erro, Vazio, Acesso negado*) e confirmação para ações destrutivas.
