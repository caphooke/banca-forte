export interface Animal {
  g: number;
  nome: string;
  emoji: string;
  dezenas: [string, string, string, string];
  cor: string;
}

export interface EventoDemanda {
  id: string;
  tipo: "news" | "dream";
  tag: string;
  texto: string;
  grupos: number[];
  mult: number;
}

export type EixoMapa = "sinos" | "canoas" | "poa";
export type EixoPolicial = "sinos" | "canoas" | "gravatai" | "poa";
export type TipoComercio = "lancheria" | "padaria" | "minimercado" | "bar" | "ferragem" | "barbearia";

export interface ComercioPonto {
  id: string;
  nome: string;
  tipo: TipoComercio;
  icone: string;
  dono: string;
  comunidadeMin: number;
  custoAcerto: number;
  bonusVol: number;
  convencido: boolean;
}

export interface Territorio {
  id: string;
  nome: string;
  cidade: string;
  bairro: string;
  municipioId: string;
  lat: number;
  lng: number;
  tier: number;
  owned: boolean;
  rival: string | null;
  custo: number;
  baseVol: number;
  calor: number;
  pos: boolean;
  eixo: EixoMapa;
  comunidadeMin: number;
  comercios: ComercioPonto[];
  // Campos dinâmicos (Níveis 2–4)
  eixoPolicial?: EixoPolicial;
  calorLocal?: number;
  esfriandoTurnos?: number;
  interditadoTurnos?: number;
  guerraCotacaoTurnos?: number;
  cobrindoCotacao?: boolean;
  rivalExpulso?: boolean;
  dominioPct?: number;
}

export type CategoriaComunidade = "ocupacao" | "ubs" | "escola" | "samba" | "associacao" | "ong";

export interface PedidoComunidade {
  id: string;
  categoria: CategoriaComunidade;
  entidade: string;
  local: string;
  municipio: string;
  municipioId: string;
  bairro: string;
  endereco: string;
  lat: number;
  lng: number;
  lider: string;
  avatar: string;
  badge: string;
  cor: string;
  titulo: string;
  descricao: string;
  custo: number;
  recompensa: {
    comunidade: number;
    credibilidade: number;
    calor: number;
  };
  falaNarrada?: string;
  tags?: string[];
  diaCriado?: number;
  status?: string;
}

export interface PedidoResolvido {
  id: string;
  local: string;
  bairro: string;
  municipio: string;
  titulo: string;
  categoria: CategoriaComunidade;
  avatar: string;
  status: string;
  dia: number;
}

export interface Fachada {
  id: string;
  nome: string;
  custo: number;
  cap: number;
  taxa: number;
  owned: boolean;
}

export interface TracoStaff {
  nome: string;
  tipo: "good" | "bad";
  desc: string;
}

export interface StaffUltimoTurno {
  arrecadado: number;
  descarga: number;
  comissao: number;
  salario: number;
  custoTurno: number;
  premiosAnotados: number;
  lucroTurno: number;
  ganhadoresCount: number;
}

export interface StaffFinancas {
  turnosAtivos: number;
  custoContratacao: number;
  salariosPagos: number;
  comissoesPagas: number;
  arrecadadoBruto: number;
  arrecadadoRetido: number;
  descargaGerada: number;
  retornoDescarga: number;
  premiosAnotados: number;
  lucroOperacional: number;
  ultimoTurno: StaffUltimoTurno;
}

export interface StaffMember {
  id: string;
  nome: string;
  cargo: "Cambista" | "Motoboy";
  pontoId: string | null;
  avatar: string;
  custoContratacao: number;
  salarioTurno: number;
  labia: number;
  agilidade: number;
  lealdade: number;
  discrecao: number;
  traco: TracoStaff;
  financas?: StaffFinancas;
}

export interface MembroCupula {
  nome: string;
  eixo: string;
  prestigio: number;
  status: string;
}

export interface NivelCampanhaInfo {
  nivel: number;
  titulo: string;
  subtitulo: string;
  desbloqueia: string[];
  metaTexto: string;
}

export type PerfilAutoridade = "corrupto" | "seletivo" | "linha_dura";

export interface Autoridade {
  id: string;
  nome: string;
  cargo: string;
  eixo: EixoPolicial;
  eixoNome: string;
  perfil: PerfilAutoridade;
  perfilLabel: string;
  integridade: number;
  desejoOculto: string;
  desejoDica: string;
  descoberto: boolean;
  investigacao: number;
  neutroTurnos: number;
  vezesPago: number;
  status: string;
  alerta80Disparado?: boolean;
}

