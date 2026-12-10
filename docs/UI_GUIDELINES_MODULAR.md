# Orientativo de UI — Lembrei.Art (Desktop vs. Mobile)

## 1. Regra de Ouro: Fonte Única de Verdade
- **Kanban**, **Calendário**, **Financeiro**, **`/listas/`** e futuro **CRM** são apenas **views diferentes dos mesmos dados no banco**.
- Alterar um status no Kanban atualiza o banco e reflete imediatamente no Calendário, Financeiro e Listas.

## 2. Versão Mobile (Preservada e Limpa)
- Manter a UI mobile atual intacta (cards, setas laterais discretas para mover etapas, navegação pela `Navbar` superior).
- **Não** adicionar menus de configuração pesada (criação/reordenação de colunas, gestão de propriedades de `/listas/`, engrenagens) no mobile.

## 3. Versão Desktop (`ui-desktop` — Padrão Antigravity)
- **Barra Lateral Direita Colapsável (`DesktopSidebar`):** ícones por padrão, expande no hover (`onMouseEnter`), rodapé fixo com **Configurações** + **Perfil/Login**.
- **Split-View Redimensionável:** área principal à esquerda + painel lateral direito com divisor arrastável para abrir:
  1. Detalhes do Card (datas por etapa, data livre, resumo financeiro, notas CRM, link `evolução`).
  2. Configurações da Coluna (ao clicar na engrenagem da coluna do Kanban).
  3. Detalhes/Propriedades da linha em `/listas/`.

