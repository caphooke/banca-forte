import type {
  ApostaBaleia,
  Autoridade,
  CandidatoEleicao,
  ComercioPonto,
  CriseImprensa,
  CutsceneScript,
  Fachada,
  PedidoComunidade,
  PresenteAutoridade,
  StaffMember,
  Territorio
} from "../types/game";
import { getUniqueAvatar } from "../ui/avatarStudio";

function fmtR(v: number): string {
  return "R$ " + Number(v || 0).toLocaleString("pt-BR", { minimumFractionDigits: 0, maximumFractionDigits: 0 });
}

function isFemaleName(nome: string): boolean {
  return /^(Del\.?\s*Patrícia|Prof|Dona|Tia|Rafaela|Duda|Zuleica|Josy|Márcia|Vera|Denise|Helena|Luciana|Camila|Simone|Cláudia|Patrícia|Eliane|Neusa|Marlene|Rosângela|Tereza|Fernanda|Aline|Renata|Ver\.?\s*Dra\.?\s*Luciana)/i.test(
    nome.trim()
  );
}

/**
 * 1. Cutscene: Financiar Campanha Eleitoral
 */
export function buildCampanhaEleicaoCutscene(
  cand: CandidatoEleicao,
  aportes: number,
  custo: number
): CutsceneScript {
  const fem = isFemaleName(cand.nome);
  const cityTag = "#" + cand.cidade.replace(/[^A-Za-zÀ-ÿ0-9]/g, "");
  return {
    id: `act_eleicao_${cand.id}_${aportes}`,
    chapterTag: `ELEIÇÕES RMPA • ${cand.cidade.toUpperCase()}`,
    title: "Aporte de Campanha Fechado",
    frames: [
      {
        speaker: cand.nome,
        role: `Candidatura • ${cand.cidade}`,
        avatar: getUniqueAvatar(cand.id, fem ? "f" : "m"),
        location: `Comitê Eleitoral • ${cand.cidade}`,
        text: `bah, esses ${fmtR(custo)} via PJ chegaram na hora exata pro nosso comitê em ${cand.cidade} (já são ${aportes} aporte${aportes > 1 ? "s" : ""}).\npode deixar comigo: fechando a urna, a Banca Forte ganha tranquilidade no eixo todo.`,
        mood: "purple",
        sfx: "cash",
        cameraMotion: "zoomIn",
        voiceGender: fem ? "f" : "m",
        voicePitch: fem ? 1.05 : 0.9,
        voiceRate: 1.02,
        tags: ["#BancaForte", "#EleicoesRMPA", cityTag]
      }
    ]
  };
}

/**
 * 2. Cutscene: Negociar / Presentear Autoridade ("Todo Mundo Tem Seu Preço")
 */
