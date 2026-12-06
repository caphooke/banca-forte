# Valeu o Escrito — Império da Banca (RMPA)

Simulador econômico, de gestão de risco e controle territorial (*tycoon*) ambientado na **Região Metropolitana de Porto Alegre (RMPA)**.

## Como executar localmente

O projeto foi estruturado em **HTML/CSS/JS puro sem etapa obrigatória de build**, funcionando imediatamente de duas formas:

1. **Abertura direta:** Dê um duplo clique em `index.html` para abrir direto no navegador.
2. **Servidor local (recomendado no Google Antigravity):**
   ```bash
   # Via Node.js
   npm run dev
   # ou via Python
   python -m http.server 3000
   ```
   Acesse `http://localhost:3000`.

## Estrutura do Projeto

```text
valeu-o-escrito-rmpa/
├── AGENTS.md                  # Diretrizes de arquitetura e contexto para agentes no Google Antigravity
├── README.md                  # Este arquivo
├── package.json               # Metadados e script de servidor local
├── index.html                 # Entrypoint da interface do jogo
├── docs/
│   ├── GDD.md                 # Game Design Document consolidado
│   ├── ECONOMIA_MATEMATICA.md # Equações de house edge, fluxo de caixa e descarga
│   └── EVENTOS_RMPA.md        # Catálogo dos 20 eventos + 12 pedidos comunitários reais da RMPA
├── src/
│   ├── styles/main.css        # Tema da cartela clássica azul royal + madeira + HUD + mapa SVG
│   ├── data/
│   │   ├── animais.js         # 25 grupos, dezenas e configurações visuais
│   │   ├── eventos.js         # 20 eventos regionais da RMPA e Livro dos Sonhos
│   │   ├── territorios.js     # 9 polos da RMPA, coordenadas do mapa SVG e tiers
│   │   ├── comunidade.js      # 12 chamados reais (Ocupações/MNLM, UBS/SUS, Escolas/CPERS)
│   │   └── equipe_fachadas.js # Pool de apontadores/motoboys, traços, fachadas e Cúpula
│   └── js/
│       ├── engine.js          # Motor econômico, apuração de prêmios, descarga e lotes (Semanal/Quinzenal/Mensal)
│       ├── map.js             # Mapa vetorial interativo da RMPA (pan, zoom, camadas e inspetor)
│       └── app.js             # Orquestração da UI, modais, feed lateral e persistência em localStorage
└── assets/
    ├── avatars/               # Avatares ilustrados em alta resolução (1024x1024 PNG)
    └── references/            # Imagens de referência visual originais do projeto
```

## Funcionalidades Implementadas

- **Cartela Clássica dos 25 Bichos:** Fundo azul royal, placa de madeira pendurada, selo amarelo-ouro, coluna vertical das 4 dezenas e indicação em tempo real de exposição/descarga.
- **Motor Econômico Rebalanceado:** Mistura de apostas em Grupo Seco (18x), Grupo Cercado 1/5 (3,6x), Dezena Seca (60x) e Centena Seca (600x), com vantagem estatística real da banca (~31,6% de margem bruta antes das comissões).
- **Extrações Individuais e em Lote:** Sorteio unitário temático com os 5 cartões sorteados e botões de fechamento rápido **Semanal (21)**, **Quinzenal (45)** e **Mensal (90)** exibindo relatório consolidado da banca.
- **Mapa Vetorial Interativo da RMPA (SVG):** Hidrografia (Guaíba, Rio dos Sinos, Rio Gravataí), Trensurb/BR-116, BR-290 (Free Way), 9 polos metropolitanos, zoom, arraste e camadas táticas.
- **Pedidos Periódicos da Comunidade:** Chamados reais de ocupações (avatar MNLM), unidades de saúde (avatar SUS/ACS) e escolas públicas (avatar CPERS) da RMPA.
- **Equipe, Fachadas e Mesa da Cúpula:** Recrutamento de apontadores e motoboys com atributos e traços, esquentamento via fachadas comerciais e recepção de descarga externa na Cúpula.
