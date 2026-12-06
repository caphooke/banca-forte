# Matemática e Balanceamento Econômico

## 1. Equação de Fluxo de Caixa por Extração
```
L_t = (A_t - D_t) - C_t + R_t + (C_in - R_out) - P_t - O_t - F_t
```
- `A_t`: Arrecadação bruta própria no turno.
- `D_t`: Valor descarregado acima do teto de retenção `L_max`.
- `C_t`: Comissão dos apontadores (`18%` base; `15%` nos pontos com POS 4G).
- `R_t`: Comissão recebida da Cúpula sobre `D_t` (`18%`, neutralizando o custo da comissão ao proteger o caixa).
- `C_in`: Volume de descarga recebido de bancas menores (quando membro da Cúpula com recepção ativa).
- `R_out`: Comissão paga às bancas menores sobre `C_in` (`15%`).
- `P_t`: Prêmios efetivamente pagos sobre apostas retidas + descargas aceitas.
- `O_t`: Folha fixa da equipe (salários por turno + Gerente de Área).
- `F_t`: Eventuais desvios internos de cambistas com traço *Mão Leve* sem Gerente de Área.

## 2. Mix de Modalidades e House Edge
| Modalidade | Participação | Multiplicador | Probabilidade | EV Jogador | Margem Bruta Casa |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Grupo Seco (1º Prêmio) | 40% | 18x | 1/25 (4,0%) | 72,0% | 28,0% |
| Grupo Cercado (1º ao 5º) | 30% | 3,6x | 5/25 (20% esp.) | 72,0% | 28,0% |
| Dezena Seca (1º Prêmio) | 20% | 60x | 1/100 (1,0%) | 60,0% | 40,0% |
| Centena Seca (1º Prêmio) | 10% | 600x | 1/1000 (0,1%) | 60,0% | 40,0% |
| **Média Ponderada** | **100%** | — | — | **68,4%** | **31,6%** |

Após descontar `18%` de comissão de apontador (`15%` com POS 4G), a margem operacional esperada antes de custos fixos é de **+13,6% a +16,6%** do bruto arrecadado.