export function buildNegociacaoAutoridadeCutscene(
  aut: Autoridade,
  pres: PresenteAutoridade,
  custo: number,
  res: { ok: boolean; backfire?: boolean; acertouDesejo?: boolean }
): CutsceneScript {
  const fem = isFemaleName(aut.nome);

  if (res.backfire) {
    return {
      id: `act_aut_backfire_${aut.id}`,
      chapterTag: "ESCÂNDALO NO GABINETE • SUBORNO RECUSADO",
      title: "Deu Ruim na Delegacia!",
      frames: [
        {
          speaker: aut.nome,
          role: `${aut.cargo} • ${aut.eixoNome}`,
          avatar: getUniqueAvatar(aut.id, fem ? "f" : "m"),
          location: `Gabinete • ${aut.eixoNome}`,
          text: `tu perdeu a noção trazendo ${pres.nome} pra dentro da minha sala em ${aut.eixoNome}?\nvou registrar tudo no inquérito agora mesmo.. a Banca Forte acabou de entrar no topo da minha lista.`,
          mood: "danger",
          sfx: "siren",
          cameraMotion: "shake",
          voiceGender: fem ? "f" : "m",
          voicePitch: fem ? 1.08 : 0.84,
          voiceRate: 1.05,
          tags: ["#Escandalo", "#Inquerito", "#RMPA"]
        }
      ]
    };
  }

  if (res.acertouDesejo) {
    const isEnvelope = pres.id === "envelope";
    return {
      id: `act_aut_match_${aut.id}_${pres.id}`,
      chapterTag: "NA MOSCA • TODO MUNDO TEM SEU PREÇO",
      title: `${pres.nome} Acertou em Cheio`,
      frames: [
        {
          speaker: aut.nome,
          role: `${aut.cargo} • ${aut.eixoNome}`,
          avatar: getUniqueAvatar(aut.id, fem ? "f" : "m"),
          location: `Encontro Discreto • ${aut.eixoNome}`,
          text: isEnvelope
            ? `bah, ${fmtR(custo)} direto na mão sem enrolação.. é assim que a gente se entende no ${aut.eixoNome}.\no inquérito vai descansar na gaveta pelos próximos ${pres.turnosTregua + 6} turnos.`
            : `olha.. eu não me misturo com envelope sujo, mas esse detalhe de ${pres.nome} (${fmtR(custo)}) mostrou classe.\no inquérito em ${aut.eixoNome} vai descansar na gaveta pelos próximos ${pres.turnosTregua + 6} turnos.`,
          mood: "gold",
          sfx: "levelUp",
          cameraMotion: "dramatic",
          voiceGender: fem ? "f" : "m",
          voicePitch: fem ? 1.05 : 0.86,
          voiceRate: 1.0,
          tags: ["#BancaForte", "#NaMosca", "#Bastidores"]
        }
      ]
    };
  }

  return {
    id: `act_aut_ok_${aut.id}_${pres.id}`,
    chapterTag: `ACORDO NO EIXO • ${aut.eixoNome.toUpperCase()}`,
    title: "Poeira Baixada no Eixo",
    frames: [
      {
        speaker: aut.nome,
        role: `${aut.cargo} • ${aut.eixoNome}`,
        avatar: getUniqueAvatar(aut.id, fem ? "f" : "m"),
        location: `Bastidores • ${aut.eixoNome}`,
        text: `recebido no sapatinho, patrão: ${pres.nome} no valor de ${fmtR(custo)} fechou o acordo.\nos próximos ${pres.turnosTregua} turnos vão correr sem pente-fino nos pontos da Banca Forte por aqui.`,
        mood: "gold",
        sfx: "cash",
        cameraMotion: "zoomIn",
        voiceGender: fem ? "f" : "m",
        voicePitch: fem ? 1.05 : 0.88,
        voiceRate: 1.01,
        tags: ["#BancaForte", "#Acordo", "#RMPA"]
      }
    ]
  };
}

/**
 * 3. Cutscene: Levantar Dossiê de Inteligência
 */
export function buildDossieAutoridadeCutscene(aut: Autoridade): CutsceneScript {
  return {
    id: `act_dossie_${aut.id}`,
    chapterTag: "INTELIGÊNCIA DE RUA • R$ 400",
    title: `Dossiê: ${aut.nome}`,
    frames: [
      {
        speaker: "Juca Malote",
        role: "Olheiro da BR-116",
        avatar: getUniqueAvatar("Juca Malote"),
        location: `Posto da BR-116 • ${aut.eixoNome}`,
        text: `bah, patrão, levantei a ficha completa de ${aut.nome} (${aut.perfilLabel}, integridade ${aut.integridade}).\nescuta essa: ${aut.desejoDica.charAt(0).toLowerCase() + aut.desejoDica.slice(1)}`,
        mood: "police",
        sfx: "radio",
        cameraMotion: "panRight",
        voiceGender: "m",
        voicePitch: 1.04,
        voiceRate: 1.05,
        tags: ["#Dossie", "#BR116", "#BancaForte"]
      }
    ]
  };
}

/**
 * 4. Cutscene: Abrir Novo Ponto / Invadir Território Rival
 */
