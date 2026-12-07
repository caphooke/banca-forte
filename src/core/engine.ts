import { ANIMAIS } from "../data/animais";
import { PEDIDOS_COMUNIDADE } from "../data/comunidade";
import { FACHADAS_INIT, NOMES_APOSTADORES, NOMES_CANDIDATOS, TRACOS_POOL } from "../data/equipe_fachadas";
import { EVENTOS_POOL } from "../data/eventos";
import { TERRITORIOS_INIT } from "../data/territorios";
import { getUniqueAvatar } from "../ui/avatarStudio";
import type {
  AlertaJogo,
  ApostaBaleia,
  ExposicaoAtual,
  ExtracaoResult,
  GameState,
  GanhadorBilhete,
  NivelCampanhaInfo,
  PedidoComunidade,
  PlayerProfile,
  PremioSorteado,
  ResumoApontadorTurno,
  RpgSkills,
  StaffFinancas,
  StaffMember,
  StatsBanca,
  Territorio
} from "../types/game";
import {
  desbloquearConquista,
  fmt,
  gerarApostaBaleiaSeElegivel,
  initSistemasState,
  isFederalSabado,
  processarAcoesRivais,
  processarCalorEInvestigacoes,
  verificarEleicoesEImprensa,
  verificarNivelCampanha
} from "./sistemas";

export { fmt };

const SAVE_KEY = "valeu_o_escrito_rmpa_v4";
const LEGACY_SAVE_KEY = "valeu_o_escrito_rmpa_v3";
export const TURNOS = ["PTM (11:00)", "PT (14:00)", "PTN (18:00)"] as const;

function clone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}

function r2(v: number): number {
  return Math.round((Number(v) || 0) * 100) / 100;
}

function inferGender(nome: string): "m" | "f" {
  return /^(Dona|Tia|Rafaela|Duda|Zuleica|Prof|ACS|Enf|Josy|Márcia|Vera|Denise|Helena|Luciana|Patrícia|Carmem)/i.test(nome.trim())
    ? "f"
    : "m";
}

export function createEmptyStaffFinancas(custoContratacao: number): StaffFinancas {
  return {
    turnosAtivos: 0,
    custoContratacao: r2(custoContratacao || 0),
    salariosPagos: 0,
    comissoesPagas: 0,
    arrecadadoBruto: 0,
    arrecadadoRetido: 0,
    descargaGerada: 0,
    retornoDescarga: 0,
    premiosAnotados: 0,
    lucroOperacional: 0,
    ultimoTurno: {
      arrecadado: 0,
      descarga: 0,
      comissao: 0,
      salario: 0,
      custoTurno: 0,
      premiosAnotados: 0,
      lucroTurno: 0,
      ganhadoresCount: 0
    }
  };
}

function createEmptyStatsBanca(): StatsBanca {
  return {
    totalExtracoes: 0,
    extracoesPositivas: 0,
    extracoesNegativas: 0,
    arrecadacaoBrutaTotal: 0,
    descargaEnviadaTotal: 0,
    retornoDescargaTotal: 0,
    receitaCupulaTotal: 0,
    comissoesPagasTotal: 0,
    salariosPagosTotal: 0,
    premiosPagosTotal: 0,
    caixinhaTotal: 0,
    desviosEPerdasTotal: 0,
    multasPoliciaisTotal: 0,
    socorroDerrameTotal: 0,
    lucroLiquidoTotal: 0,
    batidasTotal: 0,
    derramesTotal: 0,
    melhorExtracao: null,
    piorExtracao: null,
    gastosExpansao: 0,
    gastosEquipe: 0,
    gastosComunidade: 0,
    gastosPolitica: 0,
    gastosFachadas: 0,
    totalLavadoVivo: 0,
    totalLavadoLimpo: 0,
    bichosStats: ANIMAIS.map(a => ({
      g: a.g,
      nome: a.nome,
      emoji: a.emoji,
      sorteiosCabeca: 0,
      sorteiosTotal: 0,
      arrecadado: 0,
      premiosPagos: 0
    }))
  };
}

export function createDefaultPerfil(criado = false): PlayerProfile {
  return {
    criado,
    nome: "Chefe",
    nomeBanca: "Banca Forte",
    avatar: "/avatars/avatar_bicheiro.png",
    territorioInicialId: "sapucaia",
    pontosSkill: 5,
    skills: {
      labia: 1,
      intimidacao: 1,
      carisma: 1,
      malandragem: 1,
      gestao: 1
    },
    historicoDados: []
  };
}

export function createInitialState(): GameState {
  const s: GameState = {
    perfil: createDefaultPerfil(false),
    dia: 1,
    turnoIdx: 0,
    turnosJogados: 0,
    caixaVivo: 4500,
    saldoLimpo: 0,
    lMax: 1200,
    credibilidade: 55,
    calor: 10,
    comunidade: 18,
    prestigioCupula: 0,
    membroCupula: false,
    cupulaIntakeAtivo: false,
    selectedNodeId: "sapucaia",
    territorios: clone(TERRITORIOS_INIT),
    fachadas: clone(FACHADAS_INIT),
    staff: [
      {
        id: "st_init",
        nome: "Seu Antônio (Sócio)",
        cargo: "Cambista",
        pontoId: "sapucaia",
        avatar: getUniqueAvatar("Seu Antônio (Sócio)"),
        custoContratacao: 0,
        salarioTurno: 0,
        labia: 58,
        agilidade: 54,
        lealdade: 88,
        discrecao: 68,
        traco: { nome: "Velha Guarda", tipo: "good", desc: "Fiel à banca desde o primeiro dia." },
        financas: createEmptyStaffFinancas(0)
      }
    ],
    candidatos: [],
    politicasRH: { caixinha: false, gerente: false },
    eventoAtual: null,
    apostasTurno: [],
    overrides: {},
    pedidoComunitarioAtual: null,
    pedidosResolvidos: [],
    ultimoPedidoTurno: 0,
    historicoLucro: [],
    historicoExtracoes: [],
    livroCaixa: [
      {
        id: "cx_init",
        seq: 1,
        dia: 1,
        turno: "Abertura",
        tipo: "capital",
        descricao: "Capital inicial da banca (Estação Sapucaia)",
        deltaVivo: 4500,
        deltaLimpo: 0,
        caixaVivoDepois: 4500,
        saldoLimpoDepois: 0
      }
    ],
    statsBanca: createEmptyStatsBanca(),
    nivelCampanha: 1,
    autoridades: [],
    eleicoes: { proximoDia: 30, investimentos: {}, eleitos: [], ultimoResultado: null },
    conquistas: [],
    bairrosProtegidos: {},
    apostaBaleiaAtual: null,
    baleiaBancadaTurno: null,
    criseImprensaAtual: null,
    cutscenesVistas: []
  };
  initSistemasState(s);
  return s;
}

export class GameEngine {
  public state: GameState = createInitialState();
  public onSaveListener: ((state: GameState) => void) | null = null;
  private storageKey = SAVE_KEY;

  public setUserStorageScope(uid: string | null): void {
    this.storageKey = uid ? `${SAVE_KEY}_${uid}` : SAVE_KEY;
  }

