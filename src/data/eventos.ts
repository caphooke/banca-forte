import type { EventoDemanda } from "../types/game";

export const EVENTOS_POOL: EventoDemanda[] = [
  { id: "ev01", tipo: "news",  tag: "Rádio Gaúcha",     texto: "jacaré aparece tomando sol no Arroio Dilúvio em Porto Alegre.. corrida de 8,5x nas bancas pelo Jacaré (G15).", grupos: [15], mult: 8.5 },
  { id: "ev02", tipo: "news",  tag: "Trensurb",         texto: "pane de 40 minutos na Linha 1 do Trensurb entre Canoas e São Leopoldo.. passageiros carregam no Burro (G03) e dezena 01 (Avestruz).", grupos: [3, 1], mult: 4.5 },
  { id: "ev03", tipo: "news",  tag: "Orla do Guaíba",   texto: "família de 9 capivaras atravessa a pista perto da Usina do Gasômetro.. povo apostando em Porco (G18) e Coelho (G10).", grupos: [18, 10], mult: 5.0 },
  { id: "ev04", tipo: "news",  tag: "BR-116 / Blitz",   texto: "operação Balada Segura guincha carro famoso na BR-116.. apostadores jogam 6,5x no Tigre (G22) por causa da placa.", grupos: [22], mult: 6.5 },
  { id: "ev05", tipo: "news",  tag: "Defesa Civil",     texto: "cheia do Rio dos Sinos coloca São Leopoldo e Sapucaia do Sul em alerta.. palpites sobem em Jacaré (G15) e Avestruz (G01).", grupos: [15, 1], mult: 4.2 },
  { id: "ev06", tipo: "news",  tag: "Centro Histórico", texto: "enxame de abelhas fecha 1 quadra no Mercado Público de Porto Alegre.. Livro dos Sonhos puxa Borboleta (G04) e Urso (G23).", grupos: [4, 23], mult: 5.5 },
  { id: "ev07", tipo: "news",  tag: "Free Way BR-290",  texto: "fuga de cavalo trava 6 km na Free Way (BR-290).. Grupo 11 (Cavalo) dispara 7x nas bancas da região.", grupos: [11], mult: 7.0 },
  { id: "ev08", tipo: "news",  tag: "Clássico Gre-Nal", texto: "domingo de Gre-Nal em Porto Alegre.. torcedores da Região Metropolitana carregam 8,5x em Galo (G13) e Macaco (G17).", grupos: [13, 17], mult: 8.5 },
  { id: "ev09", tipo: "news",  tag: "20 de Setembro",   texto: "Semana Farroupilha toma conta das ruas no RS.. aposta tradicionalista sobe 6,5x em Cavalo (G11) e Touro (G21).", grupos: [11, 21], mult: 6.5 },
  { id: "ev10", tipo: "news",  tag: "Navegantes",       texto: "procissão de Nossa Senhora dos Navegantes lota Porto Alegre e Canoas.. Avestruz (G01, dezena 02) e Borboleta (G04) batem 9x.", grupos: [1, 4], mult: 9.0 },
  { id: "ev11", tipo: "news",  tag: "Dia de São Jorge", texto: "devoção a São Jorge (23/04) gera corrida de 10x por Cabra (G06, dezena 23) e Cavalo (G11) em toda a RMPA.", grupos: [6, 11], mult: 10.0 },
  { id: "ev12", tipo: "news",  tag: "Vale do Sinos",    texto: "baile de Kerb agita São Leopoldo e Novo Hamburgo.. apostas festivas sobem 4,5x em Porco (G18) e Cachorro (G05).", grupos: [18, 5], mult: 4.5 },
  { id: "ev13", tipo: "news",  tag: "Frio no Sul",      texto: "geada negra derruba os termômetros a 0°C na Grande Porto Alegre.. corrida de 6x por Vaca (G25, dezena 00) e Urso (G23).", grupos: [25, 23], mult: 6.0 },
  { id: "ev14", tipo: "dream", tag: "Livro dos Sonhos", texto: "onda de sonho com Cobra corre pelas padarias de Sapucaia do Sul e Canoas.. Grupo 09 (Cobra) bate 7,5x no talão.", grupos: [9], mult: 7.5 },
  { id: "ev15", tipo: "dream", tag: "Livro dos Sonhos", texto: "boato de sonho com dente caindo faz a gurizada jogar 5x em Coelho (G10) e Cachorro (G05).", grupos: [10, 5], mult: 5.0 },
  { id: "ev16", tipo: "dream", tag: "Livro dos Sonhos", texto: "sonho com água limpa e mar espalha palpite pela manhã: Pavão (G19) e Águia (G02) sobem 4,8x.", grupos: [19, 2], mult: 4.8 },
  { id: "ev17", tipo: "dream", tag: "Livro dos Sonhos", texto: "muita gente sonhou com ouro e dinheiro vivo hoje cedo.. no Livro dos Sonhos dá Burro (G03) e Macaco (G17).", grupos: [3, 17], mult: 6.2 },
  { id: "ev18", tipo: "dream", tag: "Livro dos Sonhos", texto: "sonho com cemitério concentra 8x das apostas no Veado (G24, dezenas 95 e 96) e Carneiro (G07).", grupos: [24, 7], mult: 8.0 },
  { id: "ev19", tipo: "dream", tag: "Livro dos Sonhos", texto: "sonho com casamento e festa puxa 4,2x em Pavão (G19) e Peru (G20) nos pontos de bairro.", grupos: [19, 20], mult: 4.2 },
  { id: "ev20", tipo: "dream", tag: "Palpite do Velho", texto: "alerta de risco 12,5x: apostador antigo de Alvorada jura ter sonhado com a milhar exata do Leão (G16).", grupos: [16], mult: 12.5 }
];