export function buildExpansaoTerritorioCutscene(t: Territorio): CutsceneScript {
  const cityTag = "#" + t.cidade.replace(/[^A-Za-zÀ-ÿ0-9]/g, "");
  if (t.rival) {
    const rivalFem = isFemaleName(t.rival);
    return {
      id: `act_expand_rival_${t.id}`,
      chapterTag: `INVASÃO DE TERRITÓRIO • ${t.cidade.toUpperCase()}`,
      title: `Banca Forte Chegou em ${t.bairro}`,
      frames: [
        {
          speaker: t.rival,
          role: `Banca Rival • ${t.cidade}`,
          avatar: getUniqueAvatar(t.rival, rivalFem ? "f" : "m"),
          location: `${t.nome} • Bairro ${t.bairro}`,
          text: `bah, tu teve coragem de botar ${fmtR(t.custo)} pra abrir ponto bem no meu quintal em ${t.cidade}?\nte prepara: vamos disputar cada bilhete de ${t.bairro} até sobrar 1 banca só.`,
          mood: "rival",
          sfx: "tension",
          cameraMotion: "shake",
          voiceGender: rivalFem ? "f" : "m",
          voicePitch: rivalFem ? 1.04 : 0.84,
          voiceRate: 1.02,
          tags: ["#BancaForte", "#DisputaTerritorial", cityTag]
        }
      ]
    };
  }

  return {
    id: `act_expand_free_${t.id}`,
    chapterTag: `EXPANSÃO NA RMPA • ${t.cidade.toUpperCase()}`,
    title: `Novo Ponto em ${t.bairro}`,
    frames: [
      {
        speaker: "Seu Antônio (Sócio)",
        role: "Sócio da Banca Forte",
        avatar: getUniqueAvatar("Seu Antônio (Sócio)"),
        location: `${t.nome} • ${t.cidade}`,
        text: `ponto novo aberto em ${t.nome}, patrão.. investimento de ${fmtR(t.custo)} pra puxar ${fmtR(t.baseVol)} por dia.\nbota 1 apontador firme aqui em ${t.bairro} que a Banca Forte vai dominar esse eixo.`,
        mood: "gold",
        sfx: "cash",
        cameraMotion: "zoomIn",
        voiceGender: "m",
        voicePitch: 0.86,
        voiceRate: 0.99,
        tags: ["#BancaForte", "#ExpansaoRMPA", cityTag]
      }
    ]
  };
}

/**
 * 5. Cutscene: Contra-ataque ou Expulsão de Banca Rival
 */
export function buildContraAtaqueRivalCutscene(
  t: Territorio,
  acao: "cobrir" | "campanha" | "cupula" | "expulsar"
): CutsceneScript {
  const rivalName = t.rival || "Banca Rival";
  const rivalFem = isFemaleName(rivalName);
  const cityTag = "#" + t.cidade.replace(/[^A-Za-zÀ-ÿ0-9]/g, "");

  if (acao === "expulsar") {
    return {
      id: `act_rival_expulsar_${t.id}`,
      chapterTag: `VITÓRIA TERRITORIAL • ${t.cidade.toUpperCase()}`,
      title: `${rivalName} Fora do Mapa!`,
      frames: [
        {
          speaker: rivalName,
          role: `Ex-Rival em ${t.cidade}`,
          avatar: getUniqueAvatar(rivalName, rivalFem ? "f" : "m"),
          location: `${t.nome} • ${t.cidade}`,
          text: `tá bom, patrão, tu venceu a peleia em ${t.bairro}.. com mais de 80% do movimento não sobrou espaço pra mim.\ntô recolhendo meus talões hoje: ${t.nome} agora é 100% da Banca Forte.`,
          mood: "purple",
          sfx: "levelUp",
          cameraMotion: "dramatic",
          voiceGender: rivalFem ? "f" : "m",
          voicePitch: rivalFem ? 1.04 : 0.85,
          voiceRate: 0.98,
          tags: ["#BancaForte", "#Dominio100", cityTag]
        }
      ]
    };
  }

  const falas: Record<"cobrir" | "campanha" | "cupula", { title: string; text: string; speaker: string; avatar: string; gender: "m" | "f" }> = {
    cobrir: {
      title: "Cotação 20x Coberta!",
      speaker: "Chefe da Banca",
      avatar: getUniqueAvatar("chefe"),
      gender: "m",
      text: `querem jogar 20x em ${t.bairro}? a Banca Forte cobre na hora e paga em dinheiro vivo.\nninguém tira cliente nosso em ${t.cidade}.. domínio já subiu pra ${t.dominioPct}%.`
    },
    campanha: {
      title: "Campanha de Rua no Bairro",
      speaker: "Juca Malote",
      avatar: getUniqueAvatar("Juca Malote"),
      gender: "m",
      text: `botei R$ 1.800 na rua em ${t.bairro} hoje, chefe: churrasco na esquina, cartaz novo e cliente voltando pro nosso balcão.\ndomínio em ${t.cidade} já bateu ${t.dominioPct}%.`
    },
    cupula: {
      title: "Arbitragem na Mesa da Cúpula",
      speaker: "Comendador Silveira",
      avatar: getUniqueAvatar("Comendador Silveira"),
      gender: "m",
      text: `bati o martelo na Praça XV: ${rivalName} vai recuar 1 passo em ${t.cidade} hoje.\na palavra da Cúpula vale lei na Região Metropolitana.. domínio subiu pra ${t.dominioPct}%.`
    }
  };

  const f = falas[acao];
  return {
    id: `act_rival_${acao}_${t.id}`,
    chapterTag: `PELEIA EM ${t.cidade.toUpperCase()}`,
    title: f.title,
    frames: [
      {
        speaker: f.speaker,
        role: `Operação Banca Forte • ${t.cidade}`,
        avatar: f.avatar,
        location: `${t.nome} • ${t.bairro}`,
        text: f.text,
        mood: acao === "cupula" ? "purple" : "rival",
        sfx: "stamp",
        cameraMotion: "dramatic",
        voiceGender: f.gender,
        voicePitch: f.speaker === "Comendador Silveira" ? 0.8 : 0.94,
        voiceRate: 1.02,
        tags: ["#BancaForte", "#PeleiaRMPA", cityTag]
      }
    ]
  };
}

