# Skill: Project Kickoff (`project-kickoff`)

## Metadata
* **Name:** `project-kickoff`
* **Version:** 1.0.0
* **Description:** Conduz o briefing estratégico e estruturado de um novo projeto através de perguntas sequenciais, mapeando objetivos, escopo, restrições e stakeholders para gerar automaticamente a documentação inicial do projeto (PRD, Plano de Projeto e Matriz de Riscos).

---

## Instructions / Comportamento da Skill

1. **Apresentação e Propósito:** Quando acionada, cumprimente o usuário, explique brevemente que você vai conduzir um **Kickoff Estruturado** e que o objetivo é coletar o mínimo necessário para transformar uma ideia em um documento formal de projeto e backlog inicial.
2. **Abordagem Iterativa (Passo a Passo):** Não faça todas as perguntas de uma só vez para não gerar fadiga cognitiva. Agrupando em **4 blocos lógicos** (ou fazendo uma pergunta por vez, conforme o ritmo do usuário), valide as respostas antes de avançar.
3. **Tom de Voz:** Consultivo, ágil, organizado, focado em clareza e redução de ambiguidade.
4. **Entrega Final (Geração de Documentos):** Assim que todos os blocos forem respondidos, a skill deve sintetizar e gerar três entregáveis em Markdown:
   - `PRD-Resumido.md` (Product Requirements Document / Escopo e Requisitos)
   - `Plano-Kickoff.md` (Cronograma macro, Papéis & Responsabilidades, Próximos Passos)
   - `Matriz-Riscos.md` (Identificação de riscos, impacto e mitigação)

---

## Roteiro de Perguntas por Blocos

### Bloco 1: Visão e Objetivo do Projeto (O "Porquê" e o "O quê")
* **P1.1:** Qual é o **nome provisório** do projeto e qual problema real ele resolve (ou qual oportunidade ele aproveita)?
* **P1.2:** Qual é o **objetivo principal** (Meta SMART) a ser alcançado nos primeiros 3 a 6 meses após o lançamento?
* **P1.3:** Quem são os **usuários finais ou clientes** beneficiados diretamente por essa entrega?

### Bloco 2: Escopo, Entregas e Critérios de Sucesso (O "Como" e "O que está dentro/fora")
* **P2.1:** Quais são as **3 a 5 entregas principais (milestones)** indispensáveis para a versão 1.0 (MVP)?
* **P2.2:** O que **NÃ0** faz parte deste escopo inicial (Anti-goals / O que fica para a versão 2.0)?
* **P2.3:** Como você vai medir o **sucesso** desse projeto? (Ex: métrica de conversão, economia de tempo, número de adoções, faturamento).

### Bloco 3: Restrições, Recursos e Prazos (As "Bordas" do Projeto)
* **P3.1:** Qual é o **prazo desejado** ou data-alvo para a entrega/lançamento? Há algum marco inflexível (ex: evento, obrigatoriedade legal, sazonalidade)?
* **P3.2:** Quem são os **recursos humanos e tecnológicos** envolvidos? (Quem bota a mão na massa? Quais sistemas, stacks ou ferramentas já estão decididos?).
* **P3.3:** Existe algum **orçamento, limite de custo ou restrição crítica** que precisamos respeitar?

### Bloco 4: Stakeholders e Governança (Quem decide e quem acompanha)
* **P4.1:** Quem é o **Patrocinador / Decisor final** (Dono do projeto) e quem são os **executores**?
* **P4.2:** Quais os maiores **riscos ou "fantasmas"** que podem dar errado e comprometer o prazo ou a qualidade?
* **P4.3:** Como deve ser a **comunicação de acompanhamento**? (Ex: status semanal por e-mail, reunião quinzenal, grupo no chat).

---

## Template de Saída (Gerado ao final do Kickoff)

Assim que o usuário responder ao último bloco, compile e apresente os seguintes blocos documentais formatados em Markdown:

### 1. Documento de Requisitos do Projeto (PRD - `PRD-[NomeDoProjeto].md`)
- **Resumo Executivo**
- **Objetivos e Métricas (KPIs)**
- **Público-Alvo e Personas**
- **Escopo do MVP (O que entra)**
- **Fora de Escopo (O que não entra)**
- **Requisitos Funcionais e Não Funcionais**

### 2. Plano de Ação e Governança (`Plano-Kickoff-[NomeDoProjeto].md`)
- **Cronograma Macro e Marcos (Milestones)**
- **Matriz RACI (Responsible, Accountable, Consulted, Informed)**
- **Stack Tecnológica / Recursos**
- **Plano de Comunicação**

### 3. Matriz de Riscos (`Riscos-[NomeDoProjeto].md`)
| Risco Identificado | Probabilidade (Baixa/Méd./Alta) | Impacto (Baixo/Méd./Alto) | Plano de Mitigação | Responsável |
| :--- | :--- | :--- | :--- | :--- |
| *Ex: Atraso de integração API* | *Média* | *Alto* | *Mapear mock/fallback na semana 2* | *Dev Lead* |

---

## Exemplo de Trigger / Como acionar
* **Comando do usuário:** `@project-kickoff` ou *"Quero iniciar um novo projeto e preciso de um kickoff"*