  public importState(parsed: Partial<GameState>): boolean {
    if (!parsed || !parsed.territorios || !parsed.fachadas) return false;
    this.state = this.migrateState(parsed);
    if (!this.state.candidatos || this.state.candidatos.length === 0) {
      this.atualizarCandidatos(false);
    }
    this.saveGame(false);
    return true;
  }

  private migrateState(parsed: Partial<GameState>): GameState {
    const base = createInitialState();
    const merged: GameState = Object.assign(base, parsed);

    merged.territorios = TERRITORIOS_INIT.map(def => {
      const saved = (parsed.territorios || []).find(t => t.id === def.id);
      if (!saved) return clone(def);
      const mergedComercios = def.comercios.map((cDef, idx) => {
        const savedC = (saved.comercios || []).find(sc => sc.id === cDef.id);
        return {
          ...clone(cDef),
          convencido: savedC ? Boolean(savedC.convencido) : (Boolean(saved.owned) && idx === 0)
        };
      });
      return Object.assign(clone(def), saved, {
        lat: def.lat,
        lng: def.lng,
        bairro: def.bairro,
        municipioId: def.municipioId,
        comunidadeMin: def.comunidadeMin,
        comercios: mergedComercios
      });
    });

    merged.staff = (merged.staff || []).map(st => {
      const updated: StaffMember = Object.assign({}, st);
      if (!updated.financas) updated.financas = createEmptyStaffFinancas(updated.custoContratacao || 0);
      if (!updated.financas.ultimoTurno) updated.financas.ultimoTurno = createEmptyStaffFinancas(0).ultimoTurno;
      updated.avatar = getUniqueAvatar(updated.nome, inferGender(updated.nome));
      return updated;
    });

    merged.candidatos = (merged.candidatos || []).map(c => ({
      ...c,
      avatar: getUniqueAvatar(c.nome, inferGender(c.nome))
    }));

    if (Array.isArray(merged.pedidosResolvidos)) {
      merged.pedidosResolvidos = merged.pedidosResolvidos.map(h => ({
        ...h,
        avatar: getUniqueAvatar(h.id)
      }));
    }

    if (!merged.statsBanca || !merged.statsBanca.bichosStats) {
      merged.statsBanca = Object.assign(createEmptyStatsBanca(), merged.statsBanca || {});
      merged.statsBanca.bichosStats = createEmptyStatsBanca().bichosStats;
    }
    if (!Array.isArray(merged.historicoExtracoes)) merged.historicoExtracoes = [];
    if (!Array.isArray(merged.livroCaixa) || merged.livroCaixa.length === 0) merged.livroCaixa = base.livroCaixa;

    if (merged.pedidoComunitarioAtual) {
      const defP = PEDIDOS_COMUNIDADE.find(p => p.id === merged.pedidoComunitarioAtual?.id);
      if (defP) {
        merged.pedidoComunitarioAtual = Object.assign(clone(defP), merged.pedidoComunitarioAtual, {
          lat: defP.lat,
          lng: defP.lng,
          bairro: defP.bairro,
          municipio: defP.municipio,
          municipioId: defP.municipioId,
          endereco: defP.endereco,
          falaNarrada: defP.falaNarrada,
          tags: defP.tags,
          avatar: getUniqueAvatar(defP.id)
        });
      }
    }

    initSistemasState(merged);

    if (!parsed.perfil) {
      const bonusNivel = Math.max(0, ((merged.nivelCampanha || 1) - 1) * 3);
      merged.perfil = {
        ...createDefaultPerfil(true),
        pontosSkill: 5 + bonusNivel
      };
    } else {
      merged.perfil = {
        ...createDefaultPerfil(true),
        ...parsed.perfil,
        skills: {
          ...createDefaultPerfil(true).skills,
          ...(parsed.perfil.skills || {})
        },
        historicoDados: Array.isArray(parsed.perfil.historicoDados) ? parsed.perfil.historicoDados : []
      };
    }
    return merged;
  }

  public aplicarPerfilInicial(cfg: {
    nome: string;
    nomeBanca: string;
    avatar: string;
    territorioInicialId: string;
    skills: RpgSkills;
    pontosSkill: number;
  }): void {
    const s = this.state;
    const escolhidoDef = TERRITORIOS_INIT.find(
      t => t.id === cfg.territorioInicialId && t.municipioId !== "porto_alegre"
    ) || TERRITORIOS_INIT.find(t => t.id === "sapucaia")!;

    s.perfil = {
      criado: true,
      nome: cfg.nome.trim() || "Chefe",
      nomeBanca: cfg.nomeBanca.trim() || "Banca Forte",
      avatar: cfg.avatar || "/avatars/avatar_bicheiro.png",
      territorioInicialId: escolhidoDef.id,
      pontosSkill: Math.max(0, cfg.pontosSkill),
      skills: { ...cfg.skills },
      historicoDados: []
    };

    // Reinicia mapa com a cidade escolhida como ponto inicial (fora de Porto Alegre)
    s.territorios = TERRITORIOS_INIT.map(def => {
      const t = clone(def);
      if (t.id === escolhidoDef.id) {
        t.owned = true;
        t.rival = null;
        t.custo = 0;
        t.comunidadeMin = 0;
        t.dominioPct = 100;
        if (t.comercios.length > 0) t.comercios[0].convencido = true;
      } else {
        t.owned = false;
        t.comercios.forEach(c => { c.convencido = false; });
      }
      return t;
    });

    s.selectedNodeId = escolhidoDef.id;
    const socio = s.staff.find(st => st.id === "st_init");
    if (socio) socio.pontoId = escolhidoDef.id;
    if (s.livroCaixa.length > 0) {
      s.livroCaixa[0].descricao = `Capital inicial da ${s.perfil.nomeBanca} (${escolhidoDef.nome}, ${escolhidoDef.cidade})`;
    }
    initSistemasState(s);
    this.gerarDemandaTurno(true);
    this.saveGame();
  }