/**
 * 6. Cutscene: Compra de Fachada PJ
 */
export function buildFachadaCompradaCutscene(f: Fachada): CutsceneScript {
  return {
    id: `act_fachada_${f.id}`,
    chapterTag: "EMPRESA DE FACHADA • SALDO LIMPO PJ",
    title: `Inauguração: ${f.nome}`,
    frames: [
      {
        speaker: "Chefe da Banca",
        role: "Sócio Proprietário PJ",
        avatar: getUniqueAvatar("chefe"),
        location: `${f.nome} • RMPA`,
        text: `fechamos ${f.nome} por ${fmtR(f.custo)}, tudo no contrato social e nota fiscal em dia.\nagora conseguimos esquentar até ${fmtR(f.cap)} por vez com taxa de ${(f.taxa * 100).toFixed(0)}% e esfriar 10% do calor policial.`,
        mood: "gold",
        sfx: "cash",
        cameraMotion: "zoomIn",
        voiceGender: "m",
        voicePitch: 0.94,
        voiceRate: 1.02,
        tags: ["#BancaForte", "#SaldoLimpoPJ", "#RMPA"]
      }
    ]
  };
}

/**
 * 7. Cutscene: Decisão na Aposta Baleia VIP
 */
export function buildApostaBaleiaCutscene(
  b: ApostaBaleia,
  decisao: "bancar" | "descarregar" | "recusar"
): CutsceneScript {
  const texts = {
    bancar: `bah, patrão, tu bancou ${fmtR(b.valor)} no peito pro ${b.cliente} no ${b.animalNome} (G${String(b.grupo).padStart(2, "0")})!\nse não der na cabeça, entra uma bolada linda.. se bater, paga ${fmtR(b.premioSeBater)} na lata.`,
    descarregar: `jogada de mestre, chefe: descarregamos os ${fmtR(b.valor)} do ${b.cliente} na Cúpula.\nficou ${fmtR(b.valor * 0.18)} limpinhos no bolso da Banca Forte com zero risco no ${b.animalNome}.`,
    recusar: `passamos a vez nos ${fmtR(b.valor)} do ${b.cliente} no ${b.animalNome}.. melhor dormir tranquilo do que arriscar derrame no turno.`
  };

  return {
    id: `act_baleia_${decisao}_${b.id}`,
    chapterTag: "APOSTA BALEIA VIP • NÍVEL 3",
    title: decisao === "bancar" ? "No Peito e na Raça!" : decisao === "descarregar" ? "Lucro Seguro na Descarga" : "Aposta Recusada",
    frames: [
      {
        speaker: "Seu Antônio (Sócio)",
        role: "Mesa de Descarga • Banca Forte",
        avatar: getUniqueAvatar("Seu Antônio (Sócio)"),
        location: "Central da Banca Forte • RMPA",
        text: texts[decisao],
        mood: decisao === "bancar" ? "purple" : "gold",
        sfx: decisao === "descarregar" ? "cash" : "stamp",
        cameraMotion: decisao === "bancar" ? "dramatic" : "zoomIn",
        voiceGender: "m",
        voicePitch: 0.86,
        voiceRate: 1.0,
        tags: ["#ApostaBaleia", "#BancaForte", "#Descarga"]
      }
    ]
  };
}

