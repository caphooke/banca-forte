import { ANIMAIS } from "../data/animais";
import {
  AUTORIDADES_INIT,
  CANDIDATOS_ELEICAO,
  NIVEIS_CAMPANHA,
  PRESENTES_AUTORIDADE
} from "../data/sistemas_avancados";
import type {
  AlertaJogo,
  ApostaBaleia,
  Autoridade,
  EixoPolicial,
  GameState,
  NivelCampanhaInfo,
  PresenteAutoridade,
  StaffMember,
  Territorio
} from "../types/game";

function clone<T>(o: T): T {
  return JSON.parse(JSON.stringify(o));
}

function r2(v: number): number {
  return Math.round((Number(v) || 0) * 100) / 100;
}

export function fmt(v: number): string {
  return Number(v || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

const EIXO_POLICIAL_MAP: Record<string, EixoPolicial> = {
  novohamburgo: "sinos",
  saoleo: "sinos",
  sapucaia: "sinos",
  esteio: "canoas",
  canoas: "canoas",
  gravatai: "gravatai",
  alvorada: "gravatai",
  zonanorte: "poa",
  centro_poa: "poa"
};

export type LedgerFn = (tipo: string, descricao: string, deltaVivo: number, deltaLimpo: number) => void;
export type LoyaltyFn = (st: StaffMember) => number;

export function initSistemasState(s: GameState): void {
  if (!s.nivelCampanha) s.nivelCampanha = 1;
  if (!Array.isArray(s.autoridades) || s.autoridades.length === 0) {
    s.autoridades = clone(AUTORIDADES_INIT);
  }
  if (!s.eleicoes) {
    s.eleicoes = {
      proximoDia: Math.max(30, Math.ceil((s.dia || 1) / 30) * 30),
      investimentos: {},
      eleitos: [],
      ultimoResultado: null
    };
  }
  if (!Array.isArray(s.conquistas)) s.conquistas = [];
  if (!Array.isArray(s.cutscenesVistas)) s.cutscenesVistas = [];
  if (!s.bairrosProtegidos) s.bairrosProtegidos = {};
  if (typeof s.apostaBaleiaAtual === "undefined") s.apostaBaleiaAtual = null;
  if (typeof s.baleiaBancadaTurno === "undefined") s.baleiaBancadaTurno = null;
  if (typeof s.criseImprensaAtual === "undefined") s.criseImprensaAtual = null;

  (s.territorios || []).forEach(t => {
    t.eixoPolicial = EIXO_POLICIAL_MAP[t.id] || "sinos";
    if (typeof t.calorLocal !== "number") t.calorLocal = t.calor || 10;
    if (typeof t.esfriandoTurnos !== "number") t.esfriandoTurnos = 0;
    if (typeof t.interditadoTurnos !== "number") t.interditadoTurnos = 0;
    if (typeof t.guerraCotacaoTurnos !== "number") t.guerraCotacaoTurnos = 0;
    if (typeof t.cobrindoCotacao !== "boolean") t.cobrindoCotacao = false;
    if (typeof t.rivalExpulso !== "boolean") t.rivalExpulso = false;
    if (typeof t.dominioPct !== "number") {
      t.dominioPct = t.owned ? (t.rival && !t.rivalExpulso ? 55 : 100) : 0;
    }
  });
}

export function desbloquearConquista(s: GameState, id: string): boolean {
  if (!Array.isArray(s.conquistas)) s.conquistas = [];
  if (!s.conquistas.includes(id)) {
    s.conquistas.push(id);
    return true;
  }
  return false;
}

export function verificarConquistas(s: GameState): void {
  const pontos = s.territorios.filter(t => t.owned).length;
  if (s.nivelCampanha >= 2) desbloquearConquista(s, "ach_lvl2");
  if (s.nivelCampanha >= 3) desbloquearConquista(s, "ach_lvl3");
  if (s.nivelCampanha >= 4) desbloquearConquista(s, "ach_lvl4");
  if (s.comunidade >= 75) desbloquearConquista(s, "ach_padrinho");
  if (s.territorios.some(t => t.id === "centro_poa" && t.owned)) desbloquearConquista(s, "ach_mercado");
  if (pontos >= s.territorios.length) desbloquearConquista(s, "ach_imperio");
}

export function verificarNivelCampanha(s: GameState): { subiu: boolean; novoNivel: number; info?: NivelCampanhaInfo; pontosSkillGanhos: number } {
  initSistemasState(s);
  const pontos = s.territorios.filter(t => t.owned).length;
  const pat = s.caixaVivo + s.saldoLimpo;
  const nivelAntes = s.nivelCampanha;

  if (s.nivelCampanha < 2 && (pontos >= 2 || pat >= 10000 || s.dia >= 7)) s.nivelCampanha = 2;
  if (s.nivelCampanha < 3 && (pontos >= 3 || pat >= 25000 || s.membroCupula)) s.nivelCampanha = 3;
  if (s.nivelCampanha < 4 && (pontos >= 5 || pat >= 80000)) s.nivelCampanha = 4;

  verificarConquistas(s);

  if (s.nivelCampanha > nivelAntes) {
    const pontosSkillGanhos = (s.nivelCampanha - nivelAntes) * 3;
    if (s.perfil) {
      s.perfil.pontosSkill = (s.perfil.pontosSkill || 0) + pontosSkillGanhos;
    }
    const info = NIVEIS_CAMPANHA.find(n => n.nivel === s.nivelCampanha);
    return { subiu: true, novoNivel: s.nivelCampanha, info, pontosSkillGanhos };
  }
  return { subiu: false, novoNivel: s.nivelCampanha, pontosSkillGanhos: 0 };
}

export function isFederalSabado(s: GameState): boolean {
  return s.nivelCampanha >= 3 && s.dia > 0 && s.dia % 7 === 0 && s.turnoIdx === 2;
}

export function getFaseInvestigacao(val: number): { fase: number; nome: string; tone: "green" | "amber" | "red"; desc: string } {
  const v = Math.round(val || 0);
  if (v >= 85) return { fase: 3, nome: "Escutas & Quebra de Sigilo", tone: "red", desc: "Risco iminente de operação! Boca Aberta acelera o inquérito." };
  if (v >= 65) return { fase: 2, nome: "Inquérito Aberto", tone: "amber", desc: "Delegado abriu inquérito formal. Negocie um presente ou esfrie o ponto." };
  if (v >= 40) return { fase: 1, nome: "Campana no Bairro", tone: "amber", desc: "Viaturas rondando o eixo (-15% movimento nos pontos locais)." };
  return { fase: 0, nome: "Monitoramento", tone: "green", desc: "Sem inquérito ativo neste eixo." };
}

export function esfriarPonto(s: GameState, territorioId: string): boolean {
  const t = s.territorios.find(x => x.id === territorioId && x.owned);
  if (!t || (t.esfriandoTurnos || 0) > 0 || (t.interditadoTurnos || 0) > 0) return false;
  t.esfriandoTurnos = 6;
  t.calorLocal = Math.max(8, Number(((t.calorLocal || t.calor) - 15).toFixed(1)));
  return true;
}

export function convencerComercio(
  s: GameState,
  territorioId: string,
  comercioId: string,
  registrarMovimentoCaixa: LedgerFn
): { ok: boolean; msg: string; comercio?: Territorio["comercios"][number]; territorio?: Territorio } {
  const t = s.territorios.find(x => x.id === territorioId && x.owned);
  if (!t) return { ok: false, msg: "Você precisa abrir o ponto neste território primeiro." };
  const c = (t.comercios || []).find(x => x.id === comercioId);
  if (!c) return { ok: false, msg: "Comércio não encontrado." };
  if (c.convencido) return { ok: false, msg: `${c.nome} já opera com a Banca Forte.` };
  if (s.comunidade < c.comunidadeMin) {
    return {
      ok: false,
      msg: `Falta apoio comunitário! ${c.dono} (${c.nome}) exige pelo menos ${c.comunidadeMin}/100 de Comunidade (atual: ${Math.round(s.comunidade)}).`
    };
  }
  let dv = 0;
  let dl = 0;
  if (s.caixaVivo >= c.custoAcerto) {
    s.caixaVivo = r2(s.caixaVivo - c.custoAcerto);
    dv = -c.custoAcerto;
  } else if (s.saldoLimpo >= c.custoAcerto) {
    s.saldoLimpo = r2(s.saldoLimpo - c.custoAcerto);
    dl = -c.custoAcerto;
  } else {
    return { ok: false, msg: `Saldo insuficiente para montar o ponto em ${c.nome} (${fmt(c.custoAcerto)}).` };
  }

  c.convencido = true;
  s.credibilidade = Math.min(100, Number((s.credibilidade + 2).toFixed(1)));
  s.statsBanca.gastosExpansao = r2(s.statsBanca.gastosExpansao + c.custoAcerto);
  registrarMovimentoCaixa("expansao", `Novo ponto comercial convencido: ${c.nome} (${t.cidade})`, dv, dl);
  return {
    ok: true,
    msg: `${c.dono} aceitou! ${c.nome} agora recebe apostas da Banca Forte (+${fmt(c.bonusVol)}/dia)!`,
    comercio: c,
    territorio: t
  };
}

export function processarCalorEInvestigacoes(
  s: GameState,
  modoLote: boolean,
  registrarMovimentoCaixa: LedgerFn
): AlertaJogo[] {
  initSistemasState(s);
  const alertas: AlertaJogo[] = [];
  const bocaAbertaCount = s.staff.filter(st => st.traco.nome === "Boca Aberta").length;
  const discretoCount = s.staff.filter(st => st.traco.nome === "Discreto").length;

  s.territorios.forEach(t => {
    if (!t.owned) return;
    if ((t.interditadoTurnos || 0) > 0) {
      t.interditadoTurnos = (t.interditadoTurnos || 0) - 1;
      t.calorLocal = Math.max(10, Number(((t.calorLocal || 10) - 6).toFixed(1)));
      return;
    }
    if ((t.esfriandoTurnos || 0) > 0) {
      t.esfriandoTurnos = (t.esfriandoTurnos || 0) - 1;
      t.calorLocal = Math.max(8, Number(((t.calorLocal || 10) - 8.5).toFixed(1)));
      return;
    }

    const escudoCom = (s.bairrosProtegidos[t.municipioId] || 0) * 0.6;
    const aliadoEleito = (s.eleicoes.eleitos || []).includes(t.eixoPolicial || "sinos");
    const malandragemRed = Math.max(0.6, 1 - Math.max(0, (s.perfil?.skills?.malandragem || 1) - 1) * 0.045);
    const baseDelta = 1.4 + t.tier * 0.55 + bocaAbertaCount * 1.0 - discretoCount * 0.8 - escudoCom;
    const finalDelta = Math.max(0.25, (aliadoEleito ? baseDelta * 0.65 : baseDelta) * malandragemRed);
    t.calorLocal = Math.min(100, Number(((t.calorLocal || t.calor) + finalDelta).toFixed(1)));
  });

  const ativos = s.territorios.filter(t => t.owned);
  if (ativos.length > 0 && s.nivelCampanha >= 2) {
    const avgLocal = ativos.reduce((a, t) => a + (t.calorLocal || t.calor), 0) / ativos.length;
    s.calor = Number(Math.min(100, Math.max(0, s.calor * 0.6 + avgLocal * 0.4)).toFixed(1));
  }

  if (s.nivelCampanha < 2) return alertas;

  s.autoridades.forEach(aut => {
    const ptsEixo = s.territorios.filter(
      t => t.owned && t.eixoPolicial === aut.eixo && (t.esfriandoTurnos || 0) === 0 && (t.interditadoTurnos || 0) === 0
    );

    if (aut.neutroTurnos > 0) {
      aut.neutroTurnos--;
      aut.investigacao = Math.max(0, Number((aut.investigacao - 4.5).toFixed(1)));
      aut.status = `Trégua (${aut.neutroTurnos}t)`;
      return;
    }

    if (ptsEixo.length === 0) {
      aut.investigacao = Math.max(0, Number((aut.investigacao - 2.5).toFixed(1)));
      aut.status = aut.investigacao >= 40 ? "Em Espera" : "Tranquilo";
      return;
    }

    const maxCalorEixo = Math.max(...ptsEixo.map(t => t.calorLocal || t.calor));
    const aliadoEleito = (s.eleicoes.eleitos || []).includes(aut.eixo);
    if (maxCalorEixo >= 38) {
      let ganho = (maxCalorEixo - 30) * 0.14 + aut.integridade / 120 + bocaAbertaCount * 0.8;
      if (aliadoEleito) ganho *= 0.6;
      if (modoLote) ganho *= 0.68;
      aut.investigacao = Math.min(100, Number((aut.investigacao + ganho).toFixed(1)));
    } else {
      aut.investigacao = Math.max(0, Number((aut.investigacao - 1.5).toFixed(1)));
    }

    aut.status = getFaseInvestigacao(aut.investigacao).nome;

    if (aut.investigacao < 60) {
      aut.alerta80Disparado = false;
    }

    if (aut.investigacao >= 80 && aut.investigacao < 100 && !aut.alerta80Disparado) {
      aut.alerta80Disparado = true;
      alertas.push({
        tipo: "police",
        titulo: `🚨 Investigação em ${Math.round(aut.investigacao)}%: ${aut.nome}!`,
        msg: `O inquérito em ${aut.eixoNome} passou de 80%! Negocie um presente ou esfrie o ponto agora antes da operação.`,
        cutsceneId: `inv80_${aut.id}`,
        autoridadeId: aut.id
      });
    }

    if (aut.investigacao >= 100) {
      aut.alerta80Disparado = false;
      const alvo = [...ptsEixo].sort((a, b) => (b.calorLocal || 0) - (a.calorLocal || 0))[0];
      const multa = r2(Math.min(Math.max(800, s.caixaVivo * 0.18), 4500));
      if (s.caixaVivo >= multa) {
        s.caixaVivo = r2(s.caixaVivo - multa);
        registrarMovimentoCaixa("policia", `Operação de ${aut.nome} em ${alvo.cidade}`, -multa, 0);
      }
      s.statsBanca.multasPoliciaisTotal = r2(s.statsBanca.multasPoliciaisTotal + multa);
      s.statsBanca.batidasTotal += 1;
      alvo.interditadoTurnos = 6;
      alvo.calorLocal = 25;
      aut.investigacao = 30;
      aut.status = "Pós-Operação";
      s.credibilidade = Math.max(10, Number((s.credibilidade - 8).toFixed(1)));
      alertas.push({
        tipo: "police",
        titulo: `Operação de ${aut.nome}!`,
        msg: `Inquérito atingiu 100% em ${alvo.cidade}! Ponto interditado por 6 turnos e ${fmt(multa)} apreendidos.`,
        cutsceneId: "operacao_policial"
      });
    }
  });

  return alertas;
}

export function investigarAutoridade(
  s: GameState,
  autId: string,
  registrarMovimentoCaixa: LedgerFn
): { ok: boolean; msg: string } {
  const aut = s.autoridades.find(a => a.id === autId);
  if (!aut || aut.descoberto) return { ok: false, msg: "Autoridade já investigada." };
  if (s.caixaVivo < 400) return { ok: false, msg: "Caixa vivo insuficiente (R$ 400)." };

  s.caixaVivo = r2(s.caixaVivo - 400);
  s.statsBanca.gastosPolitica = r2(s.statsBanca.gastosPolitica + 400);
  aut.descoberto = true;
  registrarMovimentoCaixa("politica", `Inteligência de rua sobre ${aut.nome}`, -400, 0);
  return { ok: true, msg: `Dossiê levantado sobre ${aut.nome}! Ponto fraco revelado.` };
}

export function calcularCustoPresente(
  s: GameState,
  aut: Autoridade,
  pres: PresenteAutoridade
): { custo: number; descontoMotivo: string | null } {
  let custo = pres.custoBase;
  let descontoMotivo: string | null = null;

  if (pres.id === "envelope") {
    custo = Math.round(pres.custoBase * (1 + (aut.vezesPago || 0) * 0.25));
  }
  if (pres.fachadaId && pres.custoFachada) {
    if (s.fachadas.some(f => f.id === pres.fachadaId && f.owned)) {
      custo = pres.custoFachada;
      descontoMotivo = "Desconto da sua Fachada!";
    }
  }
  if (pres.id === "transferencia_politica" && pres.custoComAliado) {
    if ((s.eleicoes.eleitos || []).includes(aut.eixo)) {
      custo = pres.custoComAliado;
      descontoMotivo = "Aliado eleito no eixo!";
    }
  }
  return { custo, descontoMotivo };
}

export function negociarAutoridade(
  s: GameState,
  autId: string,
  presenteId: string,
  registrarMovimentoCaixa: LedgerFn
): { ok: boolean; backfire?: boolean; acertouDesejo?: boolean; msg: string } {
  const aut = s.autoridades.find(a => a.id === autId);
  const pres = PRESENTES_AUTORIDADE.find(p => p.id === presenteId);
  if (!aut || !pres) return { ok: false, msg: "Operação inválida." };

  const { custo } = calcularCustoPresente(s, aut, pres);
  const aceita = pres.aceitoPor.includes(aut.perfil);

  if (!aceita) {
    const isLinhaDura = aut.perfil === "linha_dura";
    const penaCalor = isLinhaDura ? 26 : 18;
    const penaInv = isLinhaDura ? 25 : 18;
    aut.investigacao = Math.min(98, Number((aut.investigacao + penaInv).toFixed(1)));
    s.calor = Math.min(100, Number((s.calor + penaCalor).toFixed(1)));
    s.territorios.filter(t => t.owned && t.eixoPolicial === aut.eixo).forEach(t => {
      t.calorLocal = Math.min(100, Number(((t.calorLocal || t.calor) + penaCalor).toFixed(1)));
    });
    s.credibilidade = Math.max(10, Number((s.credibilidade - (isLinhaDura ? 8 : 3)).toFixed(1)));
    aut.descoberto = true;
    return {
      ok: false,
      backfire: true,
      msg: isLinhaDura
        ? `ESCÂNDALO! ${aut.nome} é Linha-Dura e recusou "${pres.nome}"! (+${penaCalor}% Calor, +${penaInv}% Inquérito). Tente Transferência Política ou Casa no Litoral!`
        : `${aut.nome} se ofendeu com "${pres.nome}"! Ele não aceita dinheiro direto (+${penaCalor}% Calor, +${penaInv}% Inquérito). Descubra o presente certo!`
    };
  }

  let deltaVivo = 0;
  let deltaLimpo = 0;
  let usouVivoRastro = false;

  if (pres.moeda === "vivo") {
    if (s.caixaVivo < custo) return { ok: false, msg: `Caixa Vivo insuficiente (${fmt(custo)}).` };
    s.caixaVivo = r2(s.caixaVivo - custo);
    deltaVivo = -custo;
  } else if (pres.moeda === "limpo") {
    if (s.saldoLimpo < custo) return { ok: false, msg: `Requer ${fmt(custo)} em Saldo Limpo (PJ). Esquente caixa via Fachadas!` };
    s.saldoLimpo = r2(s.saldoLimpo - custo);
    deltaLimpo = -custo;
  } else {
    if (s.saldoLimpo >= custo) {
      s.saldoLimpo = r2(s.saldoLimpo - custo);
      deltaLimpo = -custo;
    } else if (s.caixaVivo >= custo) {
      s.caixaVivo = r2(s.caixaVivo - custo);
      deltaVivo = -custo;
      usouVivoRastro = true;
    } else {
      return { ok: false, msg: `Saldo insuficiente (${fmt(custo)} em Saldo Limpo ou Caixa Vivo).` };
    }
  }

  const acertouDesejo = aut.desejoOculto === pres.id;
  const bonusMult = acertouDesejo ? 1.4 : 1.0;
  const redInv = Math.round(pres.reducaoInv * bonusMult);
  const redCalor = Math.round(pres.reducaoCalor * bonusMult) - (usouVivoRastro ? 8 : 0);
  const tregua = Math.round(pres.turnosTregua * bonusMult);

  aut.investigacao = Math.max(0, Number((aut.investigacao - redInv).toFixed(1)));
  aut.neutroTurnos = Math.max(aut.neutroTurnos, tregua);
  aut.vezesPago = (aut.vezesPago || 0) + 1;
  aut.descoberto = true;
  aut.status = `Trégua (${aut.neutroTurnos}t)`;

  s.calor = Math.max(0, Number((s.calor - Math.max(5, redCalor * 0.5)).toFixed(1)));
  s.territorios.filter(t => t.owned && t.eixoPolicial === aut.eixo).forEach(t => {
    t.calorLocal = Math.max(5, Number(((t.calorLocal || t.calor) - Math.max(8, redCalor)).toFixed(1)));
  });

  s.statsBanca.gastosPolitica = r2(s.statsBanca.gastosPolitica + custo);
  registrarMovimentoCaixa("politica", `${pres.nome} para ${aut.nome}${acertouDesejo ? " (Na Mosca!)" : ""}`, deltaVivo, deltaLimpo);

  if (acertouDesejo && aut.perfil !== "corrupto") {
    desbloquearConquista(s, "ach_preco");
  }

  return {
    ok: true,
    acertouDesejo,
    msg: acertouDesejo
      ? `NA MOSCA! ${aut.nome} adorou "${pres.nome}"! Inquérito zerado e trégua de ${tregua} turnos.${usouVivoRastro ? " (Pequeno rastro por usar Caixa Vivo)" : ""}`
      : `Acordo fechado com ${aut.nome} via "${pres.nome}" (-${redInv}% Inquérito, ${tregua} turnos de trégua).`
  };
}

export function processarAcoesRivais(s: GameState, modoLote: boolean, getLealdadeEfetiva: LoyaltyFn): AlertaJogo[] {
  if (s.nivelCampanha < 3) return [];
  const alertas: AlertaJogo[] = [];
  const disputados = s.territorios.filter(t => t.owned && t.rival && !t.rivalExpulso && (t.interditadoTurnos || 0) === 0);

  disputados.forEach(t => {
    const escudoCom = s.bairrosProtegidos[t.municipioId] || 0;
    if ((t.guerraCotacaoTurnos || 0) > 0) {
      t.guerraCotacaoTurnos = (t.guerraCotacaoTurnos || 0) - 1;
      if (t.cobrindoCotacao) {
        t.dominioPct = Math.min(100, (t.dominioPct || 55) + 6);
      } else {
        t.dominioPct = Math.max(20, (t.dominioPct || 55) - Math.max(2, 6 - escudoCom));
      }
      if (t.guerraCotacaoTurnos === 0) t.cobrindoCotacao = false;
    } else if (s.comunidade >= 55 && (t.dominioPct || 55) < 100) {
      t.dominioPct = Math.min(100, (t.dominioPct || 55) + 1);
    }
  });

  if (disputados.length > 0 && Math.random() < (modoLote ? 0.06 : 0.18)) {
    const alvo = disputados[Math.floor(Math.random() * disputados.length)];
    const roll = Math.random();
    if (roll < 0.45 && (alvo.guerraCotacaoTurnos || 0) === 0) {
      alvo.guerraCotacaoTurnos = 6;
      alvo.cobrindoCotacao = false;
      alertas.push({
        tipo: "police",
        titulo: `Guerra de Cotação em ${alvo.cidade}!`,
        msg: `${alvo.rival} subiu o Grupo Seco para 20x em ${alvo.bairro}! Cubra a oferta ou contra-ataque na aba Poder & Polícia.`
      });
    } else if (roll < 0.78) {
      alvo.calorLocal = Math.min(100, Number(((alvo.calorLocal || alvo.calor) + 14).toFixed(1)));
      alertas.push({
        tipo: "police",
        titulo: `Denúncia Anônima de ${alvo.rival}`,
        msg: `Rival soprou dica anônima sobre seu ponto em ${alvo.cidade} (+14% Calor Local).`
      });
    } else {
      const alvosStaff = s.staff.filter(st => st.cargo === "Cambista" && st.id !== "st_init" && getLealdadeEfetiva(st) < 70);
      if (alvosStaff.length > 0) {
        const st = alvosStaff[Math.floor(Math.random() * alvosStaff.length)];
        st.salarioTurno = Math.min(180, st.salarioTurno + 15);
        alertas.push({
          tipo: "news",
          titulo: `Aliciamento de ${alvo.rival}!`,
          msg: `${alvo.rival} tentou levar ${st.nome}. Para segurá-lo, o salário subiu +R$ 15/turno.`
        });
      }
    }
  }
  return alertas;
}

export function contraAtacarRival(
  s: GameState,
  territorioId: string,
  acao: "cobrir" | "campanha" | "cupula" | "expulsar",
  registrarMovimentoCaixa: LedgerFn
): { ok: boolean; msg: string } {
  const t = s.territorios.find(x => x.id === territorioId && x.owned && x.rival && !x.rivalExpulso);
  if (!t) return { ok: false, msg: "Território sem disputa ativa." };

  if (acao === "cobrir") {
    if ((t.guerraCotacaoTurnos || 0) <= 0) return { ok: false, msg: "Não há guerra de cotação ativa aqui." };
    t.cobrindoCotacao = true;
    t.dominioPct = Math.min(100, (t.dominioPct || 55) + 10);
    return { ok: true, msg: `Você cobriu a cotação de ${t.rival} em ${t.cidade}! Domínio +10%.` };
  }

  if (acao === "campanha") {
    const custo = 1800;
    if (s.caixaVivo < custo && s.saldoLimpo < custo) return { ok: false, msg: "Saldo insuficiente (R$ 1.800)." };
    let dv = 0, dl = 0;
    if (s.caixaVivo >= custo) { s.caixaVivo = r2(s.caixaVivo - custo); dv = -custo; }
    else { s.saldoLimpo = r2(s.saldoLimpo - custo); dl = -custo; }
    t.dominioPct = Math.min(100, (t.dominioPct || 55) + 18);
    t.guerraCotacaoTurnos = 0;
    t.cobrindoCotacao = false;
    s.statsBanca.gastosExpansao = r2(s.statsBanca.gastosExpansao + custo);
    registrarMovimentoCaixa("expansao", `Campanha de rua contra ${t.rival} em ${t.cidade}`, dv, dl);
    return { ok: true, msg: `Campanha territorial em ${t.cidade} elevou seu domínio para ${t.dominioPct}%!` };
  }

  if (acao === "cupula") {
    if (!s.membroCupula || s.prestigioCupula < 20) return { ok: false, msg: "Requer assento na Cúpula e 20 de Prestígio." };
    s.prestigioCupula = Math.max(0, Number((s.prestigioCupula - 20).toFixed(1)));
    t.dominioPct = Math.min(100, (t.dominioPct || 55) + 24);
    t.guerraCotacaoTurnos = 0;
    t.cobrindoCotacao = false;
    return { ok: true, msg: `A Cúpula enquadrou ${t.rival}! Domínio em ${t.cidade} subiu para ${t.dominioPct}%.` };
  }

  if ((t.dominioPct || 0) < 80) return { ok: false, msg: "Atinga pelo menos 80% de domínio para expulsar o rival." };
  const custo = 3500 * t.tier;
  let dv = 0, dl = 0;
  if (s.saldoLimpo >= custo) { s.saldoLimpo = r2(s.saldoLimpo - custo); dl = -custo; }
  else if (s.caixaVivo >= custo) { s.caixaVivo = r2(s.caixaVivo - custo); dv = -custo; }
  else return { ok: false, msg: `Saldo insuficiente (${fmt(custo)}).` };
  t.rivalExpulso = true;
  t.dominioPct = 100;
  t.guerraCotacaoTurnos = 0;
  t.cobrindoCotacao = false;
  s.statsBanca.gastosExpansao = r2(s.statsBanca.gastosExpansao + custo);
  registrarMovimentoCaixa("expansao", `Aquisição definitiva do ponto de ${t.rival} em ${t.cidade}`, dv, dl);
  return { ok: true, msg: `${t.rival} vendeu os pontos e saiu de ${t.cidade}! Monopólio 100% garantido.` };
}

export function gerarApostaBaleiaSeElegivel(s: GameState, silencioso: boolean): ApostaBaleia | null {
  s.baleiaBancadaTurno = null;
  if (silencioso || s.nivelCampanha < 3) {
    s.apostaBaleiaAtual = null;
    return null;
  }
  if (Math.random() < 0.30) {
    const animal = ANIMAIS[Math.floor(Math.random() * ANIMAIS.length)];
    const valor = Math.max(800, Math.round((800 + Math.random() * Math.min(4500, s.caixaVivo * 0.14)) / 100) * 100);
    const clientes = ["Empresário da Farrapos", "Fazendeiro de Passagem", "Dono de Revenda BR-116", "Apostador Misterioso do Centro", "Comerciante do Mercado Público"];
    s.apostaBaleiaAtual = {
      id: "bal_" + Date.now(),
      cliente: clientes[Math.floor(Math.random() * clientes.length)],
      grupo: animal.g,
      animalNome: animal.nome,
      animalEmoji: animal.emoji,
      valor,
      premioSeBater: valor * 18
    };
    return s.apostaBaleiaAtual;
  }
  s.apostaBaleiaAtual = null;
  return null;
}

export function decidirApostaBaleia(
  s: GameState,
  decisao: "bancar" | "descarregar" | "recusar",
  registrarMovimentoCaixa: LedgerFn
): { ok: boolean; msg: string } {
  const b = s.apostaBaleiaAtual;
  if (!b) return { ok: false, msg: "Nenhuma aposta Baleia ativa." };

  if (decisao === "bancar") {
    const item = s.apostasTurno.find(x => x.grupo === b.grupo);
    if (item) {
      item.bruto = r2(item.bruto + b.valor);
      item.premioPotencial = r2(item.premioPotencial + b.premioSeBater * 0.55);
    }
    s.overrides[b.grupo] = "hold";
    s.baleiaBancadaTurno = clone(b);
    s.apostaBaleiaAtual = null;
    return { ok: true, msg: `Baleia de ${fmt(b.valor)} no ${b.animalNome} BANCADA NO PEITO! Boa sorte na extração!` };
  }

  if (decisao === "descarregar") {
    const comissao = r2(b.valor * 0.18);
    s.caixaVivo = r2(s.caixaVivo + comissao);
    registrarMovimentoCaixa("extracao", `Comissão descarga Baleia (${b.cliente} • ${b.animalNome})`, comissao, 0);
    s.apostaBaleiaAtual = null;
    return { ok: true, msg: `Aposta Baleia descarregada! Você embolsou +${fmt(comissao)} limpos sem risco.` };
  }

  s.credibilidade = Math.max(10, Number((s.credibilidade - 3).toFixed(1)));
  s.apostaBaleiaAtual = null;
  return { ok: true, msg: "Aposta Baleia recusada (-3 Credibilidade, risco evitado)." };
}

export function auditarApontador(
  s: GameState,
  staffId: string,
  getLealdadeEfetiva: LoyaltyFn,
  registrarMovimentoCaixa: LedgerFn
): { ok: boolean; fraude?: boolean; msg: string } {
  const st = s.staff.find(x => x.id === staffId && x.cargo === "Cambista");
  if (!st) return { ok: false, msg: "Apontador não encontrado." };
  const custo = s.politicasRH.gerente ? 0 : 350;
  if (s.caixaVivo < custo) return { ok: false, msg: "Caixa vivo insuficiente (R$ 350)." };
  if (custo > 0) {
    s.caixaVivo = r2(s.caixaVivo - custo);
    s.statsBanca.gastosEquipe = r2(s.statsBanca.gastosEquipe + custo);
    registrarMovimentoCaixa("equipe", `Auditoria de talão: ${st.nome}`, -custo, 0);
  }

  const lealdadeEf = getLealdadeEfetiva(st);
  const chanceFraude = (st.traco.nome === "Mão Leve" ? 0.72 : 0.08) + (lealdadeEf < 55 ? 0.25 : 0);
  if (st.id !== "st_init" && Math.random() < chanceFraude) {
    const recuperado = r2(650 + Math.random() * 1100);
    s.caixaVivo = r2(s.caixaVivo + recuperado);
    registrarMovimentoCaixa("equipe", `Fraude flagrada na auditoria (${st.nome}) — ressarcimento`, recuperado, 0);
    st.traco = { nome: "Vigiado", tipo: "good", desc: "Após auditoria, anda na linha sem desvios." };
    st.lealdade = Math.min(95, st.lealdade + 15);
    return {
      ok: true,
      fraude: true,
      msg: `GOLPE FLAGRADO! ${st.nome} anotava bilhete pós-horário. ${fmt(recuperado)} recuperados e traço neutralizado!`
    };
  }

  st.lealdade = Math.min(100, st.lealdade + 6);
  return { ok: true, fraude: false, msg: `Talão de ${st.nome} está limpo! Era só maré de azar (+6 Lealdade).` };
}

export function apoiarCandidatoEleicao(
  s: GameState,
  candId: string,
  registrarMovimentoCaixa: LedgerFn
): { ok: boolean; msg: string } {
  const c = CANDIDATOS_ELEICAO.find(x => x.id === candId);
  if (!c) return { ok: false, msg: "Candidato inválido." };
  if (s.saldoLimpo < c.custoApoio) return { ok: false, msg: `Requer ${fmt(c.custoApoio)} em Saldo Limpo (PJ).` };

  s.saldoLimpo = r2(s.saldoLimpo - c.custoApoio);
  s.eleicoes.investimentos[c.eixo] = (s.eleicoes.investimentos[c.eixo] || 0) + 1;
  s.statsBanca.gastosPolitica = r2(s.statsBanca.gastosPolitica + c.custoApoio);
  registrarMovimentoCaixa("politica", `Doação eleitoral legal: ${c.nome} (${c.cidade})`, 0, -c.custoApoio);
  return { ok: true, msg: `Apoio registrado para ${c.nome}! Chance de vitória ampliada para o Dia ${s.eleicoes.proximoDia}.` };
}

export function verificarEleicoesEImprensa(s: GameState, modoLote: boolean): AlertaJogo[] {
  if (s.nivelCampanha < 4) return [];
  const alertas: AlertaJogo[] = [];

  if (s.dia >= s.eleicoes.proximoDia) {
    const novosEleitos: EixoPolicial[] = [];
    CANDIDATOS_ELEICAO.forEach(c => {
      const aportes = s.eleicoes.investimentos[c.eixo] || 0;
      if (aportes > 0) {
        const chance = Math.min(0.92, 0.42 + aportes * 0.25 + s.comunidade * 0.002);
        if (Math.random() < chance) novosEleitos.push(c.eixo);
      }
    });
    s.eleicoes.eleitos = novosEleitos;
    s.eleicoes.investimentos = {};
    s.eleicoes.proximoDia = s.dia + 30;
    const nomes = novosEleitos.map(e => CANDIDATOS_ELEICAO.find(x => x.eixo === e)?.nome).filter(Boolean) as string[];
    s.eleicoes.ultimoResultado = nomes.length > 0 ? nomes.join(", ") : "Nenhum aliado eleito neste ciclo";
    alertas.push({
      tipo: "cupula",
      titulo: "Resultado das Eleições Municipais RMPA",
      msg: nomes.length > 0
        ? `Aliados eleitos: ${nomes.join(", ")}! Blindagem política ativa pelos próximos 30 dias.`
        : "Nenhum candidato apoiado foi eleito neste ciclo. Prepare Saldo Limpo para o próximo pleito."
    });
  }

  if (!modoLote && !s.criseImprensaAtual && s.calor >= 55 && Math.random() < 0.16) {
    s.criseImprensaAtual = {
      titulo: "Reportagem Investigativa na Imprensa Gaúcha",
      desc: "Um jornal metropolitano prepara matéria especial ligando seus pontos de bairro às fachadas comerciais. Como responder?",
      custoAssessoria: 6500,
      custoObraSocial: 4500
    };
    alertas.push({
      tipo: "police",
      titulo: "Alerta de Imprensa / CPI",
      msg: "Reportagem investigativa ameaça sua reputação! Responda na aba Poder & Polícia."
    });
  }

  return alertas;
}

export function responderCriseImprensa(
  s: GameState,
  acao: "assessoria" | "social" | "ignorar",
  registrarMovimentoCaixa: LedgerFn
): { ok: boolean; msg: string } {
  const cr = s.criseImprensaAtual;
  if (!cr) return { ok: false, msg: "Nenhuma crise ativa." };

  if (acao === "assessoria") {
    if (s.saldoLimpo < cr.custoAssessoria) return { ok: false, msg: `Requer ${fmt(cr.custoAssessoria)} em Saldo Limpo.` };
    s.saldoLimpo = r2(s.saldoLimpo - cr.custoAssessoria);
    s.calor = Math.max(0, Number((s.calor - 18).toFixed(1)));
    s.credibilidade = Math.min(100, Number((s.credibilidade + 5).toFixed(1)));
    registrarMovimentoCaixa("politica", "Assessoria jurídica e de imprensa (Crise CPI)", 0, -cr.custoAssessoria);
    s.criseImprensaAtual = null;
    return { ok: true, msg: "Assessoria abafou a pauta com nota oficial (-18% Calor, +5 Credibilidade)." };
  }

  if (acao === "social") {
    if (s.saldoLimpo < cr.custoObraSocial && s.caixaVivo < cr.custoObraSocial) return { ok: false, msg: `Requer ${fmt(cr.custoObraSocial)}.` };
    let dv = 0, dl = 0;
    if (s.saldoLimpo >= cr.custoObraSocial) { s.saldoLimpo = r2(s.saldoLimpo - cr.custoObraSocial); dl = -cr.custoObraSocial; }
    else { s.caixaVivo = r2(s.caixaVivo - cr.custoObraSocial); dv = -cr.custoObraSocial; }
    s.comunidade = Math.min(100, s.comunidade + 15);
    s.calor = Math.max(0, Number((s.calor - 12).toFixed(1)));
    registrarMovimentoCaixa("social", "Contra-agenda social frente à imprensa", dv, dl);
    s.criseImprensaAtual = null;
    return { ok: true, msg: "Ação comunitária virou a narrativa a seu favor (+15 Comunidade, -12% Calor)!" };
  }

  s.calor = Math.min(100, Number((s.calor + 14).toFixed(1)));
  s.credibilidade = Math.max(10, Number((s.credibilidade - 8).toFixed(1)));
  s.criseImprensaAtual = null;
  return { ok: true, msg: "Você ignorou a imprensa. Matéria foi ao ar (+14% Calor, -8 Credibilidade)." };
}