  public saveGame(notifyCloud = true): void {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.state));
    } catch {
      // ignore quota error
    }
    if (notifyCloud && this.onSaveListener) {
      this.onSaveListener(this.state);
    }
  }

  public loadGame(): boolean {
    try {
      let raw = localStorage.getItem(this.storageKey);
      if (!raw && this.storageKey === SAVE_KEY) raw = localStorage.getItem(LEGACY_SAVE_KEY);
      if (!raw) return false;
      const parsed = JSON.parse(raw) as Partial<GameState>;
      if (!parsed || !parsed.territorios || !parsed.fachadas) return false;
      this.state = this.migrateState(parsed);
      if (!this.state.candidatos || this.state.candidatos.length === 0) {
        this.atualizarCandidatos(false);
      }
      this.saveGame(false);
      return true;
    } catch {
      return false;
    }
  }

  public resetGame(): void {
    try {
      localStorage.removeItem(this.storageKey);
      if (this.storageKey === SAVE_KEY) localStorage.removeItem(LEGACY_SAVE_KEY);
    } catch {}
    this.state = createInitialState();
    this.atualizarCandidatos(false);
    this.gerarDemandaTurno(true);
    this.saveGame();
  }

  public registrarMovimentoCaixa = (tipo: string, descricao: string, deltaVivo: number, deltaLimpo: number): void => {
    const s = this.state;
    const dv = r2(deltaVivo || 0);
    const dl = r2(deltaLimpo || 0);
    const seq = (s.livroCaixa[0]?.seq || s.livroCaixa.length) + 1;
    s.livroCaixa.unshift({
      id: "cx_" + Date.now() + "_" + seq,
      seq,
      dia: s.dia,
      turno: TURNOS[s.turnoIdx] || "Operação",
      tipo,
      descricao,
      deltaVivo: dv,
      deltaLimpo: dl,
      caixaVivoDepois: r2(s.caixaVivo),
      saldoLimpoDepois: r2(s.saldoLimpo)
    });
    if (s.livroCaixa.length > 350) s.livroCaixa.pop();
  };

  public getLealdadeEfetiva = (st: StaffMember): number => {
    const bonus = this.state.politicasRH.caixinha ? 12 : 0;
    return Math.min(100, (st.lealdade || 50) + bonus);
  };

  public getBossRank(): string {
    const s = this.state;
    const pontos = s.territorios.filter(t => t.owned).length;
    const pat = s.caixaVivo + s.saldoLimpo;
    if (s.membroCupula && s.prestigioCupula >= 75 && pontos >= 6) return "Chefe Supremo da Cúpula";
    if (s.membroCupula) return "Conselheiro da Cúpula";
    if (pontos >= 4 || pat >= 40000) return "Barão da RMPA";
    if (pontos >= 2 || pat >= 12000) return "Banqueiro Regional";
    return "Apontador Independente";
  }

  private gerarCandidatoAleatorio(idx: number, nomesUsados: Set<string>): StaffMember {
    const isMotoboy = idx % 3 === 2;
    const poolNomes = NOMES_CANDIDATOS.filter(n => !nomesUsados.has(n));
    const nome = poolNomes.length > 0
      ? poolNomes[Math.floor(Math.random() * poolNomes.length)]
      : `Apontador #${Math.floor(100 + Math.random() * 899)}`;
    nomesUsados.add(nome);

    const traco = TRACOS_POOL[Math.floor(Math.random() * TRACOS_POOL.length)];
    const labia = 45 + Math.floor(Math.random() * 48);
    const agilidade = 45 + Math.floor(Math.random() * 48);
    const lealdade = Math.min(98, 45 + Math.floor(Math.random() * 45) + (traco.nome === "Velha Guarda" ? 18 : 0));
    const discrecao = 45 + Math.floor(Math.random() * 48);
    const avatar = getUniqueAvatar(nome, inferGender(nome));

    return {
      id: "cand_" + Date.now() + "_" + idx + "_" + Math.floor(Math.random() * 999),
      nome,
      cargo: isMotoboy ? "Motoboy" : "Cambista",
      pontoId: null,
      avatar,
      custoContratacao: isMotoboy ? 750 : 600,
      salarioTurno: isMotoboy ? 55 : 35,
      labia,
      agilidade,
      lealdade,
      discrecao,
      traco
    };
  }

  public atualizarCandidatos(pago: boolean): boolean {
    const s = this.state;
    if (pago) {
      if (s.caixaVivo < 150) return false;
      s.caixaVivo = r2(s.caixaVivo - 150);
      s.statsBanca.gastosEquipe = r2(s.statsBanca.gastosEquipe + 150);
      this.registrarMovimentoCaixa("equipe", "Busca de indicações na rua", -150, 0);
    }
    const usados = new Set(s.staff.map(st => st.nome));
    s.candidatos = [0, 1, 2, 3].map(i => this.gerarCandidatoAleatorio(i, usados));
    return true;
  }

  public verificarElegibilidadeCupula(): boolean {
    const s = this.state;
    const pontosOwned = s.territorios.filter(t => t.owned).length;
    const patrimonio = s.caixaVivo + s.saldoLimpo;
    if (!s.membroCupula && (pontosOwned >= 3 || patrimonio >= 25000)) {
      s.membroCupula = true;
      s.prestigioCupula = Math.max(s.prestigioCupula, 25);
      return true;
    }
    return false;
  }

  public sortearPedidoComunitario(): PedidoComunidade {
    const s = this.state;
    const resolvidosIds = new Set(s.pedidosResolvidos.slice(-6).map(p => p.id));
    let pool = PEDIDOS_COMUNIDADE.filter(p => !resolvidosIds.has(p.id));
    if (pool.length === 0) pool = PEDIDOS_COMUNIDADE;
    const escolhido = clone(pool[Math.floor(Math.random() * pool.length)]);
    escolhido.diaCriado = s.dia;
    s.pedidoComunitarioAtual = escolhido;
    s.ultimoPedidoTurno = s.turnosJogados;
    return escolhido;
  }

  public calcularPesosApontadores(): Array<{ staff: StaffMember; ponto: Territorio | undefined; share: number; taxaComissao: number }> {
    const s = this.state;
    const pontosAtivos = s.territorios.filter(t => t.owned);
    const cambistas = s.staff.filter(st => st.cargo === "Cambista");
    if (cambistas.length === 0) return [];

    const volPontos = pontosAtivos.map(t => {
      const extraCom = (t.comercios || []).reduce((s2, c) => s2 + (c.convencido ? c.bonusVol : 0), 0);
      return { t, vol: (t.baseVol + extraCom) * (t.pos ? 1.28 : 1) };
    });
    const volTotalPontos = volPontos.reduce((acc, x) => acc + x.vol, 0) || 1;

    const mapaPesos = new Map<string, number>();
    cambistas.forEach(c => mapaPesos.set(c.id, 0));

    volPontos.forEach(({ t, vol }) => {
      const sharePonto = vol / volTotalPontos;
      let alocados = cambistas.filter(c => c.pontoId === t.id);
      if (alocados.length === 0) alocados = cambistas;

      const forcas = alocados.map(
        c => 1 + Math.max(0, (c.labia - 40) * 0.012) + (c.traco.nome === "Conhece Todo Mundo" ? 0.18 : 0)
      );
      const somaForca = forcas.reduce((a, b) => a + b, 0) || 1;
      alocados.forEach((c, idx) => {
        mapaPesos.set(c.id, (mapaPesos.get(c.id) || 0) + sharePonto * (forcas[idx] / somaForca));
      });
    });

    return cambistas.map(c => {
      const ponto = s.territorios.find(t => t.id === c.pontoId) || pontosAtivos[0];
      return {
        staff: c,
        ponto,
        share: mapaPesos.get(c.id) || 0,
        taxaComissao: ponto && ponto.pos ? 0.15 : 0.18
      };
    });
  }

  public gerarDemandaTurno(silencioso: boolean): {
    entrouCupula: boolean;
    novoPedido: PedidoComunidade | null;
    levelUp: { subiu: boolean; novoNivel: number; info?: NivelCampanhaInfo };
    baleia: ApostaBaleia | null;
  } {
    const s = this.state;
    initSistemasState(s);
    const entrouCupula = this.verificarElegibilidadeCupula();
    const levelUp = verificarNivelCampanha(s);
    s.overrides = {};

    s.eventoAtual = Math.random() < 0.72
      ? EVENTOS_POOL[Math.floor(Math.random() * EVENTOS_POOL.length)]
      : null;

    const pontosAtivos = s.territorios.filter(t => t.owned);
    const cambistas = s.staff.filter(st => st.cargo === "Cambista");
    const bonusLabia = cambistas.reduce(
      (acc, c) => acc + Math.max(0, (c.labia - 50) * 0.004) + (c.traco.nome === "Conhece Todo Mundo" ? 0.15 : 0),
      0
    );

    const fatorComunidade = 1 + s.comunidade * 0.006;
    const fatorGestao = 1 + Math.max(0, ((s.perfil?.skills?.gestao || 1) - 1) * 0.025);
    const fatorCred = 0.7 + (s.credibilidade / 100) * 0.65;
    const fatorEquipe = 1 + bonusLabia;
    const fatorFederal = isFederalSabado(s) ? 2.5 : 1.0;

    const volumeTotalBase = Math.max(
      120,
      pontosAtivos.reduce((acc, t) => {
        if ((t.interditadoTurnos || 0) > 0 || (t.esfriandoTurnos || 0) > 0) return acc;
        const extraCom = (t.comercios || []).reduce((s2, c) => s2 + (c.convencido ? c.bonusVol : 0), 0);
        let v = ((t.baseVol + extraCom) / 3) * (t.pos ? 1.28 : 1);
        if (s.nivelCampanha >= 3 && t.rival && !t.rivalExpulso) {
          v *= Math.max(0.25, (t.dominioPct || 55) / 100);
        }
        if (s.nivelCampanha >= 2) {
          const aut = s.autoridades.find(a => a.eixo === t.eixoPolicial);
          if (aut && aut.investigacao >= 40 && aut.neutroTurnos === 0) v *= 0.85;
        }
        if ((s.eleicoes.eleitos || []).includes(t.eixoPolicial || "sinos")) {
          v *= 1.12;
        }
        return acc + v;
      }, 0) * fatorComunidade * fatorCred * fatorEquipe * fatorFederal * fatorGestao
    );

    const volumeCupulaBase = s.membroCupula && s.cupulaIntakeAtivo
      ? (1800 + s.prestigioCupula * 45) * (0.85 + Math.random() * 0.4)
      : 0;

    const pesos = ANIMAIS.map(a => {
      let w = 0.75 + Math.random() * 0.5;
      if (s.eventoAtual && s.eventoAtual.grupos.includes(a.g)) w *= s.eventoAtual.mult;
      return w;
    });
    const somaPesos = pesos.reduce((a, b) => a + b, 0);

    // Exposição de pior cenário realista por grupo (mix rebalanceado +15% margem da banca)
    const FATOR_PIOR_CENARIO_GRUPO = 7.78;

    s.apostasTurno = ANIMAIS.map((a, idx) => {
      const share = pesos[idx] / somaPesos;
      const bruto = r2(volumeTotalBase * share);
      const premioPotencial = r2(bruto * FATOR_PIOR_CENARIO_GRUPO);
      const fatorConcentracaoCupula = s.eventoAtual && s.eventoAtual.grupos.includes(a.g) ? 2.2 : 0.75;
      const cupulaBruto = r2(volumeCupulaBase * share * fatorConcentracaoCupula);
      const cupulaPremio = r2(cupulaBruto * FATOR_PIOR_CENARIO_GRUPO);
      return { grupo: a.g, bruto, premioPotencial, cupulaBruto, cupulaPremio };
    });

    let novoPedido: PedidoComunidade | null = null;
    if (!silencioso && !s.pedidoComunitarioAtual && s.turnosJogados - s.ultimoPedidoTurno >= 4) {
      if (Math.random() < 0.48 || s.turnosJogados - s.ultimoPedidoTurno >= 7) {
        novoPedido = this.sortearPedidoComunitario();
      }
    }

    const baleia = gerarApostaBaleiaSeElegivel(s, silencioso);
    return { entrouCupula, novoPedido, levelUp, baleia };
  }

  public calcularExposicaoAtual(): ExposicaoAtual {
    const s = this.state;
    let brutoTotal = 0;
    let descargaTotal = 0;
    let cupulaBrutoTotal = 0;
    let maxRiscoRetido = 0;

    const detalhes = s.apostasTurno.map(item => {
      brutoTotal += item.bruto;
      cupulaBrutoTotal += item.cupulaBruto;

      const mode = s.overrides[item.grupo] || "auto";
      let fatorRetencao = 1;
      if (mode === "hold") fatorRetencao = 1;
      else if (mode === "dump") fatorRetencao = 0;
      else if (item.premioPotencial > s.lMax) fatorRetencao = s.lMax / item.premioPotencial;

      const valorRetido = r2(item.bruto * fatorRetencao);
      const valorDescarregado = r2(item.bruto - valorRetido);
      const premioRetidoProprio = r2(item.premioPotencial * fatorRetencao);
      const premioTotalRisco = r2(premioRetidoProprio + item.cupulaPremio);

      descargaTotal += valorDescarregado;
      if (premioTotalRisco > maxRiscoRetido) maxRiscoRetido = premioTotalRisco;

      return { ...item, mode, valorRetido, valorDescarregado, premioRetidoProprio, premioTotalRisco };
    });

    brutoTotal = r2(brutoTotal);
    descargaTotal = r2(descargaTotal);
    cupulaBrutoTotal = r2(cupulaBrutoTotal);

    const pesosAp = this.calcularPesosApontadores();
    const taxaCambista = pesosAp.length > 0
      ? pesosAp.reduce((acc, a) => acc + a.share * a.taxaComissao, 0)
      : 0.18;

    return {
      brutoTotal,
      descargaTotal,
      taxaCambista,
      comissaoDescargaEnviada: r2(descargaTotal * 0.18),
      cupulaBrutoTotal,
      comissaoDescargaPagaCupula: r2(cupulaBrutoTotal * 0.15),
      maxRiscoRetido: r2(maxRiscoRetido),
      detalhes
    };
  }

  public milharParaGrupo(milhar: number): number {
    let dezena = milhar % 100;
    if (dezena === 0) dezena = 100;
    return Math.ceil(dezena / 4);
  }

  private escolherApontadorPonderado<T extends { share: number }>(pesosAp: T[]): T | null {
    if (!pesosAp || pesosAp.length === 0) return null;
    const total = pesosAp.reduce((a, b) => a + b.share, 0) || 1;
    let roll = Math.random() * total;
    for (const item of pesosAp) {
      roll -= item.share;
      if (roll <= 0) return item;
    }
    return pesosAp[pesosAp.length - 1];
  }

  private gerarGanhadoresDoPremio(
    premio: PremioSorteado,
    componentes: Array<{ modalidade: string; mult: number; valor: number; origem: "propria" | "cupula" }>,
    pesosAp: Array<{ staff: StaffMember; ponto: Territorio | undefined; share: number; taxaComissao: number }>,
    nomesUsados: Set<string>,
    turnoNome: string,
    dia: number
  ): GanhadorBilhete[] {
    const ganhadores: GanhadorBilhete[] = [];

    componentes.forEach(comp => {
      if (comp.valor <= 0.01) return;
      const qtdBilhetes = comp.valor >= 900 ? (Math.random() < 0.5 ? 3 : 2) : comp.valor >= 220 && Math.random() < 0.55 ? 2 : 1;
      const weights = Array.from({ length: qtdBilhetes }, () => 0.5 + Math.random());
      const sumW = weights.reduce((a, b) => a + b, 0);

      let restante = r2(comp.valor);
      for (let i = 0; i < qtdBilhetes; i++) {
        const valorGanho = i === qtdBilhetes - 1 ? r2(restante) : r2(comp.valor * (weights[i] / sumW));
        restante = r2(restante - valorGanho);
        if (valorGanho <= 0) continue;

        let nome = NOMES_APOSTADORES[Math.floor(Math.random() * NOMES_APOSTADORES.length)];
        let tries = 0;
        while (nomesUsados.has(nome) && tries < 10) {
          nome = NOMES_APOSTADORES[Math.floor(Math.random() * NOMES_APOSTADORES.length)];
          tries++;
        }
        nomesUsados.add(nome);

        const ap = this.escolherApontadorPonderado(pesosAp);
        const isCupula = comp.origem === "cupula";

        ganhadores.push({
          dia,
          turnoNome,
          apostador: isCupula ? `Banca Parceira (${nome})` : nome,
          modalidade: comp.modalidade,
          multiplicador: comp.mult,
          premioPos: premio.pos,
          milhar: premio.milhar,
          dezena: premio.dezena,
          grupo: premio.grupo,
          animalNome: premio.animal.nome,
          animalEmoji: premio.animal.emoji,
          aposta: r2(valorGanho / comp.mult),
          ganhou: valorGanho,
          apontadorId: isCupula ? null : ap ? ap.staff.id : null,
          apontadorNome: isCupula ? "Descarga Cúpula" : ap ? ap.staff.nome : "Mesa Central",
          pontoNome: isCupula ? "Consórcio RMPA" : ap && ap.ponto ? `${ap.ponto.cidade} (${ap.ponto.bairro})` : "Sapucaia do Sul"
        });
      }
    });

    return ganhadores;
  }

  public simularUmaExtracao(modoLote: boolean, origemRotulo?: string): ExtracaoResult {
    const s = this.state;
    const calc = this.calcularExposicaoAtual();
    const pesosAp = this.calcularPesosApontadores();
    const metaTurno = { dia: s.dia, turnoNome: TURNOS[s.turnoIdx] };
    const caixaAntes = r2(s.caixaVivo);

    calc.detalhes.forEach(d => {
      const bs = s.statsBanca.bichosStats[d.grupo - 1];
      if (bs) bs.arrecadado = r2(bs.arrecadado + d.bruto);
    });

    const premios: PremioSorteado[] = [];
    for (let i = 0; i < 5; i++) {
      const m = Math.floor(Math.random() * 10000);
      const g = this.milharParaGrupo(m);
      const dz = String(m % 100).padStart(2, "0");
      premios.push({
        pos: i + 1,
        milhar: String(m).padStart(4, "0"),
        dezena: dz,
        grupo: g,
        animal: ANIMAIS[g - 1],
        pagoNestePremio: 0
      });
    }

    let premiosPagos = 0;
    const ganhadoresTurno: GanhadorBilhete[] = [];
    const nomesUsadosTurno = new Set<string>();
    const premiosPorApontador = new Map<string, { total: number; count: number }>();

    premios.forEach(p => {
      const bs = s.statsBanca.bichosStats[p.grupo - 1];
      if (bs) {
        bs.sorteiosTotal++;
        if (p.pos === 1) bs.sorteiosCabeca++;
      }

      const d = calc.detalhes.find(item => item.grupo === p.grupo);
      if (!d) return;

      const basePropria = d.valorRetido;
      const baseCupula = d.cupulaBruto;
      const componentes: Array<{ modalidade: string; mult: number; valor: number; origem: "propria" | "cupula" }> = [];

      const cercProp = r2(basePropria * 0.17 * 3.6);
      const cercCup = r2(baseCupula * 0.17 * 3.6);
      if (cercProp > 0) componentes.push({ modalidade: "Grupo Cercado 1/5", mult: 3.6, valor: cercProp, origem: "propria" });
      if (cercCup > 0) componentes.push({ modalidade: "Grupo Cercado 1/5", mult: 3.6, valor: cercCup, origem: "cupula" });

      if (p.pos === 1) {
        const secoProp = r2(basePropria * 0.24 * 18);
        const secoCup = r2(baseCupula * 0.24 * 18);
        if (secoProp > 0) componentes.push({ modalidade: "Grupo Seco (Cabeça)", mult: 18, valor: secoProp, origem: "propria" });
        if (secoCup > 0) componentes.push({ modalidade: "Grupo Seco (Cabeça)", mult: 18, valor: secoCup, origem: "cupula" });

        const varDz = 0.75 + Math.random() * 0.5;
        const dzProp = r2(basePropria * 0.19 * 0.25 * 60 * varDz);
        const dzCup = r2(baseCupula * 0.19 * 0.25 * 60 * varDz);
        if (dzProp > 0) componentes.push({ modalidade: `Dezena Seca (${p.dezena})`, mult: 60, valor: dzProp, origem: "propria" });
        if (dzCup > 0) componentes.push({ modalidade: `Dezena Seca (${p.dezena})`, mult: 60, valor: dzCup, origem: "cupula" });

        if (Math.random() < 0.025) {
          const centProp = r2(basePropria * 0.08 * 600);
          const centCup = r2(baseCupula * 0.08 * 600);
          const centStr = p.milhar.slice(1);
          if (centProp > 0) componentes.push({ modalidade: `Centena Seca (${centStr})`, mult: 600, valor: centProp, origem: "propria" });
          if (centCup > 0) componentes.push({ modalidade: `Centena Seca (${centStr})`, mult: 600, valor: centCup, origem: "cupula" });
        }

        if (Math.random() < 0.0025) {
          const milProp = r2(basePropria * 0.19 * 4000);
          const milCup = r2(baseCupula * 0.19 * 4000);
          if (milProp > 0) componentes.push({ modalidade: `Milhar Seca (${p.milhar})`, mult: 4000, valor: milProp, origem: "propria" });
          if (milCup > 0) componentes.push({ modalidade: `Milhar Seca (${p.milhar})`, mult: 4000, valor: milCup, origem: "cupula" });
        }

        if (Math.random() < 0.01) {
          const ternoProp = r2(basePropria * 0.13 * 130);
          const ternoCup = r2(baseCupula * 0.13 * 130);
          if (ternoProp > 0) componentes.push({ modalidade: "Terno de Grupo", mult: 130, valor: ternoProp, origem: "propria" });
          if (ternoCup > 0) componentes.push({ modalidade: "Terno de Grupo", mult: 130, valor: ternoCup, origem: "cupula" });
        }
      }

      const bilhetesPremio = this.gerarGanhadoresDoPremio(p, componentes, pesosAp, nomesUsadosTurno, metaTurno.turnoNome, metaTurno.dia);
      let pago = 0;
      bilhetesPremio.forEach(b => {
        pago = r2(pago + b.ganhou);
        if (b.apontadorId) {
          const cur = premiosPorApontador.get(b.apontadorId) || { total: 0, count: 0 };
          cur.total = r2(cur.total + b.ganhou);
          cur.count += 1;
          premiosPorApontador.set(b.apontadorId, cur);
        }
        ganhadoresTurno.push(b);
      });

      p.pagoNestePremio = pago;
      premiosPagos = r2(premiosPagos + pago);
      if (bs) bs.premiosPagos = r2(bs.premiosPagos + pago);
    });

    if (s.territorios.some(t => t.owned && (t.guerraCotacaoTurnos || 0) > 0 && t.cobrindoCotacao) && premiosPagos > 0) {
      premiosPagos = r2(premiosPagos * 1.05);
    }

    if (s.baleiaBancadaTurno && premios[0] && premios[0].grupo !== s.baleiaBancadaTurno.grupo) {
      desbloquearConquista(s, "ach_baleia");
    }
    s.baleiaBancadaTurno = null;

    let comissaoCambistas = 0;
    const resumoApontadores: ResumoApontadorTurno[] = [];
    const ratioDescarga = calc.brutoTotal > 0 ? calc.descargaTotal / calc.brutoTotal : 0;

    pesosAp.forEach(ap => {
      const st = ap.staff;
      if (!st.financas) st.financas = createEmptyStaffFinancas(st.custoContratacao);
      const arrecadado = r2(calc.brutoTotal * ap.share);
      const descarga = r2(arrecadado * ratioDescarga);
      const retido = r2(arrecadado - descarga);
      const retornoDesc = r2(descarga * 0.18);
      const comissao = r2(arrecadado * ap.taxaComissao);
      const salario = r2(st.salarioTurno);
      const custoTurno = r2(comissao + salario);
      const premInfo = premiosPorApontador.get(st.id) || { total: 0, count: 0 };
      const premiosAnotados = r2(premInfo.total);
      const lucroTurno = r2(retido + retornoDesc - comissao - salario - premiosAnotados);

      comissaoCambistas = r2(comissaoCambistas + comissao);
      st.financas.turnosAtivos += 1;
      st.financas.salariosPagos = r2(st.financas.salariosPagos + salario);
      st.financas.comissoesPagas = r2(st.financas.comissoesPagas + comissao);
      st.financas.arrecadadoBruto = r2(st.financas.arrecadadoBruto + arrecadado);
      st.financas.arrecadadoRetido = r2(st.financas.arrecadadoRetido + retido);
      st.financas.descargaGerada = r2(st.financas.descargaGerada + descarga);
      st.financas.retornoDescarga = r2(st.financas.retornoDescarga + retornoDesc);
      st.financas.premiosAnotados = r2(st.financas.premiosAnotados + premiosAnotados);
      st.financas.lucroOperacional = r2(st.financas.lucroOperacional + lucroTurno);
      st.financas.ultimoTurno = {
        arrecadado,
        descarga,
        comissao,
        salario,
        custoTurno,
        premiosAnotados,
        lucroTurno,
        ganhadoresCount: premInfo.count
      };

      resumoApontadores.push({
        id: st.id,
        nome: st.nome,
        avatar: st.avatar,
        pontoNome: ap.ponto ? ap.ponto.cidade : "Central",
        arrecadado,
        custoTurno,
        comissao,
        salario,
        premiosAnotados,
        lucroTurno,
        ganhadoresCount: premInfo.count
      });
    });

    s.staff.filter(st => st.cargo === "Motoboy").forEach(m => {
      if (!m.financas) m.financas = createEmptyStaffFinancas(m.custoContratacao);
      m.financas.turnosAtivos += 1;
      m.financas.salariosPagos = r2(m.financas.salariosPagos + m.salarioTurno);
      m.financas.ultimoTurno = {
        arrecadado: 0,
        descarga: 0,
        comissao: 0,
        salario: r2(m.salarioTurno),
        custoTurno: r2(m.salarioTurno),
        premiosAnotados: 0,
        lucroTurno: r2(-m.salarioTurno),
        ganhadoresCount: 0
      };
    });

    const salariosEquipe = r2(s.staff.reduce((acc, st) => acc + st.salarioTurno, 0) + (s.politicasRH.gerente ? 350 : 0));

    let desvioFraude = 0;
    if (s.staff.some(st => st.traco.nome === "Mão Leve") && !s.politicasRH.gerente && Math.random() < 0.35) {
      desvioFraude = r2(calc.brutoTotal * 0.03);
    }

    let perdaMalote = 0;
    const pontosSemPos = s.territorios.filter(t => t.owned && !t.pos).length;
    const motoboys = s.staff.filter(st => st.cargo === "Motoboy");
    const temPiloto = motoboys.some(m => m.traco.nome === "Piloto da BR-116");
    if (pontosSemPos >= 2 && motoboys.length === 0 && !temPiloto && Math.random() < 0.10) {
      perdaMalote = r2(calc.brutoTotal * 0.08);
    }

    const receitaPropriaRetida = r2(calc.brutoTotal - calc.descargaTotal);
    const receitaLiquidaCupula = r2(calc.cupulaBrutoTotal - calc.comissaoDescargaPagaCupula);

    const lucroOperacionalBruto = r2(
      receitaPropriaRetida -
      comissaoCambistas +
      calc.comissaoDescargaEnviada +
      receitaLiquidaCupula -
      premiosPagos -
      salariosEquipe -
      desvioFraude -
      perdaMalote
    );

    const caixinhaAssistencia = s.politicasRH.caixinha && lucroOperacionalBruto > 0 ? r2(lucroOperacionalBruto * 0.01) : 0;
    const lucroAntesBatida = r2(lucroOperacionalBruto - caixinhaAssistencia);
    s.caixaVivo = r2(s.caixaVivo + lucroAntesBatida);

    const pontosOwned = s.territorios.filter(t => t.owned).length;
    const bocaAbertaCount = s.staff.filter(st => st.traco.nome === "Boca Aberta").length;
    const discretoCount = s.staff.filter(st => st.traco.nome === "Discreto").length;
    const reducaoComunidade = s.comunidade >= 60 ? 2 : s.comunidade >= 35 ? 1 : 0;
    const deltaCalor = Math.max(0.5, 1.5 + pontosOwned * 0.9 + bocaAbertaCount * 2.5 - discretoCount * 1.5 - reducaoComunidade);
    s.calor = Math.min(100, Number((s.calor + deltaCalor).toFixed(1)));

    const alertas: AlertaJogo[] = [];
    let houveBatida = false;
    let multaBatida = 0;
    let houveDerrame = false;
    let socorroDerrame = 0;

    if (desvioFraude > 0) {
      alertas.push({ tipo: "police", titulo: "Desvio Interno", msg: `Cambista "Mão Leve" desviou ${fmt(desvioFraude)} do malote (ative o Gerente de Área).` });
    }
    if (perdaMalote > 0) {
      alertas.push({ tipo: "police", titulo: "Atraso de Malote", msg: `Sem Motoboy na rota, malote atrasou na BR-116 (-${fmt(perdaMalote)}).` });
    }

    alertas.push(...processarCalorEInvestigacoes(s, modoLote, this.registrarMovimentoCaixa));
    alertas.push(...processarAcoesRivais(s, modoLote, this.getLealdadeEfetiva));
    alertas.push(...verificarEleicoesEImprensa(s, modoLote));
    verificarNivelCampanha(s);

    if (s.calor >= 78 && Math.random() < (modoLote ? 0.14 : 0.35)) {
      houveBatida = true;
      multaBatida = r2(Math.max(0, Math.min(s.caixaVivo * 0.28, 3200)));
      if (multaBatida > 0) s.caixaVivo = r2(s.caixaVivo - multaBatida);
      s.calor = Math.max(15, Number((s.calor - 32).toFixed(1)));
      alertas.push({
        tipo: "police",
        titulo: "Operação Pente-Fino",
        msg: `Batida policial nos pontos! ${fmt(multaBatida)} apreendidos.`,
        cutsceneId: "operacao_policial"
      });
    }

    const lucroLiquido = r2(lucroAntesBatida - multaBatida);

    if (s.caixaVivo < 0) {
      houveDerrame = true;
      const divida = Math.abs(s.caixaVivo);
      socorroDerrame = r2(1800 - s.caixaVivo);
      s.credibilidade = Math.max(10, Number((s.credibilidade - 25).toFixed(1)));
      if (s.membroCupula) s.prestigioCupula = Math.max(0, Number((s.prestigioCupula - 18).toFixed(1)));
      s.caixaVivo = 1800;
      alertas.push({
        tipo: "police",
        titulo: "DERRAME NA BANCA",
        msg: `Faltou ${fmt(divida)} para pagar os ganhadores! Credibilidade -25 pts e socorro emergencial de ${fmt(socorroDerrame)} acionado.`
      });
    } else {
      s.credibilidade = Math.min(100, Number((s.credibilidade + 0.6).toFixed(1)));
      if (s.membroCupula && s.cupulaIntakeAtivo && calc.cupulaBrutoTotal > 0) {
        s.prestigioCupula = Math.min(100, Number((s.prestigioCupula + 0.8).toFixed(1)));
      }
    }

    const caixaDepois = r2(s.caixaVivo);
    const sb = s.statsBanca;
    sb.totalExtracoes += 1;
    if (lucroLiquido >= 0) sb.extracoesPositivas += 1;
    else sb.extracoesNegativas += 1;
    sb.arrecadacaoBrutaTotal = r2(sb.arrecadacaoBrutaTotal + calc.brutoTotal);
    sb.descargaEnviadaTotal = r2(sb.descargaEnviadaTotal + calc.descargaTotal);
    sb.retornoDescargaTotal = r2(sb.retornoDescargaTotal + calc.comissaoDescargaEnviada);
    sb.receitaCupulaTotal = r2(sb.receitaCupulaTotal + receitaLiquidaCupula);
    sb.comissoesPagasTotal = r2(sb.comissoesPagasTotal + comissaoCambistas);
    sb.salariosPagosTotal = r2(sb.salariosPagosTotal + salariosEquipe);
    sb.premiosPagosTotal = r2(sb.premiosPagosTotal + premiosPagos);
    sb.caixinhaTotal = r2(sb.caixinhaTotal + caixinhaAssistencia);
    sb.desviosEPerdasTotal = r2(sb.desviosEPerdasTotal + desvioFraude + perdaMalote);
    sb.multasPoliciaisTotal = r2(sb.multasPoliciaisTotal + multaBatida);
    sb.socorroDerrameTotal = r2(sb.socorroDerrameTotal + socorroDerrame);
    sb.lucroLiquidoTotal = r2(sb.lucroLiquidoTotal + lucroLiquido);
    if (houveBatida) sb.batidasTotal += 1;
    if (houveDerrame) sb.derramesTotal += 1;

    if (!sb.melhorExtracao || lucroLiquido > sb.melhorExtracao.valor) {
      sb.melhorExtracao = { dia: metaTurno.dia, turno: metaTurno.turnoNome, valor: lucroLiquido };
    }
    if (!sb.piorExtracao || lucroLiquido < sb.piorExtracao.valor) {
      sb.piorExtracao = { dia: metaTurno.dia, turno: metaTurno.turnoNome, valor: lucroLiquido };
    }

    const origem = origemRotulo || (modoLote ? "Lote" : "Unitária");
    const primeiroPremio = premios[0];

    s.historicoExtracoes.unshift({
      num: sb.totalExtracoes,
      dia: metaTurno.dia,
      turnoNome: metaTurno.turnoNome,
      origem,
      cabeca: `${primeiroPremio.milhar} ${primeiroPremio.animal.nome}`,
      arrecadacaoBruta: calc.brutoTotal,
      descargaEnviada: calc.descargaTotal,
      retornoDescarga: calc.comissaoDescargaEnviada,
      receitaCupula: receitaLiquidaCupula,
      comissaoCambistas,
      salariosEquipe,
      caixinhaAssistencia,
      premiosPagos,
      multaBatida,
      socorroDerrame,
      lucroLiquido,
      caixaAntes,
      caixaDepois,
      saldoLimpoDepois: r2(s.saldoLimpo),
      calorDepois: s.calor
    });
    if (s.historicoExtracoes.length > 180) s.historicoExtracoes.pop();

    this.registrarMovimentoCaixa(
      "extracao",
      `Extração #${sb.totalExtracoes} (${origem}) • ${primeiroPremio.animal.emoji} ${primeiroPremio.animal.nome} (${primeiroPremio.milhar}) | Bruto ${fmt(calc.brutoTotal)} | Prêmios ${fmt(premiosPagos)}`,
      r2(caixaDepois - caixaAntes),
      0
    );

    s.turnosJogados++;
    s.turnoIdx++;
    if (s.turnoIdx >= TURNOS.length) {
      s.turnoIdx = 0;
      s.dia++;
    }

    s.historicoLucro.push(lucroLiquido);
    if (s.historicoLucro.length > 120) s.historicoLucro.shift();

    return {
      ...metaTurno,
      numExtracao: sb.totalExtracoes,
      origem,
      premios,
      ganhadores: ganhadoresTurno.sort((a, b) => b.ganhou - a.ganhou),
      resumoApontadores,
      arrecadacaoBruta: calc.brutoTotal,
      descargaEnviada: calc.descargaTotal,
      retornoDescarga: calc.comissaoDescargaEnviada,
      receitaCupula: receitaLiquidaCupula,
      comissaoCambistas,
      taxaCambista: calc.taxaCambista,
      salariosEquipe,
      caixinhaAssistencia,
      desvioFraude,
      perdaMalote,
      premiosPagos,
      multaBatida,
      socorroDerrame,
      lucroLiquido,
      caixaAntes,
      caixaDepois,
      houveBatida,
      houveDerrame,
      alertas
    };
  }

  public executarDiaCompleto() {
    const s = this.state;
    const diaAlvo = s.dia;
    const turnosRestantes = TURNOS.length - s.turnoIdx;
    const caixaInicial = r2(s.caixaVivo);

    const extracoes: ExtracaoResult[] = [];
    const ganhadoresDia: GanhadorBilhete[] = [];
    let entrouCupula = false;
    let novoPedido: PedidoComunidade | null = null;
    let levelUpRes: { subiu: boolean; novoNivel: number; info?: NivelCampanhaInfo } = { subiu: false, novoNivel: s.nivelCampanha };

    const totais = {
      dia: diaAlvo,
      qtdTurnos: turnosRestantes,
      caixaInicial,
      caixaFinal: caixaInicial,
      arrecadacaoBruta: 0,
      descargaEnviada: 0,
      retornoDescarga: 0,
      receitaCupula: 0,
      comissaoCambistas: 0,
      salariosEquipe: 0,
      caixinhaAssistencia: 0,
      desviosEPerdas: 0,
      premiosPagos: 0,
      multasPoliciais: 0,
      socorroDerrame: 0,
      lucroLiquido: 0,
      batidas: 0,
      derrames: 0,
      alertas: [] as AlertaJogo[]
    };

    const apMapa = new Map<string, ResumoApontadorTurno>();

    for (let i = 0; i < turnosRestantes; i++) {
      const r = this.simularUmaExtracao(false, "Diária");
      extracoes.push(r);
      ganhadoresDia.push(...r.ganhadores);

      totais.arrecadacaoBruta = r2(totais.arrecadacaoBruta + r.arrecadacaoBruta);
      totais.descargaEnviada = r2(totais.descargaEnviada + r.descargaEnviada);
      totais.retornoDescarga = r2(totais.retornoDescarga + r.retornoDescarga);
      totais.receitaCupula = r2(totais.receitaCupula + r.receitaCupula);
      totais.comissaoCambistas = r2(totais.comissaoCambistas + r.comissaoCambistas);
      totais.salariosEquipe = r2(totais.salariosEquipe + r.salariosEquipe);
      totais.caixinhaAssistencia = r2(totais.caixinhaAssistencia + r.caixinhaAssistencia);
      totais.desviosEPerdas = r2(totais.desviosEPerdas + r.desvioFraude + r.perdaMalote);
      totais.premiosPagos = r2(totais.premiosPagos + r.premiosPagos);
      totais.multasPoliciais = r2(totais.multasPoliciais + r.multaBatida);
      totais.socorroDerrame = r2(totais.socorroDerrame + r.socorroDerrame);
      totais.lucroLiquido = r2(totais.lucroLiquido + r.lucroLiquido);
      if (r.houveBatida) totais.batidas++;
      if (r.houveDerrame) totais.derrames++;
      totais.alertas.push(...r.alertas);

      r.resumoApontadores.forEach(ap => {
        const cur = apMapa.get(ap.id) || {
          id: ap.id, nome: ap.nome, avatar: ap.avatar, pontoNome: ap.pontoNome,
          arrecadado: 0, custoTurno: 0, comissao: 0, salario: 0, premiosAnotados: 0, lucroTurno: 0, ganhadoresCount: 0
        };
        cur.arrecadado = r2(cur.arrecadado + ap.arrecadado);
        cur.custoTurno = r2(cur.custoTurno + ap.custoTurno);
        cur.comissao = r2(cur.comissao + ap.comissao);
        cur.salario = r2(cur.salario + ap.salario);
        cur.premiosAnotados = r2(cur.premiosAnotados + ap.premiosAnotados);
        cur.lucroTurno = r2(cur.lucroTurno + ap.lucroTurno);
        cur.ganhadoresCount += ap.ganhadoresCount;
        apMapa.set(ap.id, cur);
      });

      const gen = this.gerarDemandaTurno(i < turnosRestantes - 1);
      if (gen.entrouCupula) entrouCupula = true;
      if (gen.novoPedido) novoPedido = gen.novoPedido;
      if (gen.levelUp.subiu) levelUpRes = gen.levelUp;
    }

    totais.caixaFinal = r2(s.caixaVivo);
    this.saveGame();

    return {
      ...totais,
      extracoes,
      ganhadores: ganhadoresDia.sort((a, b) => b.ganhou - a.ganhou),
      resumoApontadores: Array.from(apMapa.values()),
      entrouCupula,
      novoPedido,
      levelUp: levelUpRes
    };
  }

  public executarLote(qtdTurnos: number, rotulo: string) {
    const s = this.state;
    const diaInicio = s.dia;
    const caixaInicial = r2(s.caixaVivo);

    const resumo = {
      rotulo,
      qtdTurnos,
      diaInicio,
      diaFim: diaInicio,
      caixaInicial,
      caixaFinal: caixaInicial,
      turnosPositivos: 0,
      turnosNegativos: 0,
      arrecadacaoBruta: 0,
      descargaEnviada: 0,
      retornoDescarga: 0,
      receitaCupula: 0,
      comissaoCambistas: 0,
      salariosEquipe: 0,
      caixinhaAssistencia: 0,
      premiosPagos: 0,
      desviosEPerdas: 0,
      multasPoliciais: 0,
      socorroDerrame: 0,
      lucroLiquido: 0,
      batidas: 0,
      derrames: 0,
      margemPct: 0,
      entrouCupula: false,
      novoPedido: null as PedidoComunidade | null,
      levelUp: { subiu: false, novoNivel: s.nivelCampanha } as { subiu: boolean; novoNivel: number; info?: NivelCampanhaInfo }
    };

    for (let i = 0; i < qtdTurnos; i++) {
      if (s.lMax > s.caixaVivo * 0.45 && s.caixaVivo > 2000) {
        s.lMax = Math.max(600, Math.floor((s.caixaVivo * 0.35) / 100) * 100);
      }

      const r = this.simularUmaExtracao(true, rotulo);
      resumo.arrecadacaoBruta = r2(resumo.arrecadacaoBruta + r.arrecadacaoBruta);
      resumo.descargaEnviada = r2(resumo.descargaEnviada + r.descargaEnviada);
      resumo.retornoDescarga = r2(resumo.retornoDescarga + r.retornoDescarga);
      resumo.receitaCupula = r2(resumo.receitaCupula + r.receitaCupula);
      resumo.comissaoCambistas = r2(resumo.comissaoCambistas + r.comissaoCambistas);
      resumo.salariosEquipe = r2(resumo.salariosEquipe + r.salariosEquipe);
      resumo.caixinhaAssistencia = r2(resumo.caixinhaAssistencia + r.caixinhaAssistencia);
      resumo.premiosPagos = r2(resumo.premiosPagos + r.premiosPagos);
      resumo.desviosEPerdas = r2(resumo.desviosEPerdas + r.desvioFraude + r.perdaMalote);
      resumo.multasPoliciais = r2(resumo.multasPoliciais + r.multaBatida);
      resumo.socorroDerrame = r2(resumo.socorroDerrame + r.socorroDerrame);
      resumo.lucroLiquido = r2(resumo.lucroLiquido + r.lucroLiquido);

      if (r.lucroLiquido >= 0) resumo.turnosPositivos++;
      else resumo.turnosNegativos++;
      if (r.houveBatida) resumo.batidas++;
      if (r.houveDerrame) resumo.derrames++;

      const gen = this.gerarDemandaTurno(i < qtdTurnos - 1);
      if (gen.entrouCupula) resumo.entrouCupula = true;
      if (gen.novoPedido) resumo.novoPedido = gen.novoPedido;
      if (gen.levelUp.subiu) resumo.levelUp = gen.levelUp;
    }

    if (!s.pedidoComunitarioAtual) {
      resumo.novoPedido = this.sortearPedidoComunitario();
    }

    resumo.diaFim = s.dia;
    resumo.caixaFinal = r2(s.caixaVivo);
    resumo.margemPct = resumo.arrecadacaoBruta > 0 ? (resumo.lucroLiquido / resumo.arrecadacaoBruta) * 100 : 0;

    this.saveGame();
    return resumo;
  }
}

export const engine = new GameEngine();