/**
 * 8. Cutscene: Crise de Imprensa / CPI
 */
export function buildCriseImprensaCutscene(
  crise: CriseImprensa,
  acao: "assessoria" | "social" | "ignorar"
): CutsceneScript {
  const map = {
    assessoria: {
      title: "Nota Oficial e Pressão na Redação",
      mood: "gold" as const,
      text: `soltamos ${fmtR(crise.custoAssessoria)} via assessoria PJ pra abafar a pauta "${crise.titulo}".\na matéria saiu da capa antes do jornal das 19h em Porto Alegre.`
    },
    social: {
      title: "Resposta com Obra Social no Bairro",
      mood: "social" as const,
      text: `em vez de brigar no microfone, botamos ${fmtR(crise.custoObraSocial)} em obra comunitária no bairro.\no povo da Região Metropolitana viu quem entrega resultado de verdade.`
    },
    ignorar: {
      title: "Manchete Correu Solta",
      mood: "danger" as const,
      text: `deixamos a matéria "${crise.titulo}" rodar sem resposta na TV e no rádio..\no calor policial subiu 14% e a delegacia abriu o olho pra Banca Forte.`
    }
  };
  const cfg = map[acao];
  return {
    id: `act_imprensa_${acao}`,
    chapterTag: "IMPRENSA & CPI • PORTO ALEGRE",
    title: cfg.title,
    frames: [
      {
        speaker: "Chefe da Banca",
        role: "Gestão de Crise • Banca Forte",
        avatar: getUniqueAvatar("chefe"),
        location: "Redação & Bastidores • Porto Alegre",
        text: cfg.text,
        mood: cfg.mood,
        sfx: acao === "ignorar" ? "siren" : "radio",
        cameraMotion: acao === "ignorar" ? "shake" : "panRight",
        voiceGender: "m",
        voicePitch: 0.94,
        voiceRate: 1.02,
        tags: ["#ImprensaPOA", "#BancaForte", "#RMPA"]
      }
    ]
  };
}

/**
 * 9. Cutscene: Ação Política / Social Rápida
 */
