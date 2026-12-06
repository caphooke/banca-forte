import type { Fachada, MembroCupula, TracoStaff } from "../types/game";

export const FACHADAS_INIT: Fachada[] = [
  { id: "banca",      nome: "Banca de Revistas & Tabacaria",      custo: 6000,   cap: 4500,   taxa: 0.12, owned: false },
  { id: "bar",        nome: "Bar & Lancheria de Esquina",         custo: 18000,  cap: 14000,  taxa: 0.16, owned: false },
  { id: "estacionam", nome: "Estacionamento & Lava-Jato Central", custo: 36000,  cap: 28000,  taxa: 0.18, owned: false },
  { id: "loterica",   nome: "Casa Lotérica / Correspondente",     custo: 65000,  cap: 50000,  taxa: 0.20, owned: false },
  { id: "revenda",    nome: "Revenda de Seminovos BR-116",        custo: 150000, cap: 120000, taxa: 0.24, owned: false },
  { id: "construtora",nome: "Construtora & Incorporadora Local",  custo: 350000, cap: 300000, taxa: 0.26, owned: false }
];

export const NOMES_CANDIDATOS: string[] = [
  "Seu Zé da Banca", "Tião do Bar", "Dona Marlene", "Caco da Estação", "Gerson Ligeiro",
  "Beto da BR", "Nando Motoca", "Chicão do Sinos", "Duda da Zona Norte", "Valdir Velha Guarda",
  "Rafaela do Centro", "Kiko do Trensurb", "Juca Malote", "Sandro Lábia", "Ademir da Esquina",
  "Claudinho do Calçadão", "Tia Salete", "Léo da Parada 48", "Márcio da Ferragem", "Zuleica do Ponto",
  "Dinho da 116", "Renato da Oficina"
];

export const NOMES_APOSTADORES: string[] = [
  "Dona Lourdes", "Seu Valdemar", "Claudinho da Oficina", "Tia Neiva", "Beto do Açougue",
  "Maristela Souza", "Jair Pedreiro", "Seu Neri", "Vânia da Padaria", "Paulinho Serralheiro",
  "Seu Adão", "Sílvia Cabeleireira", "Darci Motorista", "Dona Ivete", "Nelsinho da Ferragem",
  "Terezinha Costa", "Edson Vigilante", "Fátima do Mercado", "Gerson Pintor", "Dona Zélia",
  "Roque Metalúrgico", "Eliane Costureira", "Seu Osvaldo", "Vilmar da Borracharia", "Célia Enfermeira",
  "Mauro Taxista", "Dona Alzira", "Tonho do Gás", "Luciane Vendedora", "Seu Germano",
  "Dirceu Eletricista", "Noeli da Lancheria", "Altair Carpinteiro", "Berenice Santos", "Ivo Porteiro",
  "Mário do Trensurb", "Rosângela Lima", "Seu Lauro", "Cleide Diarista", "Odair Mecânico"
];

export const TRACOS_POOL: TracoStaff[] = [
  { nome: "Velha Guarda",       tipo: "good", desc: "+20 Lealdade e clientela fiel no bairro." },
  { nome: "Conhece Todo Mundo", tipo: "good", desc: "+15% volume de apostas e +Apoio Comunitário." },
  { nome: "Piloto da BR-116",   tipo: "good", desc: "Zera atrasos e perdas de malote nas rotas." },
  { nome: "Discreto",           tipo: "good", desc: "Reduz o Calor Policial gerado por turno." },
  { nome: "Boca Aberta",        tipo: "bad",  desc: "+3% Calor Policial extra por turno." },
  { nome: "Mão Leve",           tipo: "bad",  desc: "Desvia 3% do caixa se não houver Gerente de Área." }
];

export const MEMBROS_CUPULA: MembroCupula[] = [
  { nome: "Comendador Silveira", eixo: "Centro Histórico / Zona Sul POA", prestigio: 92, status: "Líder da Mesa" },
  { nome: "Alemão da BR",        eixo: "Canoas / Esteio",                 prestigio: 78, status: "Rival Comercial" },
  { nome: "Dona Carmem",         eixo: "Gravataí / Cachoeirinha",         prestigio: 84, status: "Aliada Neutra" },
  { nome: "Turco do Sinos",      eixo: "Novo Hamburgo / Campo Bom",       prestigio: 80, status: "Conselheiro" }
];
