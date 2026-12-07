import { audioManager } from "../audio/audioManager";
import { engine, fmt } from "../core/engine";
import {
  apoiarCandidatoEleicao,
  auditarApontador,
  calcularCustoPresente,
  contraAtacarRival,
  convencerComercio,
  decidirApostaBaleia,
  esfriarPonto,
  getFaseInvestigacao,
  initSistemasState,
  investigarAutoridade,
  isFederalSabado,
  negociarAutoridade,
  responderCriseImprensa
} from "../core/sistemas";
import {
  buildApostaBaleiaCutscene,
  buildAuditoriaCutscene,
  buildCampanhaEleicaoCutscene,
  buildContraAtaqueRivalCutscene,
  buildConvencerComercioCutscene,
  buildCriseImprensaCutscene,
  buildDossieAutoridadeCutscene,
  buildNegociacaoAutoridadeCutscene
} from "../data/actionCutscenes";
import { CUTSCENES } from "../data/cutscenes";
import { CANDIDATOS_ELEICAO, CONQUISTAS_DEF, NIVEIS_CAMPANHA, PRESENTES_AUTORIDADE } from "../data/sistemas_avancados";
import { getUniqueAvatar } from "./avatarStudio";
import { cutscenePlayer } from "./cutscenes";
import { rpgDice } from "./diceRoller";

export interface UiHooks {
  toast: (msg: string) => void;
  addFeed: (tipo: string, tag: string, texto: string, onClickFn?: () => void) => void;
  renderTudo: () => void;
  switchTab: (tabId: string) => void;
}