export function buildAcaoPoliticaCutscene(tipo: "arrego" | "varzea" | "cestas" | "vereador"): CutsceneScript {
  const cfg = {
    arrego: {
      tag: "ACERTO DE RUA • R$ 500",
      title: "Arrego Pago no Sapatinho",
      speaker: "Juca Malote",
      avatar: getUniqueAvatar("Juca Malote"),
      mood: "gold" as const,
      text: "entreguei os R$ 500 na esquina certa, patrão.. a ronda deu meia-volta e baixou 25% do calor no eixo.\npor hoje a Banca Forte roda tranquila na Região Metropolitana.",
      tags: ["#BancaForte", "#Bastidores", "#RMPA"]
    },
    varzea: {
      tag: "ESPORTE DE BAIRRO • R$ 1.200",
      title: "Fardamento Novo na Várzea",
      speaker: "Seu Antônio (Sócio)",
      avatar: getUniqueAvatar("Seu Antônio (Sócio)"),
      mood: "social" as const,
      text: "entregamos 22 camisas, chuteira e bola pro time do bairro por R$ 1.200.\ndomingo na beira do campo a torcida inteira vai estar com a Banca Forte (+12 Comunidade).",
      tags: ["#FutebolDeVarzea", "#BancaForte", "#Comunidade"]
    },
    cestas: {
      tag: "AÇÃO SOCIAL PJ • R$ 2.500",
      title: "Mutirão de Cestas Básicas",
      speaker: "Companheiro Cláudio",
      avatar: getUniqueAvatar("com_mnlm_1"),
      mood: "social" as const,
      text: "chegaram os R$ 2.500 em cestas básicas no salão do bairro, patrão.. ninguém dorme sem janta hoje.\na comunidade segura o respeito (+20 Comunidade e -10% Calor).",
      tags: ["#CestasBasicas", "#Solidariedade", "#RMPA"]
    },
    vereador: {
      tag: "ARTICULAÇÃO MUNICIPAL • R$ 8.000",
      title: "Blindagem na Câmara Municipal",
      speaker: "Chefe da Banca",
      avatar: getUniqueAvatar("chefe"),
      mood: "purple" as const,
      text: "almoço fechado perto da Câmara com R$ 8.000 limpos da conta PJ.\no telefone parou de tocar na delegacia e o calor despencou 40% em toda a Grande Porto Alegre.",
      tags: ["#Articulacao", "#PortoAlegre", "#BancaForte"]
    }
  }[tipo];

  return {
    id: `act_pol_${tipo}`,
    chapterTag: cfg.tag,
    title: cfg.title,
    frames: [
      {
        speaker: cfg.speaker,
        role: "Rede Banca Forte • RMPA",
        avatar: cfg.avatar,
        location: "Região Metropolitana de Porto Alegre",
        text: cfg.text,
        mood: cfg.mood,
        sfx: "cash",
        cameraMotion: "zoomIn",
        voiceGender: "m",
        voicePitch: cfg.speaker === "Juca Malote" ? 1.04 : 0.9,
        voiceRate: 1.02,
        tags: cfg.tags
      }
    ]
  };
}

/**
 * 10. Cutscene: Auditoria de Talão de Apontador
 */
export function buildAuditoriaCutscene(st: StaffMember, fraude: boolean): CutsceneScript {
  const fem = isFemaleName(st.nome);
  return {
    id: `act_audit_${st.id}`,
    chapterTag: fraude ? "AUDITORIA • FRAUDE NO TALÃO!" : "AUDITORIA • CAIXA LIMPO",
    title: fraude ? `Mão Leve Pega: ${st.nome}` : `Talão Conferido: ${st.nome}`,
    frames: [
      {
        speaker: st.nome,
        role: `${st.cargo} • Banca Forte`,
        avatar: st.avatar,
        location: "Conferência de Talões • RMPA",
        text: fraude
          ? `bah, patrão, me pegou no pulo.. juro que foi só um aperto em casa essa semana.\ntô devolvendo R$ 450 na mesa agora e nunca mais encosto 1 real do caixa da Banca Forte.`
          : `pode conferir folha por folha, chefe: meus talões tão batendo no centavo.\nna Banca Forte eu trabalho direito e com palavra honrada (+8 Lealdade).`,
        mood: fraude ? "danger" : "social",
        sfx: fraude ? "alert" : "stamp",
        cameraMotion: fraude ? "shake" : "zoomIn",
        voiceGender: fem ? "f" : "m",
        voicePitch: fem ? 1.07 : 0.92,
        voiceRate: 1.03,
        tags: ["#Auditoria", "#BancaForte", "#Equipe"]
      }
    ]
  };
}

/**
 * 11. Cutscene: Contratação de Novo Apontador / Motoboy
 */
export function buildContratacaoCutscene(cand: StaffMember, pontoNome: string): CutsceneScript {
  const fem = isFemaleName(cand.nome);
  const isMoto = cand.cargo === "Motoboy";
  return {
    id: `act_hire_${cand.id}`,
    chapterTag: `NOVA CONTRATAÇÃO • ${cand.cargo.toUpperCase()}`,
    title: `${cand.nome} na Equipe`,
    frames: [
      {
        speaker: cand.nome,
        role: `${isMoto ? "Motoboy de Rota" : "Apontador"} • ${cand.traco.nome}`,
        avatar: cand.avatar,
        location: isMoto ? "Rotas BR-116 e Trensurb" : pontoNome,
        text: isMoto
          ? `fechado, patrão: tô de tanque cheio e capacete pronto pros 3 turnos na Região Metropolitana.\nnenhum malote da Banca Forte atrasa na minha mão.`
          : `bah, obrigado pela confiança, chefe.. já tô com a caneta na mão em ${pontoNome}.\nvou puxar movimento todo turno (lábia ${cand.labia}, lealdade ${cand.lealdade}).`,
        mood: "gold",
        sfx: "stamp",
        cameraMotion: "zoomIn",
        voiceGender: fem ? "f" : "m",
        voicePitch: fem ? 1.06 : 0.93,
        voiceRate: 1.03,
        tags: ["#Equipe", "#BancaForte", "#RMPA"]
      }
    ]
  };
}