export interface PresenteAutoridade {
  id: string;
  icone: string;
  nome: string;
  desc: string;
  custoBase: number;
  custoFachada?: number;
  fachadaId?: string;
  custoComAliado?: number;
  moeda: "vivo" | "limpo" | "limpo_ou_vivo";
  reducaoInv: number;
  reducaoCalor: number;
  turnosTregua: number;
  aceitoPor: PerfilAutoridade[];
}

export interface CandidatoEleicao {
  id: string;
  nome: string;
  eixo: EixoPolicial;
  cidade: string;
  custoApoio: number;
  bonusDesc: string;
}

export interface ConquistaDef {
  id: string;
  icone: string;
  nome: string;
  desc: string;
}

export interface ApostaGrupoTurno {
  grupo: number;
  bruto: number;
  premioPotencial: number;
  cupulaBruto: number;
  cupulaPremio: number;
}

export interface ApostaGrupoDetalhe extends ApostaGrupoTurno {
  mode: "auto" | "hold" | "dump";
  valorRetido: number;
  valorDescarregado: number;
  premioRetidoProprio: number;
  premioTotalRisco: number;
}

export interface ExposicaoAtual {
  brutoTotal: number;
  descargaTotal: number;
  taxaCambista: number;
  comissaoDescargaEnviada: number;
  cupulaBrutoTotal: number;
  comissaoDescargaPagaCupula: number;
  maxRiscoRetido: number;
  detalhes: ApostaGrupoDetalhe[];
}

export interface PremioSorteado {
  pos: number;
  milhar: string;
  dezena: string;
  grupo: number;
  animal: Animal;
  pagoNestePremio: number;
}

export interface GanhadorBilhete {
  dia: number;
  turnoNome: string;
  apostador: string;
  modalidade: string;
  multiplicador: number;
  premioPos: number;
  milhar: string;
  dezena: string;
  grupo: number;
  animalNome: string;
  animalEmoji: string;
  aposta: number;
  ganhou: number;
  apontadorId: string | null;
  apontadorNome: string;
  pontoNome: string;
}

export interface ResumoApontadorTurno {
  id: string;
  nome: string;
  avatar: string;
  pontoNome: string;
  arrecadado: number;
  custoTurno: number;
  comissao: number;
  salario: number;
  premiosAnotados: number;
  lucroTurno: number;
  ganhadoresCount: number;
}

export interface AlertaJogo {
  tipo: "news" | "dream" | "police" | "cupula" | "social" | "log";
  titulo: string;
  msg: string;
  cutsceneId?: string;
  autoridadeId?: string;
}

export interface ExtracaoHistoricoItem {
  num: number;
  dia: number;
  turnoNome: string;
  origem: string;
  cabeca: string;
  arrecadacaoBruta: number;
  descargaEnviada: number;
  retornoDescarga: number;
  receitaCupula: number;
  comissaoCambistas: number;
  salariosEquipe: number;
  caixinhaAssistencia: number;
  premiosPagos: number;
  multaBatida: number;
  socorroDerrame: number;
  lucroLiquido: number;
  caixaAntes: number;
  caixaDepois: number;
  saldoLimpoDepois: number;
  calorDepois: number;
}

export interface ExtracaoResult {
  dia: number;
  turnoNome: string;
  numExtracao: number;
  origem: string;
  premios: PremioSorteado[];
  ganhadores: GanhadorBilhete[];
  resumoApontadores: ResumoApontadorTurno[];
  arrecadacaoBruta: number;
  descargaEnviada: number;
  retornoDescarga: number;
  receitaCupula: number;
  comissaoCambistas: number;
  taxaCambista: number;
  salariosEquipe: number;
  caixinhaAssistencia: number;
  desvioFraude: number;
  perdaMalote: number;
  premiosPagos: number;
  multaBatida: number;
  socorroDerrame: number;
  lucroLiquido: number;
  caixaAntes: number;
  caixaDepois: number;
  houveBatida: boolean;
  houveDerrame: boolean;
  alertas: AlertaJogo[];
}

export interface LivroCaixaItem {
  id: string;
  seq: number;
  dia: number;
  turno: string;
  tipo: string;
  descricao: string;
  deltaVivo: number;
  deltaLimpo: number;
  caixaVivoDepois: number;
  saldoLimpoDepois: number;
}

export interface BichoStat {
  g: number;
  nome: string;
  emoji: string;
  sorteiosCabeca: number;
  sorteiosTotal: number;
  arrecadado: number;
  premiosPagos: number;
}

