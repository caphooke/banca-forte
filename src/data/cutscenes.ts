import type { CutsceneScript } from "../types/game";
import { getUniqueAvatar } from "../ui/avatarStudio";

export const CUTSCENES: Record<string, CutsceneScript> = {
  intro_sapucaia: {
    id: "intro_sapucaia",
    chapterTag: "CAPÍTULO 1 • SAPUCAIA DO SUL",
    title: "Banca Forte, Tchê!",
    frames: [
      {
        speaker: "Seu Antônio (Sócio)",
        role: "Velha Guarda da Estação Sapucaia",
        avatar: getUniqueAvatar("Seu Antônio (Sócio)"),
        location: "Estação Sapucaia • 09h45",
        text: "bah, patrão.. começamos a Banca Forte com R$ 4.500 no bolso, 1 bloco de papel carbono e palavra honrada em Sapucaia do Sul.\naqui na Região Metropolitana de Porto Alegre, banca que paga em dia segura a clientela nos 3 turnos.",
        mood: "gold",
        sfx: "radio",
        cameraMotion: "zoomIn",
        voiceGender: "m",
        voicePitch: 0.86,
        voiceRate: 0.98,
        tags: ["#BancaForte", "#SapucaiaDoSul", "#RMPA"]
      },
      {
        speaker: "Chefe da Banca",
        role: "Você • Apontador Independente",
        avatar: getUniqueAvatar("Chefe da Banca"),
        location: "Av. Sapucaia • Linha 1 do Trensurb",
        text: "capaz que a gente vai bobear, Seu Antônio.. fica de butuca no Rádio e no Livro dos Sonhos.\nquando a gurizada carregar demais num dos 25 bichos, a gente descarrega o excesso e avança até o Mercado Público de Porto Alegre.",
        mood: "gold",
        sfx: "stamp",
        cameraMotion: "panRight",
        voiceGender: "m",
        voicePitch: 0.94,
        voiceRate: 1.03,
        tags: ["#Trensurb", "#MercadoPublico", "#PortoAlegre"]
      }
    ]
  },

  nivel_2_policia: {
    id: "nivel_2_policia",
    chapterTag: "NÍVEL 2 • BANQUEIRO REGIONAL",
    title: "Todo Mundo Tem Seu Preço",
    frames: [
      {
        speaker: "Juca Malote",
        role: "Olheiro da BR-116",
        avatar: getUniqueAvatar("Juca Malote"),
        location: "Viaduto da BR-116 • Eixo Metropolitano",
        text: "bah, chefe, 4 delegacias da Região Metropolitana ligaram o radar no nosso movimento hoje.\nagora cada bairro marca calor próprio no mapa.. e o inquérito sobe toda vez que o ponto esquenta.",
        mood: "police",
        sfx: "siren",
        cameraMotion: "shake",
        voiceGender: "m",
        voicePitch: 1.04,
        voiceRate: 1.06,
        tags: ["#BR116", "#MapaDeCalor", "#RMPA"]
      },
      {
        speaker: "Insp. Rogério \"Tigre\"",
        role: "1ª DP • Vale do Sinos",
        avatar: getUniqueAvatar("aut_sinos"),
        location: "Delegacia do Vale do Sinos • Sapucaia / São Leopoldo",
        text: "olha bem onde tu pisa, vivente.. a gente enxerga cada malote que cruza a BR-116 no Vale do Sinos.\nou tu conversa direito com quem manda no eixo, ou a viatura estaciona na frente do teu ponto.",
        mood: "police",
        sfx: "tension",
        cameraMotion: "dramatic",
        voiceGender: "m",
        voicePitch: 0.82,
        voiceRate: 0.96,
        tags: ["#ValeDoSinos", "#Delegacia", "#SapucaiaDoSul"]
      },
      {
        speaker: "Chefe da Banca",
        role: "Banqueiro Regional",
        avatar: getUniqueAvatar("Chefe da Banca"),
        location: "Escritório da Banca • RMPA",
        text: "tu vê, gurizada: nem todo delegado aceita envelope na mão, mas todo mundo tem seu preço.\nfesta de 15 anos da filha, carro seminovo na BR-116 ou viagem em família.. gasta R$ 400 no dossiê antes de ir pro papo.",
        mood: "gold",
        sfx: "cash",
        cameraMotion: "zoomIn",
        voiceGender: "m",
        voicePitch: 0.94,
        voiceRate: 1.02,
        tags: ["#Dossie", "#Negociacao", "#PortoAlegre"]
      }
    ]
  },

  nivel_3_rivais: {
    id: "nivel_3_rivais",
    chapterTag: "NÍVEL 3 • BARÃO DA RMPA",
    title: "Peleia nos Bairros",
    frames: [
      {
        speaker: "Alemão da BR",
        role: "Banca Rival • Eixo Canoas e BR-116",
        avatar: getUniqueAvatar("Alemão da BR"),
        location: "Calçadão de Canoas • Eixo BR-116",
        text: "bah, quem esse guri de Sapucaia do Sul pensa que é pra invadir meu pedaço em Canoas?\nbota cotação de 20x nos pontos dele hoje mesmo e sopra denúncia na delegacia.. quero ver aguentar a peleia.",
        mood: "rival",
        sfx: "tension",
        cameraMotion: "shake",
        voiceGender: "m",
        voicePitch: 0.84,
        voiceRate: 1.01,
        tags: ["#Canoas", "#GuerraDeCotacao", "#BR116"]
      },
      {
        speaker: "Chefe da Banca",
        role: "Barão da RMPA",
        avatar: getUniqueAvatar("Chefe da Banca"),
        location: "Sala de Operações • RMPA",
        text: "barbaridade, Alemão da BR e Turco do Sinos sentiram o baque.. então vamos pro tudo ou nada.\ncobre os 20x, audita os talões, segura a Loteria Federal de sábado (2,5x de movimento) e bate 80% de domínio pra expulsar o rival.",
        mood: "purple",
        sfx: "levelUp",
        cameraMotion: "dramatic",
        voiceGender: "m",
        voicePitch: 0.94,
        voiceRate: 1.03,
        tags: ["#LoteriaFederal", "#Dominio80", "#RMPA"]
      }
    ]
  },

  nivel_4_cupula: {
    id: "nivel_4_cupula",
    chapterTag: "NÍVEL 4 • CHEFE SUPREMO DA CÚPULA",
    title: "O Jogo do Poder em Porto Alegre",
    frames: [
      {
        speaker: "Chefe da Banca",
        role: "Chefe Supremo da Cúpula",
        avatar: getUniqueAvatar("Chefe da Banca"),
        location: "Mercado Público • Centro Histórico de Porto Alegre",
        text: "bah, quem diria, tchê.. saímos de 1 balcão em Sapucaia do Sul pra ditar o ritmo da Grande Porto Alegre inteira.\nagora a peleia passa pelas Eleições Municipais a cada 30 dias, pelas fachadas PJ e pelas crises de imprensa.",
        mood: "purple",
        sfx: "levelUp",
        cameraMotion: "dramatic",
        voiceGender: "m",
        voicePitch: 0.94,
        voiceRate: 1.02,
        tags: ["#PortoAlegre", "#EleicoesRMPA", "#Cupula"]
      },
      {
        speaker: "Companheiro Cláudio",
        role: "Coordenação MNLM • RMPA",
        avatar: getUniqueAvatar("com_mnlm_1"),
        location: "Bairros da Grande Porto Alegre",
        text: "na moral, patrão: quem estende a mão pro bairro na hora do aperto nunca fica sozinho quando a operação chega.\na comunidade lembra de quem botou comida na mesa e segurou as pontas na escola e no posto de saúde.",
        mood: "social",
        sfx: "cash",
        cameraMotion: "zoomIn",
        voiceGender: "m",
        voicePitch: 0.9,
        voiceRate: 1.01,
        tags: ["#MNLM", "#Comunidade", "#GrandePOA"]
      }
    ]
  },

  cupula_convite: {
    id: "cupula_convite",
    chapterTag: "EVENTO ESPECIAL • MERCADO PÚBLICO",
    title: "Assento na Mesa da Cúpula",
    frames: [
      {
        speaker: "Comendador Silveira",
        role: "Decano da Cúpula • Centro de Porto Alegre",
        avatar: getUniqueAvatar("Comendador Silveira"),
        location: "Salão Reservado • Praça XV, Porto Alegre",
        text: "senta aí e toma um mate, gurizão.. tua banca provou respeito na Região Metropolitana de Porto Alegre.\nhoje tu ganha cadeira oficial na Mesa da Cúpula: recebe descarga das bancas menores com 85% líquidos e arbitra disputa contra rival.",
        mood: "purple",
        sfx: "levelUp",
        cameraMotion: "dramatic",
        voiceGender: "m",
        voicePitch: 0.8,
        voiceRate: 0.95,
        tags: ["#PracaXV", "#MesaDaCupula", "#PortoAlegre"]
      }
    ]
  },

  operacao_policial: {
    id: "operacao_policial",
    chapterTag: "ALERTA CRÍTICO • OPERAÇÃO POLICIAL",
    title: "Pente-Fino no Eixo!",
    frames: [
      {
        speaker: "Dr. Henrique Farias",
        role: "Promotoria e GAECO • Porto Alegre",
        avatar: getUniqueAvatar("aut_poa"),
        location: "Ponto Interditado • RMPA",
        text: "mandado cumprido no eixo: recolham o caixa da gaveta e lacrem esse ponto por 6 turnos.\no inquérito da Região Metropolitana de Porto Alegre segue aberto enquanto a banca operar a céu aberto.",
        mood: "danger",
        sfx: "siren",
        cameraMotion: "shake",
        voiceGender: "m",
        voicePitch: 0.85,
        voiceRate: 1.0,
        tags: ["#GAECO", "#OperacaoPolicial", "#PortoAlegre"]
      },
      {
        speaker: "Juca Malote",
        role: "Rota BR-116",
        avatar: getUniqueAvatar("Juca Malote"),
        location: "Esquina do Ponto • RMPA",
        text: "bah, patrão, deu ruim demais.. a sirene cantou forte e fecharam o quarteirão inteiro.\nvamos esfriar o ponto por 6 turnos e acertar o acordo com a autoridade do eixo antes da próxima batida.",
        mood: "danger",
        sfx: "tension",
        cameraMotion: "shake",
        voiceGender: "m",
        voicePitch: 1.05,
        voiceRate: 1.07,
        tags: ["#AlertaDeRua", "#CalorPolicial", "#RMPA"]
      }
    ]
  },

  acordo_na_mosca: {
    id: "acordo_na_mosca",
    chapterTag: "DIPLOMACIA DE BASTIDORES",
    title: "Na Mosca, Sem Rastro",
    frames: [
      {
        speaker: "Del. Patrícia Mendes",
        role: "Delegacia Regional • Gravataí e Cachoeirinha",
        avatar: getUniqueAvatar("aut_gravatai"),
        location: "Encontro Discreto • Orla do Guaíba",
        text: "olha, eu não misturo meu nome com envelope sujo.. mas esse gesto discreto pela minha família mostrou classe.\no processo vai descansar na gaveta pelos próximos turnos em Gravataí e Cachoeirinha.",
        mood: "gold",
        sfx: "cash",
        cameraMotion: "zoomIn",
        voiceGender: "f",
        voicePitch: 1.06,
        voiceRate: 1.02,
        tags: ["#OrlaDoGuaiba", "#Gravatai", "#Acordo"]
      },
      {
        speaker: "Chefe da Banca",
        role: "Articulador da RMPA",
        avatar: getUniqueAvatar("Chefe da Banca"),
        location: "Pôr do Sol no Guaíba • Porto Alegre",
        text: "capaz, doutora.. tudo no sapatinho, sem rastro e sem barulho.\naí sim, negócio tri limpo de profissional em Porto Alegre.",
        mood: "gold",
        sfx: "stamp",
        cameraMotion: "panRight",
        voiceGender: "m",
        voicePitch: 0.94,
        voiceRate: 1.03,
        tags: ["#Guaiba", "#PortoAlegre", "#NoSapatinho"]
      }
    ]
  }
};