/**
 * 12. Cutscene: Instalação de Maquininha POS 4G
 */
export function buildUpgradePosCutscene(t: Territorio, custo: number): CutsceneScript {
  return {
    id: `act_pos_${t.id}`,
    chapterTag: "TECNOLOGIA POS 4G • UPGRADE",
    title: `Maquininha 4G em ${t.cidade}`,
    frames: [
      {
        speaker: "Juca Malote",
        role: "Logística • Banca Forte",
        avatar: getUniqueAvatar("Juca Malote"),
        location: `${t.nome} • ${t.bairro}`,
        text: `chegaram as maquininhas POS 4G em ${t.nome} (${fmtR(custo)}), chefe.\nsem fila no papel carbono: o volume sobe 28% e a comissão cai pra 15% em ${t.cidade}.`,
        mood: "gold",
        sfx: "cash",
        cameraMotion: "panRight",
        voiceGender: "m",
        voicePitch: 1.04,
        voiceRate: 1.04,
        tags: ["#POS4G", "#BancaForte", "#RMPA"]
      }
    ]
  };
}

/**
 * 13. Cutscene: Ações da Mesa da Cúpula (Fundo Mútuo / Arbitragem)
 */
export function buildCupulaAcaoCutscene(tipo: "fundo" | "arbitragem"): CutsceneScript {
  return {
    id: `act_cupula_${tipo}`,
    chapterTag: "MESA DA CÚPULA • PRAÇA XV",
    title: tipo === "fundo" ? "Aporte no Fundo de Compensação" : "Ordem da Mesa da Cúpula",
    frames: [
      {
        speaker: "Comendador Silveira",
        role: "Decano da Cúpula • Porto Alegre",
        avatar: getUniqueAvatar("Comendador Silveira"),
        location: "Salão Reservado • Praça XV, Porto Alegre",
        text: tipo === "fundo"
          ? "bonito de ver, gurizão: R$ 5.000 depositados no Fundo de Compensação da Mesa.\nteu prestígio subiu 15 pontos e a turma toda respeita a Banca Forte em Porto Alegre."
          : "canetada dada aqui na Praça XV: mandei os rivais baixarem a bola nos teus bairros.\na Banca Forte ganhou 12 pontos de credibilidade na Região Metropolitana.",
        mood: "purple",
        sfx: tipo === "fundo" ? "cash" : "stamp",
        cameraMotion: "dramatic",
        voiceGender: "m",
        voicePitch: 0.8,
        voiceRate: 0.96,
        tags: ["#MesaDaCupula", "#PracaXV", "#BancaForte"]
      }
    ]
  };
}

/**
 * 14. Cutscene Automática: Alerta Crítico quando Investigação passa de 80%
 */
