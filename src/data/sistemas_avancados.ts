import type { Autoridade, CandidatoEleicao, ConquistaDef, NivelCampanhaInfo, PresenteAutoridade } from "../types/game";

export const NIVEIS_CAMPANHA: NivelCampanhaInfo[] = [
  {
    nivel: 1,
    titulo: "Nível 1 • Apontador de Bairro",
    subtitulo: "Base em Sapucaia do Sul",
    desbloqueia: ["Cartela 25 Bichos & Descarga", "Apontadores (Lucro/Prejuízo)", "Mapa Real RMPA & Comunidade", "Estatísticas & Livro Caixa"],
    metaTexto: "Conquiste 2 pontos na RMPA, acumule R$ 10.000 ou chegue ao Dia 7 para avançar ao Nível 2."
  },
  {
    nivel: 2,
    titulo: "Nível 2 • Banqueiro Regional",
    subtitulo: "Calor Local, Inquéritos & Autoridades",
    desbloqueia: ["Calor Policial por Território", "Investigações em 4 Fases + Esfriar Ponto", "Sistema de Autoridades (Todo Mundo Tem Seu Preço)"],
    metaTexto: "Conquiste 3 pontos na RMPA, acumule R$ 25.000 ou entre na Cúpula para avançar ao Nível 3."
  },
  {
    nivel: 3,
    titulo: "Nível 3 • Barão da RMPA",
    subtitulo: "Guerra de Rivais, Baleias & Federal",
    desbloqueia: ["Disputa Territorial Dinâmica (% Domínio)", "Guerra de Cotação & Aliciamento de Rivais", "Apostas Baleia (VIP) & Federal de Sábado (2,5x)", "Auditoria de Talão de Apontadores"],
    metaTexto: "Conquiste 5 pontos na RMPA ou acumule R$ 80.000 de patrimônio para alcançar o Nível 4."
  },
  {
    nivel: 4,
    titulo: "Nível 4 • Chefe Supremo da Cúpula",
    subtitulo: "Eleições Municipais, Imprensa & Império",
    desbloqueia: ["Eleições Municipais na RMPA (ciclo 30 dias)", "Crises de Imprensa & CPI", "Domínio Metropolitano & Troféus Finais"],
    metaTexto: "Domine todos os 9 polos da RMPA e conquiste a hegemonia absoluta da Mesa da Cúpula!"
  }
];

export const AUTORIDADES_INIT: Autoridade[] = [
  {
    id: "aut_sinos",
    nome: "Insp. Rogério \"Tigre\"",
    cargo: "Inspetor Regional — Vale do Sinos",
    eixo: "sinos",
    eixoNome: "Vale do Sinos (Sapucaia / São Leo / NH)",
    perfil: "corrupto",
    perfilLabel: "Negociável (Dinheiro Direto)",
    integridade: 24,
    desejoOculto: "envelope",
    desejoDica: "Gosta de acerto direto em dinheiro vivo no fim da semana, mas fica mais ganancioso a cada pagamento.",
    descoberto: false,
    investigacao: 0,
    neutroTurnos: 0,
    vezesPago: 0,
    status: "Atento"
  },
  {
    id: "aut_canoas",
    nome: "Del. Marcelo Peixoto",
    cargo: "Delegado Titular — Canoas / Esteio",
    eixo: "canoas",
    eixoNome: "Canoas & Esteio",
    perfil: "seletivo",
    perfilLabel: "Correto até Certo Valor",
    integridade: 58,
    desejoOculto: "festa_filha",
    desejoDica: "Recusa envelope de dinheiro vivo (ofende-se!), mas está endividado para bancar a festa de 15 anos da filha.",
    descoberto: false,
    investigacao: 0,
    neutroTurnos: 0,
    vezesPago: 0,
    status: "Atento"
  },
  {
    id: "aut_gravatai",
    nome: "Del. Patrícia Mendes",
    cargo: "Delegada Regional — Gravataí / Alvorada",
    eixo: "gravatai",
    eixoNome: "Gravataí & Alvorada",
    perfil: "seletivo",
    perfilLabel: "Correto até Certo Valor",
    integridade: 68,
    desejoOculto: "carro_seminovo",
    desejoDica: "Jamais pega dinheiro vivo na mão, mas sonha com um SUV seminovo da BR-116 ou viagem em resort com a família.",
    descoberto: false,
    investigacao: 0,
    neutroTurnos: 0,
    vezesPago: 0,
    status: "Atento"
  },
  {
    id: "aut_poa",
    nome: "Dr. Henrique Farias",
    cargo: "Delegado Especial DEIC — Porto Alegre",
    eixo: "poa",
    eixoNome: "Porto Alegre (Zona Norte & Centro)",
    perfil: "linha_dura",
    perfilLabel: "Linha-Dura (Incorruptível Comum)",
    integridade: 92,
    desejoOculto: "casa_litoral",
    desejoDica: "Incorruptível com dinheiro e presentes comuns. Só recua com Transferência Política ou um imóvel de alto padrão no Litoral Norte via Construtora.",
    descoberto: false,
    investigacao: 0,
    neutroTurnos: 0,
    vezesPago: 0,
    status: "Vigilante"
  }
];