export interface StatsBanca {
  totalExtracoes: number;
  extracoesPositivas: number;
  extracoesNegativas: number;
  arrecadacaoBrutaTotal: number;
  descargaEnviadaTotal: number;
  retornoDescargaTotal: number;
  receitaCupulaTotal: number;
  comissoesPagasTotal: number;
  salariosPagosTotal: number;
  premiosPagosTotal: number;
  caixinhaTotal: number;
  desviosEPerdasTotal: number;
  multasPoliciaisTotal: number;
  socorroDerrameTotal: number;
  lucroLiquidoTotal: number;
  batidasTotal: number;
  derramesTotal: number;
  melhorExtracao: { dia: number; turno: string; valor: number } | null;
  piorExtracao: { dia: number; turno: string; valor: number } | null;
  gastosExpansao: number;
  gastosEquipe: number;
  gastosComunidade: number;
  gastosPolitica: number;
  gastosFachadas: number;
  totalLavadoVivo: number;
  totalLavadoLimpo: number;
  bichosStats: BichoStat[];
}

export interface ApostaBaleia {
  id: string;
  cliente: string;
  grupo: number;
  animalNome: string;
  animalEmoji: string;
  valor: number;
  premioSeBater: number;
}

export interface CriseImprensa {
  titulo: string;
  desc: string;
  custoAssessoria: number;
  custoObraSocial: number;
}

export interface EleicoesState {
  proximoDia: number;
  investimentos: Record<string, number>;
  eleitos: EixoPolicial[];
  ultimoResultado: string | null;
}

export type RpgSkillKey = "labia" | "intimidacao" | "carisma" | "malandragem" | "gestao";

export interface RpgSkills {
  labia: number;
  intimidacao: number;
  carisma: number;
  malandragem: number;
  gestao: number;
}

export interface DiceRollLogItem {
  id: string;
  dia: number;
  acao: string;
  skill: RpgSkillKey;
  d1: number;
  d2: number;
  bonus: number;
  total: number;
  cd: number;
  resultado: "critico" | "sucesso" | "falha" | "falha_critica";
}

export interface PlayerProfile {
  criado: boolean;
  nome: string;
  nomeBanca: string;
  avatar: string;
  territorioInicialId: string;
  pontosSkill: number;
  skills: RpgSkills;
  historicoDados: DiceRollLogItem[];
}

export interface GameState {
  perfil: PlayerProfile;
  dia: number;
  turnoIdx: number;
  turnosJogados: number;
  caixaVivo: number;
  saldoLimpo: number;
  lMax: number;
  credibilidade: number;
  calor: number;
  comunidade: number;
  prestigioCupula: number;
  membroCupula: boolean;
  cupulaIntakeAtivo: boolean;
  selectedNodeId: string;
  territorios: Territorio[];
  fachadas: Fachada[];
  staff: StaffMember[];
  candidatos: StaffMember[];
  politicasRH: { caixinha: boolean; gerente: boolean };
  eventoAtual: EventoDemanda | null;
  apostasTurno: ApostaGrupoTurno[];
  overrides: Record<number, "auto" | "hold" | "dump">;
  pedidoComunitarioAtual: PedidoComunidade | null;
  pedidosResolvidos: PedidoResolvido[];
  ultimoPedidoTurno: number;
  historicoLucro: number[];
  historicoExtracoes: ExtracaoHistoricoItem[];
  livroCaixa: LivroCaixaItem[];
  statsBanca: StatsBanca;
  // Sistemas Progressivos (Níveis 1–4)
  nivelCampanha: number;
  autoridades: Autoridade[];
  eleicoes: EleicoesState;
  conquistas: string[];
  bairrosProtegidos: Record<string, number>;
  apostaBaleiaAtual: ApostaBaleia | null;
  baleiaBancadaTurno: ApostaBaleia | null;
  criseImprensaAtual: CriseImprensa | null;
  cutscenesVistas: string[];
}

export type CutsceneMood = "gold" | "police" | "purple" | "social" | "rival" | "danger";

export interface CutsceneFrame {
  speaker: string;
  role: string;
  avatar: string;
  location: string;
  text: string;
  mood: CutsceneMood;
  sfx?: "levelUp" | "siren" | "cash" | "stamp" | "radio" | "tension" | "alert";
  cameraMotion?: "zoomIn" | "panRight" | "shake" | "dramatic";
  voiceGender?: "m" | "f";
  voicePitch?: number;
  voiceRate?: number;
  tags?: string[];
}

export interface CutsceneAction {
  label: string;
  sub?: string;
  tone?: "primary" | "success" | "danger" | "ghost";
  disabled?: boolean;
  onClick: () => void;
}

export interface CutsceneScript {
  id: string;
  chapterTag: string;
  title: string;
  frames: CutsceneFrame[];
  actions?: CutsceneAction[];
}