export function buildInvestigacao80Cutscene(aut: Autoridade): CutsceneScript {
  const fem = isFemaleName(aut.nome);
  const pct = Math.round(aut.investigacao);
  return {
    id: `inv80_${aut.id}`,
    chapterTag: `ALERTA VERMELHO • INQUÉRITO EM ${pct}%`,
    title: "Operação Quase na Rua!",
    frames: [
      {
        speaker: aut.nome,
        role: `${aut.cargo} • ${aut.eixoNome}`,
        avatar: getUniqueAvatar(aut.id, fem ? "f" : "m"),
        location: `Sala de Inteligência • ${aut.eixoNome}`,
        text: `o inquérito contra a Banca Forte bateu ${pct}% em ${aut.eixoNome}.. já temos escuta e mapa de calor prontos.\nfalta só 1 assinatura pro mandado baixar nos teus pontos e recolher o caixa.`,
        mood: "danger",
        sfx: "siren",
        cameraMotion: "shake",
        voiceGender: fem ? "f" : "m",
        voicePitch: fem ? 1.07 : 0.84,
        voiceRate: 1.04,
        tags: ["#Alerta80", "#Inquerito", "#BancaForte"]
      },
      {
        speaker: "Juca Malote",
        role: "Olheiro da BR-116",
        avatar: getUniqueAvatar("Juca Malote"),
        location: `Aviso Urgente • ${aut.eixoNome}`,
        text: `bah, patrão, corre pra aba Poder & Polícia antes de bater 100%!\nou tu acerta o presente certo com ${aut.nome}, ou manda esfriar os pontos de ${aut.eixoNome} hoje mesmo.`,
        mood: "police",
        sfx: "tension",
        cameraMotion: "dramatic",
        voiceGender: "m",
        voicePitch: 1.05,
        voiceRate: 1.07,
        tags: ["#Urgente", "#BR116", "#RMPA"]
      }
    ]
  };
}

/**
 * 15. Cutscene: Convencer Comércio Local (Padaria / Lancheria / Mini Mercado) a abrir ponto
 */
export function buildConvencerComercioCutscene(t: Territorio, c: ComercioPonto): CutsceneScript {
  const cityTag = "#" + t.cidade.replace(/[^A-Za-zÀ-ÿ0-9]/g, "");
  return {
    id: `act_comercio_${c.id}`,
    chapterTag: `COMÉRCIO PARCEIRO • ${t.cidade.toUpperCase()}`,
    title: `${c.nome} Fechou com a Banca!`,
    frames: [
      {
        speaker: "Seu Antônio (Sócio)",
        role: "Expansão de Rua • Banca Forte",
        avatar: getUniqueAvatar("Seu Antônio (Sócio)"),
        location: `${c.nome} • Bairro ${t.bairro}, ${t.cidade}`,
        text: `bah, o respeito que tu construiu na comunidade abriu a porta: ${c.dono} topou botar o bloquinho da Banca Forte no balcão de ${c.nome}.\nmais ${fmtR(c.bonusVol)} de movimento por dia em ${t.cidade}.. negócio de confiança.`,
        mood: "gold",
        sfx: "cash",
        cameraMotion: "zoomIn",
        voiceGender: "m",
        voicePitch: 0.86,
        voiceRate: 1.0,
        tags: ["#BancaForte", "#ComercioLocal", cityTag]
      }
    ]
  };
}

/**
 * 16. Cutscene: Pedido de Ajuda FORA do seu território -> Rival alerta + Perda no Conselho de Bancas
 */
export function buildIntromissaoTerritorioCutscene(
  pedido: PedidoComunidade,
  rivalNome: string,
  perdaConselho: number
): CutsceneScript {
  const rivalFem = isFemaleName(rivalNome);
  const cityTag = "#" + pedido.municipio.replace(/[^A-Za-zÀ-ÿ0-9]/g, "");
  return {
    id: `act_intromissao_${pedido.id}`,
    chapterTag: `CONSELHO DE BANCAS • ÁREA DE CONCORRENTE`,
    title: `${rivalNome} Chiou no Conselho!`,
    frames: [
      {
        speaker: rivalNome,
        role: `Banca Concorrente • ${pedido.municipio}`,
        avatar: getUniqueAvatar(rivalNome, rivalFem ? "f" : "m"),
        location: `Território de ${pedido.municipio} • Bairro ${pedido.bairro}`,
        text: `bah, que história é essa da Banca Forte bancando ação social em ${pedido.bairro} se tu nem tem ponto em ${pedido.municipio}?\njá levei a queixa pro Conselho de Bancas.. tu perdeu ${perdaConselho} pontos na Cúpula e chamou minha atenção na rua.`,
        mood: "rival",
        sfx: "tension",
        cameraMotion: "shake",
        voiceGender: rivalFem ? "f" : "m",
        voicePitch: rivalFem ? 1.04 : 0.84,
        voiceRate: 1.03,
        tags: ["#ConselhoDeBancas", "#Concorrente", cityTag]
      }
    ]
  };
}