export const PRESENTES_AUTORIDADE: PresenteAutoridade[] = [
  {
    id: "envelope",
    icone: "payments",
    nome: "Envelope de Dinheiro Vivo",
    desc: "Acerto direto sem rodeios. Funciona em corruptos; ofende delegados corretos e linha-dura!",
    custoBase: 1200,
    moeda: "vivo",
    reducaoInv: 45,
    reducaoCalor: 20,
    turnosTregua: 12,
    aceitoPor: ["corrupto"]
  },
  {
    id: "viagem_gramado",
    icone: "landscape",
    nome: "Fim de Semana VIP em Gramado",
    desc: "Hotel 5 estrelas na Serra Gaúcha para a família. Seguro em Saldo Limpo.",
    custoBase: 2800,
    moeda: "limpo_ou_vivo",
    reducaoInv: 38,
    reducaoCalor: 18,
    turnosTregua: 12,
    aceitoPor: ["corrupto", "seletivo"]
  },
  {
    id: "festa_filha",
    icone: "cake",
    nome: "Festa de 15 Anos / Aniversário da Filha",
    desc: "Buffet completo, salão e banda pagos discretamente via PJ. Ponto fraco clássico!",
    custoBase: 4500,
    moeda: "limpo_ou_vivo",
    reducaoInv: 65,
    reducaoCalor: 28,
    turnosTregua: 18,
    aceitoPor: ["corrupto", "seletivo"]
  },
  {
    id: "viagem_nordeste",
    icone: "flight_takeoff",
    nome: "Viagem Resort Nordeste / Europa",
    desc: "Pacote completo all-inclusive para toda a família em agência parceira.",
    custoBase: 7500,
    moeda: "limpo",
    reducaoInv: 75,
    reducaoCalor: 32,
    turnosTregua: 24,
    aceitoPor: ["corrupto", "seletivo"]
  },
  {
    id: "carro_seminovo",
    icone: "directions_car",
    nome: "Carro Seminovo \"No Precinho\"",
    desc: "SUV seminovo transferido legalmente. Desconto enorme se possuir Revenda BR-116!",
    custoBase: 12000,
    custoFachada: 4500,
    fachadaId: "revenda",
    moeda: "limpo",
    reducaoInv: 85,
    reducaoCalor: 36,
    turnosTregua: 30,
    aceitoPor: ["corrupto", "seletivo"]
  },
  {
    id: "casa_litoral",
    icone: "villa",
    nome: "Reforma / Casa no Litoral Norte",
    desc: "O preço alto que dobra até o delegado mais linha-dura (desconto com Construtora).",
    custoBase: 48000,
    custoFachada: 28000,
    fachadaId: "construtora",
    moeda: "limpo",
    reducaoInv: 100,
    reducaoCalor: 45,
    turnosTregua: 45,
    aceitoPor: ["corrupto", "seletivo", "linha_dura"]
  },
  {
    id: "transferencia_politica",
    icone: "account_balance",
    nome: "Transferência Política de Comarca",
    desc: "Articulação na Câmara/Assembleia para remover um delegado linha-dura do seu eixo.",
    custoBase: 14000,
    custoComAliado: 5000,
    moeda: "limpo",
    reducaoInv: 100,
    reducaoCalor: 35,
    turnosTregua: 36,
    aceitoPor: ["corrupto", "seletivo", "linha_dura"]
  }
];

export const CANDIDATOS_ELEICAO: CandidatoEleicao[] = [
  { id: "pol_sinos",    nome: "Ver. Beto da Estação",     eixo: "sinos",    cidade: "Vale do Sinos",       custoApoio: 6000,  bonusDesc: "-35% Calor no Vale do Sinos + Transferência Política barata" },
  { id: "pol_canoas",   nome: "Verª Cláudia do Comércio", eixo: "canoas",   cidade: "Canoas & Esteio",     custoApoio: 8500,  bonusDesc: "-35% Calor em Canoas/Esteio + +12% Volume local" },
  { id: "pol_gravatai", nome: "Ver. Dirceu da 118",       eixo: "gravatai", cidade: "Gravataí & Alvorada", custoApoio: 7000,  bonusDesc: "-35% Calor em Gravataí/Alvorada + Proteção a Fachadas" },
  { id: "pol_poa",      nome: "Dep. Dr. Ricardo Fontes",  eixo: "poa",      cidade: "Porto Alegre",        custoApoio: 16000, bonusDesc: "Blindagem contra DEIC/CPI + Transferência do Linha-Dura por R$ 5k" }
];

export const CONQUISTAS_DEF: ConquistaDef[] = [
  { id: "ach_lvl2",    icone: "military_tech",     nome: "Banqueiro Regional",       desc: "Alcançou o Nível 2 da campanha." },
  { id: "ach_lvl3",    icone: "workspace_premium", nome: "Barão da RMPA",            desc: "Alcançou o Nível 3 e entrou na guerra de rivais." },
  { id: "ach_lvl4",    icone: "crown",             nome: "Chefe Supremo da Cúpula",  desc: "Alcançou o Nível 4 (end-game político)." },
  { id: "ach_preco",   icone: "redeem",            nome: "Todo Mundo Tem Seu Preço", desc: "Acertou o presente exato de um delegado seletivo ou linha-dura." },
  { id: "ach_baleia",  icone: "savings",           nome: "Engoliu a Baleia",         desc: "Bancou uma Aposta Baleia VIP e saiu no lucro." },
  { id: "ach_padrinho",icone: "volunteer_activism",nome: "Padrinho da Comunidade",   desc: "Atingiu 75+ de Apoio Comunitário na RMPA." },
  { id: "ach_mercado", icone: "location_city",     nome: "Dono do Mercado Público",  desc: "Conquistou o polo Tier 5 no Centro Histórico de POA." },
  { id: "ach_imperio", icone: "public",            nome: "Império Total da RMPA",    desc: "Dominou todos os 9 territórios da Grande Porto Alegre." }
];
