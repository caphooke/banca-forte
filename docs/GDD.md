# Game Design Document (GDD) — Valeu o Escrito: Império da Banca (RMPA)

## 1. Visão Geral
- **Gênero:** Simulação Econômica / Gestão Territorial (*Tycoon* / *Strategy*).
- **Ambientação:** Região Metropolitana de Porto Alegre (RMPA) — Sapucaia do Sul, Esteio, São Leopoldo, Novo Hamburgo, Canoas, Gravataí, Alvorada, Zona Norte e Centro Histórico de Porto Alegre.
- **Fantasia Central:** Começar com R$ 4.500 e um ponto de papel carbono em Sapucaia do Sul e escalar a operação até assumir assento na **Mesa da Cúpula** no Mercado Público de Porto Alegre.
- **Pilar Mecânico:** Gestão de variância e liquidez. A matemática favorece a casa no longo prazo, mas palpites coletivos (notícias locais, Gre-Nal, datas festivas e Livro dos Sonhos) concentram exposição e podem causar *derrame* (quebra imediata) caso o jogador não opere corretamente a **Descarga**.

## 2. Core Gameplay Loop
O jogo avança em turnos diários de 3 extrações (**PTM 11h**, **PT 14h**, **PTN 18h**), além de permitir simulações rápidas em lote (**Semanal — 21 extrações**, **Quinzenal — 45**, **Mensal — 90**):
1. **Inteligência:** Ler alertas do Rádio e do Livro dos Sonhos.
2. **Mesa de Risco & Descarga:** Ajustar o Teto de Retenção (`L_max`) ou clicar nos animais para alternar entre `Auto`, `Bancar no Peito` e `Descarregar 100%`.
3. **Extração:** Apuração dos 5 prêmios (1º na cabeça + 2º ao 5º) com balanço líquido do turno.
4. **Gestão & Expansão:** Expandir pelo Mapa da RMPA, instalar maquininhas POS 4G, contratar apontadores/motoboys, esquentar dinheiro em fachadas comerciais, atender pedidos reais da comunidade e gerenciar a Mesa da Cúpula.

## 3. Indicadores Principais (KPIs)
- **Caixa Vivo (Rua):** Liquidez imediata para pagar prêmios, comissões, arrego e contratações. Se ficar negativo após um sorteio, ocorre **Derrame** (-35 Credibilidade e empréstimo emergencial).
- **Saldo Limpo (Banco PJ):** Gerado via Fachadas Comerciais; financia ações sociais de grande porte, articulação municipal e expansões de alto tier.
- **Credibilidade ("Valeu o Escrito"):** 0 a 100. Afeta diretamente o volume orgânico de apostas.
- **Calor Policial:** 0% a 100%. Acima de 70% aumenta drasticamente o risco de *Operação Pente-Fino* (apreensão de caixa).
- **Apoio Comunitário:** 0 a 100. Aumentado ao atender pedidos reais de Ocupações (MNLM), UBS (SUS) e Escolas (CPERS). Reduz denúncias e eleva a fidelidade local.
- **Prestígio na Cúpula:** 0 a 100. Desbloqueado com 3+ territórios ou R$ 25.000 de patrimônio; permite receber descarga de bancas menores e arbitrar rivais.

## 4. Progressão Territorial (9 Polos da RMPA)
- **Tier 1:** Estação Sapucaia (início), Parada 48 (Alvorada), Centro (Esteio).
- **Tier 2:** Rua Independência (São Leopoldo), Centro (Gravataí).
- **Tier 3:** Calçadão / Estação Canoas, Centro (Novo Hamburgo).
- **Tier 4:** Assis Brasil / Sarandi (Porto Alegre ZN).
- **Tier 5:** Mercado Público / Praça XV (Porto Alegre Centro).

## 5. Fachadas Comerciais & End-Game
- Banca de Revistas & Tabacaria (cap R$ 4k/turno, taxa 12%)
- Bar & Lancheria de Esquina (cap R$ 12k/turno, taxa 16%)
- Estacionamento & Lava-Jato (cap R$ 25k/turno, taxa 18%)
- Casa Lotérica / Correspondente (cap R$ 45k/turno, taxa 20%)
- Revenda de Seminovos BR-116 (cap R$ 110k/turno, taxa 24%)
- Construtora & Incorporadora Local (cap R$ 250k/turno, taxa 26%)
