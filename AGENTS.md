# AGENTS.md — Instruções do Projeto para Google Antigravity

Este repositório contém o protótipo jogável e a documentação de design de **Valeu o Escrito — Império da Banca (RMPA)**.

## Regras de Arquitetura Atual

1. **Namespace Global (`window.VE`):**
   - Os arquivos em `src/data/` e `src/js/` usam scripts clássicos anexados a `window.VE` para que `index.html` funcione tanto via servidor HTTP quanto via abertura direta (`file://`).
   - Caso decida migrar para **Vite + TypeScript / React**, mantenha a separação estrita entre:
     - `src/data/*` (dados puros e imutáveis de configuração),
     - `src/js/engine.js` (simulação matemática e regras de negócio sem dependência de DOM),
     - `src/js/map.js` e `src/js/app.js` (camada de renderização e eventos de interface).

2. **Invariantes Matemáticos (`src/js/engine.js`):**
   - **NUNCA** quebre a vantagem estatística da banca (house edge). A distribuição padrão por grupo é:
     - `40%` Grupo Seco (18x | p = 1/25 → EV jogador = 0,72)
     - `30%` Grupo Cercado 1/5 (3,6x | 5 sorteios → EV jogador = 0,72)
     - `20%` Dezena Seca (60x | p = 1/100 → EV jogador = 0,60)
     - `10%` Centena Seca (600x | p = 1/1000 → EV jogador = 0,60)
     - Retorno médio esperado ao apostador = **68,4%** (margem bruta da banca = **31,6%**).
   - Com comissão de apontador em `18%` (`15%` com POS 4G) e retorno de descarga em `18%`, a banca lucra em média **+13,6% a +16,6%** sobre o bruto em condições normais, enquanto picos de eventos (*Palpite do Velho*, *Gre-Nal*, *Jacaré no Dilúvio*) geram risco real de *derrame* se não descarregados.

3. **Identidade Visual & Assets (`assets/avatars/`):**
   - Utilize sempre os avatares reais em `assets/avatars/`:
     - `avatar_bicheiro.png` → HUD Superior (Chefe da Banca) e Mesa da Cúpula.
     - `avatar_apontador_mesa.png` / `avatar_apontador_ponto.png` → Equipe, Recrutamento e Inspetor do Mapa.
     - `avatar_mnlm.png` → Pedidos de ajuda de **Ocupações** (com símbolo MNLM no boné e camiseta).
     - `avatar_sus_acs.png` → Pedidos de ajuda de **UBS / Serviços de Saúde** (com símbolo do SUS no uniforme).
     - `avatar_cpers.png` → Pedidos de ajuda de **Escolas Públicas** (com símbolo do CPERS na camiseta).
   - A cartela dos 25 bichos segue a estética tradicional de `assets/references/cartela_bichos_ref.png` (fundo azul royal, placa de madeira, selo circular amarelo-ouro `01`–`25`, 4 dezenas em coluna vertical à direita e base de madeira).

4. **Próximos Passos Sugeridos para Continuação:**
   - Adicionar inspeção granular de bilhetes individuais (Milhar/Centena/Dezena) por animal.
   - Implementar gráficos de evolução patrimonial (Caixa Vivo vs. Saldo Limpo vs. Calor) por semana/mês.
   - Adicionar sistema de eleições municipais (ciclo bienal) e eventos de imprensa/CPI no end-game.
   - Efeitos sonoros opcionais (carimbo, giro da roleta/sorteio, sirene, caixa registradora).