export function createSistemasUi(hooks: UiHooks) {
  function toggleSfxUI(): void {
    const isMuted = audioManager.toggleMute();
    const ic = document.getElementById("sfx-icon");
    if (ic) ic.innerText = isMuted ? "volume_off" : "volume_up";
    if (!isMuted) audioManager.play("click");
    hooks.toast(isMuted ? "Som geral silenciado." : "Efeitos sonoros ativados.");
  }

  function toggleMusicUI(): void {
    const isMusicMuted = audioManager.toggleMusic();
    const ic = document.getElementById("music-icon");
    if (ic) ic.innerText = isMusicMuted ? "music_off" : "music_note";
    hooks.toast(isMusicMuted ? "Trilha Funk pausada." : "Trilha Funk ligada!");
  }

  function toggleVoiceUI(): void {
    const isVoiceMuted = audioManager.toggleVoice();
    const ic = document.getElementById("voice-icon");
    if (ic) ic.innerText = isVoiceMuted ? "voice_over_off" : "record_voice_over";
    hooks.toast(isVoiceMuted ? "Narração gaúcha desativada." : "Narração gaúcha (Porto Alegre) ativada!");
  }

  function replayCutsceneUI(scriptId: string): void {
    cutscenePlayer.playById(scriptId, engine.state, { force: true });
  }

  function esfriarPontoUI(territorioId: string): void {
    if (esfriarPonto(engine.state, territorioId)) {
      audioManager.play("click");
      hooks.toast("❄️ Ponto fechado temporariamente por 6 turnos para esfriar o calor policial.");
      engine.gerarDemandaTurno(true);
      engine.saveGame();
      hooks.renderTudo();
    }
  }

  async function convencerComercioUI(territorioId: string, comercioId: string): Promise<void> {
    const s = engine.state;
    const t = s.territorios.find(x => x.id === territorioId && x.owned);
    const c = t?.comercios?.find(x => x.id === comercioId);
    if (!t || !c || c.convencido) return;
    if (s.comunidade < c.comunidadeMin) {
      audioManager.play("alert");
      hooks.toast(`Falta Comunidade! Precisa de ${c.comunidadeMin}/100 para convencer ${c.dono} (${c.nome}).`);
      return;
    }
    if (s.caixaVivo < c.custoAcerto && s.saldoLimpo < c.custoAcerto) {
      audioManager.play("alert");
      hooks.toast(`Saldo insuficiente (${fmt(c.custoAcerto)}) para montar o ponto em ${c.nome}.`);
      return;
    }

    const cd = Math.min(11, 7 + Math.floor(c.comunidadeMin / 28));
    const roll = await rpgDice.roll(s, {
      titulo: `Convencer ${c.nome}`,
      subtitulo: `Teste de Carisma Comunitário para ${c.dono} aceitar o bloquinho da ${s.perfil.nomeBanca} no balcão.`,
      skill: "carisma",
      cd,
      targetName: `${c.dono} (${c.nome})`,
      targetAvatar: getUniqueAvatar("Seu Antônio (Sócio)")
    });

    if (!roll.ok) {
      hooks.toast(`🎲 ${c.dono} ficou na dúvida nos dados (${roll.total} vs CD ${cd}). Tente de novo ou suba Carisma!`);
      hooks.addFeed("log", "Negociação de Comércio", `${c.dono} (${c.nome}) não fechou ainda (dados ${roll.total} vs CD ${cd}).`);
      engine.saveGame();
      hooks.renderTudo();
      return;
    }

    const res = convencerComercio(s, territorioId, comercioId, engine.registrarMovimentoCaixa);
    if (res.ok && res.territorio && res.comercio) {
      if (roll.critico) {
        const reembolso = Math.round(c.custoAcerto * 0.25);
        s.caixaVivo = Number((s.caixaVivo + reembolso).toFixed(2));
        s.credibilidade = Math.min(100, Number((s.credibilidade + 3).toFixed(1)));
        hooks.toast(`💥 CRÍTICO! ${c.dono} deu 25% de desconto (+${fmt(reembolso)}) e fechou na hora!`);
      } else {
        hooks.toast(res.msg);
      }
      hooks.addFeed("log", "Novo Comércio Parceiro", res.msg);
      engine.gerarDemandaTurno(true);
      engine.saveGame();
      hooks.renderTudo();
      cutscenePlayer.playScript(buildConvencerComercioCutscene(res.territorio, res.comercio));
    }
  }

  async function investigarAutoridadeUI(autId: string): Promise<void> {
    const s = engine.state;
    const aut = s.autoridades.find(a => a.id === autId);
    if (!aut || aut.descoberto) {
      hooks.toast("Autoridade já investigada.");
      return;
    }
    if (s.caixaVivo < 400) {
      audioManager.play("alert");
      hooks.toast("Caixa vivo insuficiente (R$ 400).");
      return;
    }

    const roll = await rpgDice.roll(s, {
      titulo: `Levantar Dossiê: ${aut.nome}`,
      subtitulo: `Teste de Malandragem & Rua para Juca Malote descobrir o ponto fraco em ${aut.eixoNome}.`,
      skill: "malandragem",
      cd: 7,
      targetName: aut.nome,
      targetAvatar: getUniqueAvatar(aut.id)
    });

    if (!roll.ok) {
      s.caixaVivo = Number(Math.max(0, s.caixaVivo - 150).toFixed(2));
      engine.registrarMovimentoCaixa("politica", `Informante falhou no dossiê de ${aut.nome}`, -150, 0);
      hooks.toast(`🎲 O informante se atrapalhou (${roll.total} vs CD 7). R$ 150 gastos em pista fria.`);
      engine.saveGame();
      hooks.renderTudo();
      return;
    }

    const res = investigarAutoridade(s, autId, engine.registrarMovimentoCaixa);
    audioManager.play(res.ok ? "radio" : "alert");
    hooks.toast(res.msg);
    if (res.ok) {
      hooks.addFeed("log", "Inteligência de Rua", res.msg);
      engine.saveGame();
      hooks.renderTudo();
      cutscenePlayer.playScript(buildDossieAutoridadeCutscene(aut));
    }
  }

  async function negociarAutoridadeUI(autId: string, presenteId: string): Promise<void> {
    const s = engine.state;
    const aut = s.autoridades.find(a => a.id === autId);
    const pres = PRESENTES_AUTORIDADE.find(p => p.id === presenteId);
    if (!aut || !pres) return;
    const custoCalc = calcularCustoPresente(s, aut, pres).custo;

    // Pré-validação de saldo antes de rolar os dados
    const temSaldo =
      pres.moeda === "vivo"
        ? s.caixaVivo >= custoCalc
        : pres.moeda === "limpo"
          ? s.saldoLimpo >= custoCalc
          : s.saldoLimpo >= custoCalc || s.caixaVivo >= custoCalc;
    if (!temSaldo) {
      audioManager.play("alert");
      hooks.toast(`Saldo insuficiente para ofertar ${pres.nome} (${fmt(custoCalc)}).`);
      return;
    }

    const acertouDesejoPre = aut.desejoOculto === pres.id;
    const cd = Math.min(12, 7 + Math.floor(aut.integridade / 25));
    const roll = await rpgDice.roll(s, {
      titulo: `Ofertar ${pres.nome}`,
      subtitulo: `Teste de Lábia & Negociação para convencer ${aut.nome} (${aut.eixoNome}).`,
      skill: "labia",
      cd,
      targetName: aut.nome,
      targetAvatar: getUniqueAvatar(aut.id),
      extraBonus: acertouDesejoPre ? 3 : 0,
      extraBonusLabel: acertouDesejoPre ? "Presente Certo" : undefined
    });

    if (!roll.ok) {
      const aumentoInv = roll.falhaCritica ? 12 : 5;
      aut.investigacao = Math.min(99, Number((aut.investigacao + aumentoInv).toFixed(1)));
      hooks.addFeed("police", "Negociação Falhou nos Dados!", `${aut.nome} desconfiou da abordagem (${roll.total} vs CD ${cd}). Inquérito +${aumentoInv}%.`);
      hooks.toast(`🎲 ${aut.nome} travou a conversa nos dados (${roll.total} vs CD ${cd})! Inquérito +${aumentoInv}%.`);
      engine.saveGame();
      hooks.renderTudo();
      if (roll.falhaCritica) {
        cutscenePlayer.playScript(buildNegociacaoAutoridadeCutscene(aut, pres, custoCalc, { ok: false, backfire: true }));
      }
      return;
    }

    const res = negociarAutoridade(s, autId, presenteId, engine.registrarMovimentoCaixa);
    if (res.backfire) {
      audioManager.play("siren");
      hooks.addFeed("police", "Suborno Recusado!", res.msg);
    } else if (res.ok) {
      if (roll.critico) {
        aut.neutroTurnos += 4;
        aut.investigacao = Math.max(0, Number((aut.investigacao - 12).toFixed(1)));
      }
      audioManager.play(res.acertouDesejo ? "levelUp" : "cash");
      hooks.addFeed("cupula", "Acordo com Autoridade", res.msg);
    }
    hooks.toast(roll.critico && res.ok ? `💥 CRÍTICO! ${res.msg} (+4 turnos extras de trégua!)` : res.msg);
    engine.saveGame();
    hooks.renderTudo();
    if (res.ok || res.backfire) {
      cutscenePlayer.playScript(buildNegociacaoAutoridadeCutscene(aut, pres, custoCalc, res));
    }
  }

  async function contraAtacarRivalUI(territorioId: string, acao: "cobrir" | "campanha" | "cupula" | "expulsar"): Promise<void> {
    const s = engine.state;
    const t = s.territorios.find(x => x.id === territorioId);
    if (!t || !t.owned || !t.rival || t.rivalExpulso) return;

    const cd = acao === "expulsar" ? 10 : acao === "cupula" ? 8 : 8;
    const roll = await rpgDice.roll(s, {
      titulo: acao === "expulsar" ? `Expulsar ${t.rival} de ${t.cidade}` : `Contra-ataque em ${t.cidade}`,
      subtitulo: `Teste de Império & Intimidação na peleia contra ${t.rival}.`,
      skill: "intimidacao",
      cd,
      targetName: t.rival,
      targetAvatar: getUniqueAvatar(t.rival)
    });

    if (!roll.ok) {
      s.calor = Math.min(100, Number((s.calor + (roll.falhaCritica ? 8 : 3)).toFixed(1)));
      hooks.addFeed("police", "Peleia Travada nos Dados", `${t.rival} segurou tua investida em ${t.cidade} (${roll.total} vs CD ${cd}).`);
      hooks.toast(`🎲 ${t.rival} segurou a investida nos dados (${roll.total} vs CD ${cd})! Suba Intimidação.`);
      engine.saveGame();
      hooks.renderTudo();
      return;
    }

    const res = contraAtacarRival(s, territorioId, acao, engine.registrarMovimentoCaixa);
    audioManager.play(res.ok ? "cash" : "alert");
    if (res.ok) {
      if (roll.critico && acao !== "expulsar") {
        t.dominioPct = Math.min(100, (t.dominioPct || 55) + 10);
      }
      hooks.toast(roll.critico ? `💥 CRÍTICO! ${res.msg}` : res.msg);
      hooks.addFeed("cupula", "Disputa Territorial", res.msg);
      engine.gerarDemandaTurno(true);
      engine.saveGame();
      hooks.renderTudo();
      cutscenePlayer.playScript(buildContraAtaqueRivalCutscene(t, acao));
    } else {
      hooks.toast(res.msg);
    }
  }

  function decidirApostaBaleiaUI(decisao: "bancar" | "descarregar" | "recusar"): void {
    const baleiaAntes = engine.state.apostaBaleiaAtual ? { ...engine.state.apostaBaleiaAtual } : null;
    const res = decidirApostaBaleia(engine.state, decisao, engine.registrarMovimentoCaixa);
    audioManager.play(decisao === "descarregar" ? "cash" : "stamp");
    hooks.toast(res.msg);
    if (res.ok) {
      hooks.addFeed("news", "Aposta Baleia (VIP)", res.msg);
      engine.saveGame();
      hooks.renderTudo();
      if (baleiaAntes) cutscenePlayer.playScript(buildApostaBaleiaCutscene(baleiaAntes, decisao));
    }
  }

  function auditarApontadorUI(staffId: string): void {
    const st = engine.state.staff.find(x => x.id === staffId);
    const res = auditarApontador(engine.state, staffId, engine.getLealdadeEfetiva, engine.registrarMovimentoCaixa);
    audioManager.play(res.fraude ? "alert" : "cash");
    hooks.toast(res.msg);
    if (res.ok) {
      hooks.addFeed(res.fraude ? "police" : "log", "Auditoria de Talão", res.msg);
      engine.saveGame();
      hooks.renderTudo();
      if (st) cutscenePlayer.playScript(buildAuditoriaCutscene(st, Boolean(res.fraude)));
    }
  }

  function apoiarCandidatoEleicaoUI(candId: string): void {
    const cand = CANDIDATOS_ELEICAO.find(c => c.id === candId);
    const res = apoiarCandidatoEleicao(engine.state, candId, engine.registrarMovimentoCaixa);
    audioManager.play(res.ok ? "cash" : "alert");
    hooks.toast(res.msg);
    if (res.ok) {
      hooks.addFeed("cupula", "Campanha Eleitoral", res.msg);
      engine.saveGame();
      hooks.renderTudo();
      if (cand) {
        const aportes = engine.state.eleicoes.investimentos[cand.eixo] || 1;
        cutscenePlayer.playScript(buildCampanhaEleicaoCutscene(cand, aportes, cand.custoApoio));
      }
    }
  }

  function responderCriseImprensaUI(acao: "assessoria" | "social" | "ignorar"): void {
    const criseAntes = engine.state.criseImprensaAtual ? { ...engine.state.criseImprensaAtual } : null;
    const res = responderCriseImprensa(engine.state, acao, engine.registrarMovimentoCaixa);
    audioManager.play(res.ok ? "click" : "alert");
    hooks.toast(res.msg);
    if (res.ok) {
      hooks.addFeed("news", "Imprensa & CPI", res.msg);
      engine.saveGame();
      hooks.renderTudo();
      if (criseAntes) cutscenePlayer.playScript(buildCriseImprensaCutscene(criseAntes, acao));
    }
  }

  function renderMesaSpecialBanners(): void {
    const box = document.getElementById("mesa-special-banners");
    if (!box) return;
    const s = engine.state;
    const parts: string[] = [];

    if (s.nivelCampanha >= 2) {
      const autsCriticas = (s.autoridades || []).filter(a => a.investigacao >= 80 && a.neutroTurnos === 0);
      autsCriticas.forEach(a => {
        parts.push(`
          <div class="m3-special-banner m3-banner-error" style="cursor:pointer;" onclick="VE.switchTab('poder')">
            <img src="${getUniqueAvatar(a.id)}" alt="${a.nome}" class="m3-avatar-sm" />
            <div style="flex:1; min-width:200px;">
              <strong>🚨 ALERTA POLICIAL: ${a.nome} EM ${Math.round(a.investigacao)}% DE INVESTIGAÇÃO!</strong>
              <div class="m3-body-xs">Operação iminente em ${a.eixoNome}! Clique para negociar ou esfriar o ponto antes de 100%.</div>
            </div>
            <span class="m3-chip-solid" style="background:var(--md-error);">Agir Agora</span>
          </div>
        `);
      });
    }

    if (isFederalSabado(s)) {
      parts.push(`
        <div class="m3-special-banner m3-banner-gold">
          <span class="material-symbols-rounded">stars</span>
          <div style="flex:1;">
            <strong>LOTERIA FEDERAL DE SÁBADO (2,5x VOLUME!)</strong>
            <div class="m3-body-xs">Movimento especial de fim de semana ativo! Calibre bem o Teto de Retenção (L_max) antes de rodar.</div>
          </div>
        </div>
      `);
    }

    if (s.apostaBaleiaAtual) {
      const b = s.apostaBaleiaAtual;
      parts.push(`
        <div class="m3-special-banner m3-banner-purple">
          <div style="flex:1; min-width:220px;">
            <span class="m3-chip-solid" style="background:var(--md-purple); margin-bottom:4px;">🐋 APOSTA BALEIA (VIP • NÍVEL 3)</span>
            <div><strong>${b.cliente}</strong> quer apostar <strong>${fmt(b.valor)}</strong> no <strong>${b.animalEmoji} ${b.animalNome} (G${String(b.grupo).padStart(2, "0")})</strong>!</div>
            <div class="m3-body-xs m3-muted">Se bater na cabeça, paga até ${fmt(b.premioSeBater)}. Se descarregar agora, você lucra +${fmt(b.valor * 0.18)} sem risco.</div>
          </div>
          <div class="m3-chip-group">
            <button class="m3-btn-filled m3-btn-sm" onclick="VE.decidirApostaBaleiaUI('bancar')">Bancar no Peito</button>
            <button class="m3-btn-tonal-sm" onclick="VE.decidirApostaBaleiaUI('descarregar')">Descarregar (+${fmt(b.valor * 0.18)})</button>
            <button class="m3-text-btn-danger" onclick="VE.decidirApostaBaleiaUI('recusar')">Recusar</button>
          </div>
        </div>
      `);
    }

    if (s.criseImprensaAtual) {
      parts.push(`
        <div class="m3-special-banner m3-banner-error" style="cursor:pointer;" onclick="VE.switchTab('poder')">
          <span class="material-symbols-rounded">newspaper</span>
          <div style="flex:1;">
            <strong>CRISE DE IMPRENSA / CPI ATIVA!</strong>
            <div class="m3-body-xs">${s.criseImprensaAtual.titulo} — Clique para responder na aba Poder &amp; Polícia.</div>
          </div>
          <span class="m3-chip-solid" style="background:var(--md-error);">Responder</span>
        </div>
      `);
    }

    box.innerHTML = parts.join("");
  }

  function renderPoderView(): void {
    const root = document.getElementById("poder-view-root");
    if (!root) return;
    const s = engine.state;
    initSistemasState(s);

    const nivelAtual = s.nivelCampanha || 1;
    const infoNivel = NIVEIS_CAMPANHA.find(n => n.nivel === nivelAtual) || NIVEIS_CAMPANHA[0];

    const levelsStrip = NIVEIS_CAMPANHA.map(n => {
      const done = nivelAtual > n.nivel;
      const active = nivelAtual === n.nivel;
      return `
        <div class="m3-level-step ${active ? "active" : done ? "done" : "locked"}">
          <div class="m3-level-num">${done ? "✓" : n.nivel}</div>
          <div style="min-width:0;">
            <strong>Nível ${n.nivel}</strong>
            <div class="m3-body-xs m3-muted">${n.subtitulo}</div>
          </div>
        </div>
      `;
    }).join("");

    let autoridadesHtml = "";
    if (nivelAtual < 2) {
      autoridadesHtml = `
        <div class="m3-card m3-locked-card">
          <span class="m3-chip-tonal">🔒 Desbloqueia no Nível 2</span>
          <h2 class="m3-title-md">Investigações Policiais &amp; "Todo Mundo Tem Seu Preço"</h2>
          <p class="m3-body-sm m3-muted">${NIVEIS_CAMPANHA[0].metaTexto}</p>
        </div>
      `;
    } else {
      const autCards = s.autoridades.map(aut => {
        const fase = getFaseInvestigacao(aut.investigacao);
        const ptsEixo = s.territorios.filter(t => t.owned && t.eixoPolicial === aut.eixo);
        const maxCalor = ptsEixo.length > 0 ? Math.max(...ptsEixo.map(t => Math.round(t.calorLocal || 0))) : 0;

        const presentesBtns = PRESENTES_AUTORIDADE.map(pres => {
          const { custo, descontoMotivo } = calcularCustoPresente(s, aut, pres);
          const isMatch = aut.descoberto && aut.desejoOculto === pres.id;
          const moedaLbl = pres.moeda === "vivo" ? "Vivo" : pres.moeda === "limpo" ? "Limpo" : "Limpo/Vivo";
          return `
            <button class="m3-gift-btn ${isMatch ? "match" : ""}" onclick="VE.negociarAutoridadeUI('${aut.id}', '${pres.id}')" title="${pres.desc}">
              <span class="material-symbols-rounded">${pres.icone}</span>
              <div style="flex:1; min-width:0;">
                <strong>${pres.nome} ${isMatch ? "★" : ""}</strong>
                <div class="m3-body-xs m3-muted">${descontoMotivo ? descontoMotivo + " • " : ""}${moedaLbl}</div>
              </div>
              <span class="m3-btn-price">${fmt(custo)}</span>
            </button>
          `;
        }).join("");

        return `
          <div class="m3-staff-card">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; flex-wrap:wrap;">
              <div style="display:flex; align-items:center; gap:10px; min-width:0; flex:1;">
                <img src="${getUniqueAvatar(aut.id)}" alt="${aut.nome}" class="m3-avatar-md" />
                <div style="min-width:0;">
                  <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                    <strong>${aut.nome}</strong>
                    <span class="m3-chip-tonal ${aut.neutroTurnos > 0 ? "tone-bg-green" : fase.tone === "red" ? "tone-bg-red" : ""}">${aut.status}</span>
                  </div>
                  <div class="m3-body-xs m3-muted">${aut.cargo} • ${aut.eixoNome}</div>
                </div>
              </div>
              ${!aut.descoberto ? `
                <button class="m3-btn-tonal-sm" onclick="VE.investigarAutoridadeUI('${aut.id}')">
                  <span class="material-symbols-rounded">search</span>
                  <span>Levantar Dossiê (R$ 400)</span>
                </button>
              ` : `<span class="m3-chip-tonal">${aut.perfilLabel} • Integridade ${aut.integridade}</span>`}
            </div>

            <div>
              <div style="display:flex; justify-content:space-between; font-size:0.72rem; margin-bottom:4px;">
                <span>Progresso do Inquérito (${fase.nome})</span>
                <strong class="${aut.investigacao >= 65 ? "tone-red" : ""}">${Math.round(aut.investigacao)}%</strong>
              </div>
              <div class="m3-prog-track"><div class="m3-prog-fill ${aut.investigacao >= 65 ? "danger" : ""}" style="width:${Math.min(100, Math.round(aut.investigacao))}%;"></div></div>
              <div class="m3-body-xs m3-muted" style="margin-top:3px;">Pontos seus no eixo: <strong>${ptsEixo.length}</strong> • Maior calor local: <strong>${maxCalor}%</strong></div>
            </div>

            ${aut.descoberto ? `
              <div class="m3-surface-note m3-body-xs"><strong>💡 Inteligência de Rua:</strong> ${aut.desejoDica}</div>
            ` : `
              <div class="m3-body-xs m3-muted">Perfil oculto — levante o dossiê antes de oferecer dinheiro vivo, ou corre risco de ofender um delegado correto!</div>
            `}
            <div class="m3-gift-grid">${presentesBtns}</div>
          </div>
        `;
      }).join("");

      autoridadesHtml = `
        <div class="m3-card">
          <div class="m3-card-head">
            <div>
              <span class="m3-chip-tonal tone-bg-green">✓ Nível 2 Desbloqueado</span>
              <h2 class="m3-title-md" style="margin-top:4px;">Investigações &amp; Autoridades ("Todo Mundo Tem Seu Preço")</h2>
              <p class="m3-body-xs m3-muted">Oferecer dinheiro vivo a delegados corretos ou linha-dura gera escândalo e acelera o inquérito! Descubra o presente certo.</p>
            </div>
          </div>
          <div class="m3-grid-2">${autCards}</div>
        </div>
      `;
    }

    let rivaisHtml = "";
    if (nivelAtual < 3) {
      rivaisHtml = `
        <div class="m3-card m3-locked-card">
          <span class="m3-chip-tonal">🔒 Desbloqueia no Nível 3</span>
          <h2 class="m3-title-md">Guerra Territorial com Rivais, Apostas Baleia &amp; Federal de Sábado</h2>
          <p class="m3-body-sm m3-muted">${NIVEIS_CAMPANHA[1].metaTexto}</p>
        </div>
      `;
    } else {
      const disputados = s.territorios.filter(t => t.owned && t.rival && !t.rivalExpulso);
      const dispHtml = disputados.length === 0
        ? `<div class="m3-body-sm m3-muted">Nenhum território conquistado em disputa ativa. Conquiste pontos com rivais no Mapa da RMPA!</div>`
        : disputados.map(t => `
            <div class="m3-staff-card">
              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
                <div style="display:flex; align-items:center; gap:10px; min-width:0;">
                  <img src="${getUniqueAvatar(t.rival || "Rival")}" alt="${t.rival || "Rival"}" class="m3-avatar-sm" />
                  <div>
                    <strong>${t.nome} (${t.cidade})</strong>
                    <div class="m3-body-xs m3-muted">Rival: <strong>${t.rival}</strong> • Calor local: ${Math.round(t.calorLocal || 0)}%</div>
                  </div>
                </div>
                ${(t.guerraCotacaoTurnos || 0) > 0 ? `<span class="m3-chip-solid" style="background:var(--md-error);">⚔️ GUERRA 20x (${t.guerraCotacaoTurnos}t)</span>` : `<span class="m3-chip-tonal">Domínio ${t.dominioPct}%</span>`}
              </div>
              <div class="m3-prog-track"><div class="m3-prog-fill" style="width:${t.dominioPct}%;"></div></div>
              <div class="m3-chip-group">
                ${(t.guerraCotacaoTurnos || 0) > 0 && !t.cobrindoCotacao ? `<button class="m3-btn-filled m3-btn-sm" onclick="VE.contraAtacarRivalUI('${t.id}','cobrir')">Cobrir 20x (+10% Dom.)</button>` : ""}
                <button class="m3-btn-tonal-sm" onclick="VE.contraAtacarRivalUI('${t.id}','campanha')">Campanha de Rua (R$ 1.800)</button>
                <button class="m3-btn-tonal-sm" ${!s.membroCupula || s.prestigioCupula < 20 ? "disabled" : ""} onclick="VE.contraAtacarRivalUI('${t.id}','cupula')">Arbitrar na Cúpula (-20 Prest.)</button>
                <button class="m3-btn-filled m3-btn-success m3-btn-sm" ${(t.dominioPct || 0) < 80 ? "disabled" : ""} onclick="VE.contraAtacarRivalUI('${t.id}','expulsar')">Expulsar Rival (${fmt(3500 * t.tier)})</button>
              </div>
            </div>
          `).join("");

      rivaisHtml = `
        <div class="m3-card">
          <div class="m3-card-head">
            <div>
              <span class="m3-chip-tonal tone-bg-green">✓ Nível 3 Desbloqueado</span>
              <h2 class="m3-title-md" style="margin-top:4px;">Guerra Territorial Ativa com Bancas Rivais</h2>
              <p class="m3-body-xs m3-muted">Eleve seu domínio até 80%+ para comprar a saída definitiva do rival!</p>
            </div>
          </div>
          <div class="m3-grid-2">${dispHtml}</div>
        </div>
      `;
    }

    let eleicoesHtml = "";
    if (nivelAtual < 4) {
      eleicoesHtml = `
        <div class="m3-card m3-locked-card">
          <span class="m3-chip-tonal">🔒 Desbloqueia no Nível 4</span>
          <h2 class="m3-title-md">Eleições Municipais na RMPA &amp; Crises de Imprensa / CPI</h2>
          <p class="m3-body-sm m3-muted">${NIVEIS_CAMPANHA[2].metaTexto}</p>
        </div>
      `;
    } else {
      const diasFaltam = Math.max(0, s.eleicoes.proximoDia - s.dia);
      const criseCard = s.criseImprensaAtual ? `
        <div class="m3-warning-box" style="flex-direction:column; align-items:stretch; gap:8px;">
          <div><strong>📰 ${s.criseImprensaAtual.titulo}</strong><div class="m3-body-xs">${s.criseImprensaAtual.desc}</div></div>
          <div class="m3-chip-group">
            <button class="m3-btn-filled m3-btn-sm" onclick="VE.responderCriseImprensaUI('assessoria')">Assessoria (${fmt(s.criseImprensaAtual.custoAssessoria)} Limpo)</button>
            <button class="m3-btn-tonal-sm" onclick="VE.responderCriseImprensaUI('social')">Obra Social (${fmt(s.criseImprensaAtual.custoObraSocial)})</button>
            <button class="m3-text-btn-danger" onclick="VE.responderCriseImprensaUI('ignorar')">Ignorar</button>
          </div>
        </div>
      ` : "";

      const candCards = CANDIDATOS_ELEICAO.map(c => {
        const eleito = (s.eleicoes.eleitos || []).includes(c.eixo);
        const aportes = s.eleicoes.investimentos[c.eixo] || 0;
        return `
          <div class="m3-staff-card">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:10px;">
              <div style="display:flex; align-items:center; gap:10px; min-width:0; flex:1;">
                <img src="${getUniqueAvatar(c.id)}" alt="${c.nome}" class="m3-avatar-md" />
                <div style="min-width:0;">
                  <strong>${c.nome}</strong>
                  <div class="m3-body-xs m3-muted">${c.cidade} • ${c.bonusDesc}</div>
                </div>
              </div>
              ${eleito ? `<span class="m3-chip-tonal tone-bg-green">ELEITO ✓</span>` : `<span class="m3-chip-tonal">${aportes} aporte(s)</span>`}
            </div>
            <button class="m3-btn-tonal" ${s.saldoLimpo < c.custoApoio ? "disabled" : ""} onclick="VE.apoiarCandidatoEleicaoUI('${c.id}')">
              <span>Financiar Campanha (Saldo Limpo PJ)</span>
              <strong>${fmt(c.custoApoio)}</strong>
            </button>
          </div>
        `;
      }).join("");

      eleicoesHtml = `
        <div class="m3-card">
          <div class="m3-card-head">
            <div>
              <span class="m3-chip-tonal tone-bg-purple">✓ Nível 4 Desbloqueado • End-Game Político</span>
              <h2 class="m3-title-md" style="margin-top:4px;">Eleições Municipais RMPA (Próximo Pleito: Dia ${s.eleicoes.proximoDia} — faltam ${diasFaltam} dias)</h2>
              ${s.eleicoes.ultimoResultado ? `<div class="m3-body-xs m3-muted">Último pleito: ${s.eleicoes.ultimoResultado}</div>` : ""}
            </div>
          </div>
          ${criseCard}
          <div class="m3-grid-2">${candCards}</div>
        </div>
      `;
    }

    const achHtml = CONQUISTAS_DEF.map(a => {
      const ok = (s.conquistas || []).includes(a.id);
      return `
        <div class="m3-ach-card ${ok ? "unlocked" : ""}">
          <span class="material-symbols-rounded">${a.icone}</span>
          <div>
            <strong>${a.nome}</strong>
            <div class="m3-body-xs m3-muted">${a.desc}</div>
          </div>
        </div>
      `;
    }).join("");

    // Galeria de Cutscenes (para assistir ou rever a qualquer hora!)
    const galleryHtml = Object.values(CUTSCENES).map(sc => `
      <button class="m3-btn-tonal-sm" onclick="VE.replayCutsceneUI('${sc.id}')">
        <span class="material-symbols-rounded">movie</span>
        <span>${sc.title}</span>
      </button>
    `).join("");

    root.innerHTML = `
      <div class="m3-stack-md">
        <div class="m3-card">
          <div class="m3-card-head">
            <div>
              <span class="m3-chip-tonal tone-bg-purple">${infoNivel.titulo}</span>
              <h2 class="m3-title-md" style="margin-top:4px;">Progressão de Níveis da Campanha</h2>
              <p class="m3-body-xs m3-muted">${infoNivel.metaTexto}</p>
            </div>
            <button class="m3-btn-filled m3-btn-sm" onclick="VE.replayCutsceneUI('intro_sapucaia')">
              <span class="material-symbols-rounded">movie</span>
              <span>Ver Cutscene Intro</span>
            </button>
          </div>
          <div class="m3-levels-track">${levelsStrip}</div>
        </div>

        ${autoridadesHtml}
        ${rivaisHtml}
        ${eleicoesHtml}

        <div class="m3-card">
          <h2 class="m3-title-md">🎬 Galeria de Cutscenes (HQ Animada + Som)</h2>
          <div class="m3-chip-group">${galleryHtml}</div>
        </div>

        <div class="m3-card">
          <h2 class="m3-title-md">🏆 Conquistas da RMPA (${(s.conquistas || []).length} / ${CONQUISTAS_DEF.length})</h2>
          <div class="m3-kpi-grid-4">${achHtml}</div>
        </div>
      </div>
    `;
  }

  return {
    toggleSfxUI,
    toggleMusicUI,
    toggleVoiceUI,
    replayCutsceneUI,
    esfriarPontoUI,
    convencerComercioUI,
    investigarAutoridadeUI,
    negociarAutoridadeUI,
    contraAtacarRivalUI,
    decidirApostaBaleiaUI,
    auditarApontadorUI,
    apoiarCandidatoEleicaoUI,
    responderCriseImprensaUI,
    renderMesaSpecialBanners,
    renderPoderView
  };
}
