export interface PortraitSpec {
  id: string;
  gender: "m" | "f";
  skin: string;
  skinShadow: string;
  hair: string;
  hairStyle: "short" | "slick" | "curly" | "bob" | "long" | "baldTop" | "cap";
  bgTop: string;
  bgBottom: string;
  outfit: string;
  outfitAccent: string;
  collar?: "suit" | "polo" | "shirt" | "tshirt" | "jacket";
  glasses?: "none" | "rect" | "round" | "aviator";
  facialHair?: "none" | "mustache" | "beard" | "stubble";
  badgeText?: string;
  badgeColor?: string;
  capColor?: string;
  earrings?: boolean;
  smile?: "calm" | "warm" | "stern" | "smirk";
}

// Paletas realistas representando a diversidade real de Porto Alegre e RMPA (brancos/descendentes europeus, morenos claros, pardos e negros)
const SKIN_FAIR_1 = { skin: "#F7D5BA", shadow: "#DFA986" }; // Branco claro (desc. alemã/italiana)
const SKIN_FAIR_2 = { skin: "#F1C4A2", shadow: "#D4966D" }; // Branco rosado/bronzeado
const SKIN_OLIVE  = { skin: "#E2AF86", shadow: "#BD8156" }; // Moreno claro / mediterrâneo / árabe
const SKIN_PARDO  = { skin: "#C98D61", shadow: "#9D613A" }; // Pardo
const SKIN_BROWN  = { skin: "#9E643E", shadow: "#734224" }; // Moreno escuro
const SKIN_DARK   = { skin: "#724328", shadow: "#4F2A16" }; // Negro

const NAMED_PORTRAITS: Record<string, PortraitSpec> = {
  // Autoridade Linha-Dura (POA)
  aut_poa: {
    id: "aut_poa", gender: "m", skin: SKIN_FAIR_1.skin, skinShadow: SKIN_FAIR_1.shadow,
    hair: "#CBD5E1", hairStyle: "slick", bgTop: "#1E293B", bgBottom: "#334155",
    outfit: "#1F2937", outfitAccent: "#7F1D1D", collar: "suit", glasses: "none",
    facialHair: "none", smile: "stern"
  },

  // 4 Membros da Mesa da Cúpula / Rivais
  "Comendador Silveira": {
    id: "comendador", gender: "m", skin: SKIN_FAIR_2.skin, skinShadow: SKIN_FAIR_2.shadow,
    hair: "#E2E8F0", hairStyle: "slick", bgTop: "#3B2618", bgBottom: "#6B4423",
    outfit: "#E7DFD3", outfitAccent: "#92400E", collar: "suit", glasses: "none",
    facialHair: "mustache", smile: "calm"
  },
  "Alemão da BR": {
    id: "alemao", gender: "m", skin: SKIN_FAIR_1.skin, skinShadow: SKIN_FAIR_1.shadow,
    hair: "#D4A359", hairStyle: "short", bgTop: "#1E3A5F", bgBottom: "#B45309",
    outfit: "#14532D", outfitAccent: "#FDE68A", collar: "polo", glasses: "none",
    facialHair: "stubble", smile: "smirk"
  },
  "Dona Carmem": {
    id: "carmem", gender: "f", skin: SKIN_OLIVE.skin, skinShadow: SKIN_OLIVE.shadow,
    hair: "#6B2D1F", hairStyle: "bob", bgTop: "#7C2D12", bgBottom: "#D97706",
    outfit: "#6D28D9", outfitAccent: "#FBBF24", collar: "shirt", glasses: "none",
    earrings: true, smile: "smirk"
  },
  "Turco do Sinos": {
    id: "turco", gender: "m", skin: SKIN_OLIVE.skin, skinShadow: SKIN_OLIVE.shadow,
    hair: "#27272A", hairStyle: "short", bgTop: "#451A03", bgBottom: "#9A3412",
    outfit: "#7F1D1D", outfitAccent: "#F59E0B", collar: "shirt", glasses: "none",
    facialHair: "beard", smile: "calm"
  },

  // 4 Candidatos às Eleições Municipais
  pol_sinos: {
    id: "pol_sinos", gender: "m", skin: SKIN_FAIR_2.skin, skinShadow: SKIN_FAIR_2.shadow,
    hair: "#523A28", hairStyle: "slick", bgTop: "#1D4ED8", bgBottom: "#60A5FA",
    outfit: "#1E3A8A", outfitAccent: "#FACC15", collar: "suit", glasses: "none",
    facialHair: "none", smile: "warm"
  },
  pol_canoas: {
    id: "pol_canoas", gender: "f", skin: SKIN_FAIR_1.skin, skinShadow: SKIN_FAIR_1.shadow,
    hair: "#C69249", hairStyle: "bob", bgTop: "#0F766E", bgBottom: "#5EEAD4",
    outfit: "#FFFFFF", outfitAccent: "#0F766E", collar: "suit", glasses: "rect",
    earrings: true, smile: "warm"
  },
  pol_gravatai: {
    id: "pol_gravatai", gender: "m", skin: SKIN_PARDO.skin, skinShadow: SKIN_PARDO.shadow,
    hair: "#1F2937", hairStyle: "baldTop", bgTop: "#1E293B", bgBottom: "#475569",
    outfit: "#374151", outfitAccent: "#38BDF8", collar: "suit", glasses: "rect",
    facialHair: "mustache", smile: "calm"
  },
  pol_poa: {
    id: "pol_poa", gender: "m", skin: SKIN_FAIR_1.skin, skinShadow: SKIN_FAIR_1.shadow,
    hair: "#94A3B8", hairStyle: "slick", bgTop: "#312E81", bgBottom: "#6366F1",
    outfit: "#111827", outfitAccent: "#2563EB", collar: "suit", glasses: "aviator",
    facialHair: "none", smile: "smirk"
  },

  // Lideranças Comunitárias únicas (evitando repetir as 3 fotos originais nos outros 9 locais!)
  com_mnlm_2: {
    id: "com_mnlm_2", gender: "m", skin: SKIN_FAIR_2.skin, skinShadow: SKIN_FAIR_2.shadow,
    hair: "#4A3222", hairStyle: "cap", capColor: "#DC2626", bgTop: "#7C2D12", bgBottom: "#F59E0B",
    outfit: "#B91C1C", outfitAccent: "#FDE047", collar: "tshirt", facialHair: "stubble",
    badgeText: "MNLM", badgeColor: "#1D4ED8", smile: "calm"
  },
  com_mnlm_3: {
    id: "com_mnlm_3", gender: "m", skin: SKIN_PARDO.skin, skinShadow: SKIN_PARDO.shadow,
    hair: "#18181B", hairStyle: "cap", capColor: "#B91C1C", bgTop: "#991B1B", bgBottom: "#FB923C",
    outfit: "#DC2626", outfitAccent: "#FEF08A", collar: "tshirt", facialHair: "mustache",
    badgeText: "MNLM", badgeColor: "#1E40AF", smile: "warm"
  },
  com_mnlm_4: {
    id: "com_mnlm_4", gender: "m", skin: SKIN_DARK.skin, skinShadow: SKIN_DARK.shadow,
    hair: "#18181B", hairStyle: "cap", capColor: "#DC2626", bgTop: "#1E293B", bgBottom: "#DC2626",
    outfit: "#B91C1C", outfitAccent: "#FACC15", collar: "tshirt", glasses: "round",
    facialHair: "beard", badgeText: "MNLM", badgeColor: "#2563EB", smile: "calm"
  },
  com_sus_2: {
    id: "com_sus_2", gender: "f", skin: SKIN_FAIR_1.skin, skinShadow: SKIN_FAIR_1.shadow,
    hair: "#5C3A21", hairStyle: "long", bgTop: "#0369A1", bgBottom: "#7DD3FC",
    outfit: "#1E3A5F", outfitAccent: "#CBD5E1", collar: "jacket", glasses: "none",
    badgeText: "SUS", badgeColor: "#FFFFFF", earrings: true, smile: "warm"
  },
  com_sus_3: {
    id: "com_sus_3", gender: "f", skin: SKIN_OLIVE.skin, skinShadow: SKIN_OLIVE.shadow,
    hair: "#27272A", hairStyle: "bob", bgTop: "#1D4ED8", bgBottom: "#93C5FD",
    outfit: "#172554", outfitAccent: "#E2E8F0", collar: "jacket", glasses: "rect",
    badgeText: "ACS", badgeColor: "#FFFFFF", smile: "warm"
  },
  com_sus_4: {
    id: "com_sus_4", gender: "f", skin: SKIN_FAIR_2.skin, skinShadow: SKIN_FAIR_2.shadow,
    hair: "#B47B38", hairStyle: "curly", bgTop: "#0284C7", bgBottom: "#BAE6FD",
    outfit: "#1E3A5F", outfitAccent: "#CBD5E1", collar: "jacket", glasses: "none",
    badgeText: "SUS", badgeColor: "#FFFFFF", earrings: true, smile: "warm"
  },
  com_cpers_2: {
    id: "com_cpers_2", gender: "f", skin: SKIN_PARDO.skin, skinShadow: SKIN_PARDO.shadow,
    hair: "#1F2937", hairStyle: "curly", bgTop: "#CA8A04", bgBottom: "#FEF08A",
    outfit: "#18181B", outfitAccent: "#FFFFFF", collar: "tshirt", glasses: "none",
    badgeText: "CPERS", badgeColor: "#18181B", earrings: true, smile: "warm"
  },
  com_cpers_3: {
    id: "com_cpers_3", gender: "f", skin: SKIN_FAIR_2.skin, skinShadow: SKIN_FAIR_2.shadow,
    hair: "#7C2D12", hairStyle: "bob", bgTop: "#B45309", bgBottom: "#FDE68A",
    outfit: "#111827", outfitAccent: "#FFFFFF", collar: "tshirt", glasses: "round",
    badgeText: "CPERS", badgeColor: "#111827", smile: "calm"
  },
  com_cpers_4: {
    id: "com_cpers_4", gender: "f", skin: SKIN_DARK.skin, skinShadow: SKIN_DARK.shadow,
    hair: "#18181B", hairStyle: "long", bgTop: "#A16207", bgBottom: "#FDE047",
    outfit: "#18181B", outfitAccent: "#FFFFFF", collar: "tshirt", glasses: "rect",
    badgeText: "CPERS", badgeColor: "#18181B", earrings: true, smile: "warm"
  },
  // Mais Professoras da Rede Pública RMPA
  com_cpers_5: {
    id: "com_cpers_5", gender: "f", skin: SKIN_FAIR_1.skin, skinShadow: SKIN_FAIR_1.shadow,
    hair: "#C89D54", hairStyle: "long", bgTop: "#92400E", bgBottom: "#FCD34D",
    outfit: "#1E3A8A", outfitAccent: "#FFFFFF", collar: "shirt", glasses: "rect",
    badgeText: "IE POA", badgeColor: "#1E3A8A", earrings: true, smile: "warm"
  },
  com_cpers_6: {
    id: "com_cpers_6", gender: "f", skin: SKIN_OLIVE.skin, skinShadow: SKIN_OLIVE.shadow,
    hair: "#3B2618", hairStyle: "bob", bgTop: "#78350F", bgBottom: "#FBBF24",
    outfit: "#7F1D1D", outfitAccent: "#FDE68A", collar: "shirt", glasses: "round",
    badgeText: "JULINHO", badgeColor: "#7F1D1D", smile: "calm"
  },
  com_cpers_7: {
    id: "com_cpers_7", gender: "f", skin: SKIN_FAIR_2.skin, skinShadow: SKIN_FAIR_2.shadow,
    hair: "#9A3412", hairStyle: "curly", bgTop: "#B45309", bgBottom: "#FEF08A",
    outfit: "#0F766E", outfitAccent: "#FFFFFF", collar: "tshirt", glasses: "none",
    badgeText: "EMEF", badgeColor: "#0F766E", earrings: true, smile: "warm"
  },
  com_cpers_8: {
    id: "com_cpers_8", gender: "f", skin: SKIN_BROWN.skin, skinShadow: SKIN_BROWN.shadow,
    hair: "#1F2937", hairStyle: "bob", bgTop: "#854D0E", bgBottom: "#FDE047",
    outfit: "#312E81", outfitAccent: "#FDE047", collar: "shirt", glasses: "rect",
    badgeText: "CPERS", badgeColor: "#312E81", earrings: true, smile: "warm"
  },
  // Lideranças das Escolas de Samba da RMPA
  com_samba_1: {
    id: "com_samba_1", gender: "m", skin: SKIN_DARK.skin, skinShadow: SKIN_DARK.shadow,
    hair: "#18181B", hairStyle: "cap", capColor: "#15803D", bgTop: "#14532D", bgBottom: "#FACC15",
    outfit: "#15803D", outfitAccent: "#FFFFFF", collar: "polo", facialHair: "stubble",
    badgeText: "TINGÃO", badgeColor: "#15803D", smile: "warm"
  },
  com_samba_2: {
    id: "com_samba_2", gender: "f", skin: SKIN_BROWN.skin, skinShadow: SKIN_BROWN.shadow,
    hair: "#E2E8F0", hairStyle: "curly", bgTop: "#991B1B", bgBottom: "#FCA5A5",
    outfit: "#B91C1C", outfitAccent: "#FFFFFF", collar: "shirt", glasses: "round",
    badgeText: "IMPERAD", badgeColor: "#B91C1C", earrings: true, smile: "warm"
  },
  com_samba_3: {
    id: "com_samba_3", gender: "m", skin: SKIN_PARDO.skin, skinShadow: SKIN_PARDO.shadow,
    hair: "#1F2937", hairStyle: "slick", bgTop: "#1E3A8A", bgBottom: "#60A5FA",
    outfit: "#1D4ED8", outfitAccent: "#FFFFFF", collar: "polo", facialHair: "mustache",
    badgeText: "BAMBAS", badgeColor: "#1D4ED8", smile: "smirk"
  },
  com_samba_4: {
    id: "com_samba_4", gender: "f", skin: SKIN_FAIR_2.skin, skinShadow: SKIN_FAIR_2.shadow,
    hair: "#5C3A21", hairStyle: "long", bgTop: "#6B21A8", bgBottom: "#FACC15",
    outfit: "#111827", outfitAccent: "#DC2626", collar: "shirt", glasses: "none",
    badgeText: "GRAVATAÍ", badgeColor: "#6B21A8", earrings: true, smile: "warm"
  },
  com_samba_5: {
    id: "com_samba_5", gender: "m", skin: SKIN_FAIR_1.skin, skinShadow: SKIN_FAIR_1.shadow,
    hair: "#6B7280", hairStyle: "short", bgTop: "#92400E", bgBottom: "#FDE047",
    outfit: "#B45309", outfitAccent: "#15803D", collar: "polo", facialHair: "beard",
    badgeText: "IMP. SOL", badgeColor: "#92400E", smile: "warm"
  },
  // Associações de Moradores da RMPA
  com_assoc_1: {
    id: "com_assoc_1", gender: "m", skin: SKIN_FAIR_2.skin, skinShadow: SKIN_FAIR_2.shadow,
    hair: "#94A3B8", hairStyle: "baldTop", bgTop: "#0F766E", bgBottom: "#5EEAD4",
    outfit: "#1E3A5F", outfitAccent: "#FDE68A", collar: "shirt", glasses: "rect",
    facialHair: "mustache", badgeText: "AMOVILA", badgeColor: "#0F766E", smile: "calm"
  },
  com_assoc_2: {
    id: "com_assoc_2", gender: "f", skin: SKIN_PARDO.skin, skinShadow: SKIN_PARDO.shadow,
    hair: "#27272A", hairStyle: "bob", bgTop: "#115E59", bgBottom: "#2DD4BF",
    outfit: "#0F766E", outfitAccent: "#FFFFFF", collar: "shirt", glasses: "none",
    badgeText: "GUAJUV.", badgeColor: "#115E59", earrings: true, smile: "warm"
  },
  com_assoc_3: {
    id: "com_assoc_3", gender: "m", skin: SKIN_FAIR_1.skin, skinShadow: SKIN_FAIR_1.shadow,
    hair: "#4A3222", hairStyle: "short", bgTop: "#065F46", bgBottom: "#6EE7B7",
    outfit: "#374151", outfitAccent: "#34D399", collar: "polo", facialHair: "stubble",
    badgeText: "COHAB", badgeColor: "#065F46", smile: "calm"
  },
  com_assoc_4: {
    id: "com_assoc_4", gender: "f", skin: SKIN_OLIVE.skin, skinShadow: SKIN_OLIVE.shadow,
    hair: "#6B2D1F", hairStyle: "curly", bgTop: "#0D9488", bgBottom: "#99F6E4",
    outfit: "#1E293B", outfitAccent: "#FACC15", collar: "shirt", glasses: "round",
    badgeText: "UMBU", badgeColor: "#0D9488", earrings: true, smile: "warm"
  },
  // ONGs Reais da Região Metropolitana de Porto Alegre
  com_ong_1: {
    id: "com_ong_1", gender: "f", skin: SKIN_FAIR_1.skin, skinShadow: SKIN_FAIR_1.shadow,
    hair: "#B47B38", hairStyle: "bob", bgTop: "#0369A1", bgBottom: "#7DD3FC",
    outfit: "#0284C7", outfitAccent: "#FFFFFF", collar: "polo", glasses: "none",
    badgeText: "BANCO AL.", badgeColor: "#FFFFFF", earrings: true, smile: "warm"
  },
  com_ong_2: {
    id: "com_ong_2", gender: "m", skin: SKIN_OLIVE.skin, skinShadow: SKIN_OLIVE.shadow,
    hair: "#1F2937", hairStyle: "curly", bgTop: "#0C4A6E", bgBottom: "#38BDF8",
    outfit: "#F97316", outfitAccent: "#FFFFFF", collar: "tshirt", facialHair: "beard",
    badgeText: "MISTURAÍ", badgeColor: "#0C4A6E", smile: "warm"
  },
  com_ong_3: {
    id: "com_ong_3", gender: "f", skin: SKIN_DARK.skin, skinShadow: SKIN_DARK.shadow,
    hair: "#18181B", hairStyle: "short", bgTop: "#1D4ED8", bgBottom: "#93C5FD",
    outfit: "#1E40AF", outfitAccent: "#FDE047", collar: "tshirt", glasses: "rect",
    badgeText: "CALÁBRIA", badgeColor: "#FFFFFF", earrings: true, smile: "warm"
  },
  com_ong_4: {
    id: "com_ong_4", gender: "m", skin: SKIN_FAIR_2.skin, skinShadow: SKIN_FAIR_2.shadow,
    hair: "#5C3A21", hairStyle: "short", bgTop: "#0369A1", bgBottom: "#34D399",
    outfit: "#0F766E", outfitAccent: "#FDE047", collar: "polo", facialHair: "stubble",
    badgeText: "WIMBELEM", badgeColor: "#0F766E", smile: "warm"
  },
  com_ong_5: {
    id: "com_ong_5", gender: "f", skin: SKIN_PARDO.skin, skinShadow: SKIN_PARDO.shadow,
    hair: "#3B2618", hairStyle: "long", bgTop: "#1E3A8A", bgBottom: "#60A5FA",
    outfit: "#0284C7", outfitAccent: "#FDE68A", collar: "shirt", glasses: "none",
    badgeText: "P. VIDA", badgeColor: "#FFFFFF", earrings: true, smile: "warm"
  },

  // Apontadores e Motoboys individuais (zero repetição!)
  "Tião do Bar":        { id: "st_tiao",    gender: "m", skin: SKIN_BROWN.skin, skinShadow: SKIN_BROWN.shadow, hair: "#18181B", hairStyle: "short",   bgTop: "#78350F", bgBottom: "#F59E0B", outfit: "#F8FAFC", outfitAccent: "#0369A1", collar: "shirt",  facialHair: "mustache", smile: "warm" },
  "Dona Marlene":       { id: "st_marlene", gender: "f", skin: SKIN_FAIR_1.skin, skinShadow: SKIN_FAIR_1.shadow, hair: "#C89D54", hairStyle: "bob",     bgTop: "#0F766E", bgBottom: "#99F6E4", outfit: "#BE185D", outfitAccent: "#FDE68A", collar: "shirt",  glasses: "rect", earrings: true, smile: "warm" },
  "Caco da Estação":    { id: "st_caco",    gender: "m", skin: SKIN_FAIR_2.skin, skinShadow: SKIN_FAIR_2.shadow, hair: "#4A3222", hairStyle: "cap",     capColor: "#1D4ED8", bgTop: "#1E3A8A", bgBottom: "#60A5FA", outfit: "#E2E8F0", outfitAccent: "#1D4ED8", collar: "polo",   facialHair: "stubble", smile: "smirk" },
  "Gerson Ligeiro":     { id: "st_gerson",  gender: "m", skin: SKIN_FAIR_1.skin, skinShadow: SKIN_FAIR_1.shadow, hair: "#A16207", hairStyle: "short",   bgTop: "#065F46", bgBottom: "#34D399", outfit: "#1E293B", outfitAccent: "#FACC15", collar: "polo",   glasses: "none", smile: "warm" },
  "Beto da BR":         { id: "st_beto",    gender: "m", skin: SKIN_OLIVE.skin,  skinShadow: SKIN_OLIVE.shadow,  hair: "#27272A", hairStyle: "slick",   bgTop: "#7C2D12", bgBottom: "#FB923C", outfit: "#0F766E", outfitAccent: "#FFFFFF", collar: "shirt",  facialHair: "beard", smile: "calm" },
  "Nando Motoca":       { id: "st_nando",   gender: "m", skin: SKIN_FAIR_1.skin, skinShadow: SKIN_FAIR_1.shadow, hair: "#C4913B", hairStyle: "short",   bgTop: "#334155", bgBottom: "#F59E0B", outfit: "#1E293B", outfitAccent: "#38BDF8", collar: "jacket", facialHair: "stubble", smile: "smirk" },
  "Chicão do Sinos":    { id: "st_chicao",  gender: "m", skin: SKIN_FAIR_2.skin, skinShadow: SKIN_FAIR_2.shadow, hair: "#6B7280", hairStyle: "baldTop", bgTop: "#1E3A5F", bgBottom: "#93C5FD", outfit: "#7C2D12", outfitAccent: "#FDE68A", collar: "shirt",  facialHair: "mustache", smile: "warm" },
  "Duda da Zona Norte": { id: "st_duda",    gender: "f", skin: SKIN_PARDO.skin,  skinShadow: SKIN_PARDO.shadow,  hair: "#1F2937", hairStyle: "curly",   bgTop: "#4C1D95", bgBottom: "#C084FC", outfit: "#F59E0B", outfitAccent: "#1E293B", collar: "tshirt", earrings: true, smile: "warm" },
  "Valdir Velha Guarda":{ id: "st_valdir",  gender: "m", skin: SKIN_FAIR_2.skin, skinShadow: SKIN_FAIR_2.shadow, hair: "#CBD5E1", hairStyle: "slick",   bgTop: "#3F3F46", bgBottom: "#A1A1AA", outfit: "#1E3A8A", outfitAccent: "#FFFFFF", collar: "shirt",  glasses: "round", facialHair: "mustache", smile: "calm" },
  "Rafaela do Centro":  { id: "st_rafaela", gender: "f", skin: SKIN_FAIR_1.skin, skinShadow: SKIN_FAIR_1.shadow, hair: "#7C2D12", hairStyle: "long",    bgTop: "#9D174D", bgBottom: "#F472B6", outfit: "#1E293B", outfitAccent: "#F9A8D4", collar: "shirt",  glasses: "none", earrings: true, smile: "smirk" },
  "Kiko do Trensurb":   { id: "st_kiko",    gender: "m", skin: SKIN_DARK.skin,   skinShadow: SKIN_DARK.shadow,   hair: "#18181B", hairStyle: "cap",     capColor: "#047857", bgTop: "#064E3B", bgBottom: "#34D399", outfit: "#F8FAFC", outfitAccent: "#047857", collar: "tshirt", smile: "warm" },
  "Sandro Lábia":       { id: "st_sandro",  gender: "m", skin: SKIN_OLIVE.skin,  skinShadow: SKIN_OLIVE.shadow,  hair: "#27272A", hairStyle: "slick",   bgTop: "#713F12", bgBottom: "#FACC15", outfit: "#312E81", outfitAccent: "#FDE047", collar: "polo",   glasses: "aviator", smile: "smirk" },
  "Ademir da Esquina":  { id: "st_ademir",  gender: "m", skin: SKIN_PARDO.skin,  skinShadow: SKIN_PARDO.shadow,  hair: "#374151", hairStyle: "short",   bgTop: "#1E293B", bgBottom: "#64748B", outfit: "#065F46", outfitAccent: "#FFFFFF", collar: "shirt",  facialHair: "beard", smile: "calm" },
  "Claudinho do Calçadão": { id: "st_claudinho", gender: "m", skin: SKIN_FAIR_1.skin, skinShadow: SKIN_FAIR_1.shadow, hair: "#854D0E", hairStyle: "short", bgTop: "#0369A1", bgBottom: "#38BDF8", outfit: "#DC2626", outfitAccent: "#FFFFFF", collar: "polo", glasses: "none", smile: "warm" },
  "Tia Salete":         { id: "st_salete",  gender: "f", skin: SKIN_FAIR_2.skin, skinShadow: SKIN_FAIR_2.shadow, hair: "#9CA3AF", hairStyle: "bob",     bgTop: "#9A3412", bgBottom: "#FDBA74", outfit: "#0F766E", outfitAccent: "#FEF08A", collar: "shirt",  glasses: "round", earrings: true, smile: "warm" },
  "Léo da Parada 48":   { id: "st_leo",     gender: "m", skin: SKIN_BROWN.skin,  skinShadow: SKIN_BROWN.shadow,  hair: "#18181B", hairStyle: "short",   bgTop: "#3B0764", bgBottom: "#A855F7", outfit: "#111827", outfitAccent: "#FACC15", collar: "jacket", facialHair: "stubble", smile: "smirk" },
  "Márcio da Ferragem": { id: "st_marcio",  gender: "m", skin: SKIN_FAIR_1.skin, skinShadow: SKIN_FAIR_1.shadow, hair: "#57534E", hairStyle: "baldTop", bgTop: "#44403C", bgBottom: "#D6D3D1", outfit: "#B45309", outfitAccent: "#FEF3C7", collar: "shirt",  facialHair: "beard", smile: "calm" },
  "Zuleica do Ponto":   { id: "st_zuleica", gender: "f", skin: SKIN_OLIVE.skin,  skinShadow: SKIN_OLIVE.shadow,  hair: "#27272A", hairStyle: "long",    bgTop: "#115E59", bgBottom: "#2DD4BF", outfit: "#7E22CE", outfitAccent: "#FDE68A", collar: "shirt",  earrings: true, smile: "warm" },
  "Dinho da 116":       { id: "st_dinho",   gender: "m", skin: SKIN_FAIR_2.skin, skinShadow: SKIN_FAIR_2.shadow, hair: "#3F2E21", hairStyle: "cap",     capColor: "#18181B", bgTop: "#1E293B", bgBottom: "#EA580C", outfit: "#334155", outfitAccent: "#F97316", collar: "jacket", facialHair: "stubble", smile: "smirk" },
  "Renato da Oficina":  { id: "st_renato",  gender: "m", skin: SKIN_FAIR_1.skin, skinShadow: SKIN_FAIR_1.shadow, hair: "#78350F", hairStyle: "short",   bgTop: "#1E3A8A", bgBottom: "#93C5FD", outfit: "#1E40AF", outfitAccent: "#CBD5E1", collar: "polo",   facialHair: "mustache", smile: "warm" }
};

// Cache em memória dos data URIs gerados
const cache = new Map<string, string>();

function renderPortraitSvg(spec: PortraitSpec): string {
  const isF = spec.gender === "f";
  // Contorno anatômico realista estilo Graphic Novel (como Del. Patrícia Mendes)
  const jawPath = isF
    ? "M86,104 C85,134 94,160 109,176 C117,184 123,187 128,187 C133,187 139,184 147,176 C162,160 171,134 170,104 C170,68 153,50 128,50 C103,50 86,68 86,104 Z"
    : "M82,102 C82,136 92,164 106,178 C115,186 122,189 128,189 C134,189 141,186 150,178 C164,164 174,136 174,102 C174,64 155,48 128,48 C101,48 82,64 82,102 Z";

  // Cor da íris baseada no tom do cabelo/pele
  const irisColor = spec.hair === "#C89D54" || spec.hair === "#D4A359" || spec.hair === "#B47B38"
    ? "#4B6B4F"
    : spec.hair === "#CBD5E1" || spec.hair === "#94A3B8"
      ? "#4A5E78"
      : "#4A2E1B";

  let hairBack = "";
  let hairFront = "";
  if (spec.hairStyle === "long") {
    hairBack = `
      <path d="M68,94 C60,148 62,216 74,248 L182,248 C194,216 196,148 188,94 C183,46 160,30 128,30 C96,30 73,46 68,94 Z" fill="${spec.hair}" stroke="#111318" stroke-width="3.2"/>
      <path d="M74,104 C70,152 74,204 82,236 M182,104 C186,152 182,204 174,236" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="4" stroke-linecap="round"/>
      <path d="M66,142 C72,172 78,202 86,232 M190,142 C184,172 178,202 170,232" fill="none" stroke="#111318" stroke-width="2" opacity="0.55"/>`;
    hairFront = `
      <path d="M80,104 C84,68 106,54 128,56 C152,54 172,68 176,104 C178,66 160,36 128,36 C96,36 78,66 80,104 Z" fill="${spec.hair}" stroke="#111318" stroke-width="2.8"/>
      <path d="M90,74 C106,54 124,48 144,52" fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M84,96 C92,74 108,62 124,60 M172,96 C164,74 148,62 132,60" fill="none" stroke="#111318" stroke-width="1.8" opacity="0.65"/>`;
  } else if (spec.hairStyle === "bob") {
    hairBack = `
      <path d="M68,96 C62,138 68,180 86,196 C94,202 102,196 106,188 L150,188 C154,196 162,202 170,196 C188,180 194,138 188,96 C183,46 160,32 128,32 C96,32 73,46 68,96 Z" fill="${spec.hair}" stroke="#111318" stroke-width="3.2"/>
      <path d="M74,116 C70,148 76,174 88,188 M182,116 C186,148 180,174 168,188" fill="none" stroke="rgba(255,255,255,0.24)" stroke-width="3.5" stroke-linecap="round"/>`;
    hairFront = `
      <path d="M80,102 C88,68 114,56 132,58 C152,58 168,70 176,102 C176,62 158,36 128,36 C96,36 78,62 80,102 Z" fill="${spec.hair}" stroke="#111318" stroke-width="2.8"/>
      <path d="M92,70 C110,50 132,46 152,54" fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="3.2" stroke-linecap="round"/>`;
  } else if (spec.hairStyle === "curly") {
    hairBack = `<g fill="${spec.hair}" stroke="#111318" stroke-width="2.6">
      <circle cx="76" cy="96" r="24"/><circle cx="180" cy="96" r="24"/>
      <circle cx="72" cy="132" r="21"/><circle cx="184" cy="132" r="21"/>
      <circle cx="92" cy="56" r="24"/><circle cx="164" cy="56" r="24"/>
      <circle cx="128" cy="44" r="26"/>
    </g>`;
    hairFront = `
      <path d="M82,92 C94,64 114,56 128,58 C144,56 162,64 174,92 C166,54 148,38 128,38 C108,38 90,54 82,92 Z" fill="${spec.hair}" stroke="#111318" stroke-width="2.4"/>
      <path d="M98,60 Q114,48 132,52 M138,52 Q154,50 164,62" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="2.8" stroke-linecap="round"/>`;
  } else if (spec.hairStyle === "slick") {
    hairFront = `
      <path d="M79,106 C76,64 94,36 128,34 C162,36 180,62 177,106 C170,82 156,66 130,64 C104,64 90,78 79,106 Z" fill="${spec.hair}" stroke="#111318" stroke-width="3"/>
      <path d="M92,58 C110,44 134,42 156,50 M96,68 C114,56 136,54 156,60" fill="none" stroke="rgba(255,255,255,0.3)" stroke-width="2.6" stroke-linecap="round"/>`;
  } else if (spec.hairStyle === "baldTop") {
    hairFront = `
      <path d="M79,110 C77,86 82,70 90,66 L93,96 Z M177,110 C179,86 174,70 166,66 L163,96 Z" fill="${spec.hair}" stroke="#111318" stroke-width="2.4"/>
      <ellipse cx="128" cy="64" rx="22" ry="7" fill="rgba(255,255,255,0.22)"/>`;
  } else if (spec.hairStyle === "cap") {
    const capC = spec.capColor || "#DC2626";
    hairFront = `
      <path d="M77,90 C80,46 100,32 128,32 C156,32 176,46 179,90 Z" fill="${capC}" stroke="#111318" stroke-width="3.2"/>
      <path d="M128,32 L128,84 M96,42 Q104,64 102,86 M160,42 Q152,64 154,86" fill="none" stroke="rgba(0,0,0,0.28)" stroke-width="2"/>
      <path d="M70,90 Q128,72 186,90 Q156,102 128,98 Q100,102 70,90 Z" fill="${capC}" stroke="#111318" stroke-width="3"/>
      <path d="M84,88 Q128,78 172,88" fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="2.5" stroke-linecap="round"/>`;
  } else {
    hairFront = `
      <path d="M79,106 C79,64 98,38 128,38 C158,38 177,64 177,106 C168,78 152,66 128,66 C104,66 88,78 79,106 Z" fill="${spec.hair}" stroke="#111318" stroke-width="3"/>
      <path d="M94,58 Q126,44 158,56" fill="none" stroke="rgba(255,255,255,0.25)" stroke-width="3" stroke-linecap="round"/>`;
  }

  let facialHair = "";
  if (spec.facialHair === "mustache") {
    facialHair = `<path d="M107,151 Q128,140 149,151 Q139,158 128,153 Q117,158 107,151 Z" fill="${spec.hair}" stroke="#111318" stroke-width="1.8"/>`;
  } else if (spec.facialHair === "beard") {
    facialHair = `
      <path d="M84,132 C86,174 106,193 128,195 C150,193 170,174 172,132 C164,152 148,162 128,162 C108,162 92,152 84,132 Z" fill="${spec.hair}" stroke="#111318" stroke-width="2.4"/>
      <path d="M108,151 Q128,142 148,151 Q138,157 128,153 Q118,157 108,151 Z" fill="${spec.hair}" stroke="#111318" stroke-width="1.4"/>`;
  } else if (spec.facialHair === "stubble") {
    facialHair = `<path d="M88,142 C92,172 108,187 128,189 C148,187 164,172 168,142 C158,162 144,172 128,172 C112,172 98,162 88,142 Z" fill="#18181B" opacity="0.16"/>`;
  }

  // Lábios estilizados em cel-shading (como no retrato da Del. Patrícia)
  const lipColor = isF ? "#C97A6B" : spec.skinShadow;
  let mouth = `
    <path d="M112,158 Q128,164 144,158 Q136,166 128,166 Q120,166 112,158 Z" fill="${lipColor}" opacity="0.82"/>
    <path d="M111,158 Q128,164 145,158" fill="none" stroke="#18181B" stroke-width="2.4" stroke-linecap="round"/>`;
  if (spec.smile === "warm") {
    mouth = `
      <path d="M110,156 Q128,172 146,156 Q128,159 110,156 Z" fill="#FFFFFF" stroke="#18181B" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M113,166 Q128,173 143,166" fill="none" stroke="${lipColor}" stroke-width="2.6" stroke-linecap="round"/>`;
  } else if (spec.smile === "stern") {
    mouth = `
      <path d="M114,160 L142,159" fill="none" stroke="#18181B" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M120,164 Q128,166 136,164" fill="none" stroke="${spec.skinShadow}" stroke-width="1.8"/>`;
  } else if (spec.smile === "smirk") {
    mouth = `
      <path d="M113,160 Q130,164 145,154" fill="none" stroke="#18181B" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M117,164 Q130,167 140,161" fill="none" stroke="${lipColor}" stroke-width="2" stroke-linecap="round"/>`;
  }

  let glasses = "";
  if (spec.glasses === "rect") {
    glasses = `<g>
      <rect x="92" y="104" width="31" height="19" rx="4" fill="rgba(255,255,255,0.18)" stroke="#111318" stroke-width="2.8"/>
      <rect x="133" y="104" width="31" height="19" rx="4" fill="rgba(255,255,255,0.18)" stroke="#111318" stroke-width="2.8"/>
      <line x1="123" y1="112" x2="133" y2="112" stroke="#111318" stroke-width="2.8"/>
      <line x1="97" y1="108" x2="104" y2="119" stroke="rgba(255,255,255,0.45)" stroke-width="2"/>
      <line x1="138" y1="108" x2="145" y2="119" stroke="rgba(255,255,255,0.45)" stroke-width="2"/>
    </g>`;
  } else if (spec.glasses === "round") {
    glasses = `<g>
      <circle cx="107" cy="114" r="14" fill="rgba(255,255,255,0.18)" stroke="#1F2937" stroke-width="2.6"/>
      <circle cx="149" cy="114" r="14" fill="rgba(255,255,255,0.18)" stroke="#1F2937" stroke-width="2.6"/>
      <line x1="121" y1="114" x2="135" y2="114" stroke="#1F2937" stroke-width="2.6"/>
    </g>`;
  } else if (spec.glasses === "aviator") {
    glasses = `<g fill="rgba(15,23,42,0.34)" stroke="#B45309" stroke-width="2.6">
      <path d="M91,106 Q107,102 123,108 Q121,127 106,127 Q92,126 91,106 Z"/>
      <path d="M133,108 Q149,102 165,106 Q164,126 150,127 Q135,127 133,108 Z"/>
      <line x1="121" y1="107" x2="135" y2="107"/>
    </g>`;
  }

  let outfitExtra = "";
  if (spec.collar === "suit") {
    outfitExtra = `
      <polygon points="102,194 128,256 154,194" fill="#F8FAFC" stroke="#111318" stroke-width="2.4"/>
      <polygon points="122,204 134,204 139,256 117,256" fill="${spec.outfitAccent}" stroke="#111318" stroke-width="1.6"/>
      <polygon points="90,196 124,256 105,256 78,214" fill="${spec.outfit}" stroke="#111318" stroke-width="2.6"/>
      <polygon points="166,196 132,256 151,256 178,214" fill="${spec.outfit}" stroke="#111318" stroke-width="2.6"/>`;
  } else if (spec.collar === "jacket") {
    outfitExtra = `
      <polygon points="104,194 128,236 152,194" fill="#F8FAFC" stroke="#111318" stroke-width="2.2"/>
      <rect x="44" y="232" width="168" height="10" fill="${spec.outfitAccent}" opacity="0.88" stroke="#111318" stroke-width="1.5"/>
      <line x1="128" y1="196" x2="128" y2="256" stroke="#111318" stroke-width="3"/>`;
  } else if (spec.collar === "shirt" || spec.collar === "polo") {
    outfitExtra = `
      <polygon points="106,192 128,226 150,192" fill="${spec.skin}" stroke="#111318" stroke-width="2.2"/>
      <path d="M102,190 L121,218 L96,216 Z M154,190 L135,218 L160,216 Z" fill="${spec.outfit}" stroke="#111318" stroke-width="2.4"/>
      <line x1="128" y1="224" x2="128" y2="256" stroke="#111318" stroke-width="2.2"/>
      <circle cx="128" cy="236" r="2.2" fill="#111318"/>`;
  } else {
    outfitExtra = `<path d="M104,193 Q128,214 152,193" fill="none" stroke="#111318" stroke-width="2.6"/>`;
  }

  const badgeHtml = spec.badgeText
    ? `<rect x="148" y="220" width="54" height="19" rx="4" fill="${spec.badgeColor || "#FFFFFF"}" stroke="#111318" stroke-width="2"/>
       <text x="175" y="233" text-anchor="middle" font-family="Arial,sans-serif" font-size="9.5" font-weight="900" fill="${spec.badgeColor === "#FFFFFF" ? "#0B57D0" : "#FFFFFF"}">${spec.badgeText}</text>`
    : "";

  const earringsHtml = spec.earrings
    ? `<circle cx="81" cy="134" r="4.2" fill="#FACC15" stroke="#111318" stroke-width="1.8"/><circle cx="175" cy="134" r="4.2" fill="#FACC15" stroke="#111318" stroke-width="1.8"/>`
    : "";

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
    <defs>
      <linearGradient id="bg_${spec.id}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${spec.bgTop}"/>
        <stop offset="100%" stop-color="${spec.bgBottom}"/>
      </linearGradient>
      <radialGradient id="glow_${spec.id}" cx="0.65" cy="0.32" r="0.65">
        <stop offset="0%" stop-color="rgba(255,248,225,0.42)"/>
        <stop offset="100%" stop-color="rgba(0,0,0,0.22)"/>
      </radialGradient>
    </defs>
    <!-- Fundo editorial estilo escritório / rua desfocada com persianas e luz quente -->
    <rect width="256" height="256" fill="url(#bg_${spec.id})"/>
    <g opacity="0.16" fill="#FFFFFF">
      <rect x="156" y="18" width="88" height="8" rx="2"/>
      <rect x="156" y="34" width="88" height="8" rx="2"/>
      <rect x="156" y="50" width="88" height="8" rx="2"/>
      <rect x="156" y="66" width="88" height="8" rx="2"/>
      <rect x="156" y="82" width="88" height="8" rx="2"/>
      <rect x="156" y="98" width="88" height="8" rx="2"/>
      <rect x="12" y="28" width="64" height="72" rx="4" opacity="0.45"/>
    </g>
    <rect width="256" height="256" fill="url(#glow_${spec.id})"/>
    ${hairBack}
    <!-- Ombros e Roupa com dobras de nanquim -->
    <path d="M30,256 C36,208 70,190 128,190 C186,190 220,208 226,256 Z" fill="${spec.outfit}" stroke="#111318" stroke-width="3.4"/>
    <path d="M58,216 C64,232 68,246 72,256 M198,216 C192,232 188,246 184,256" fill="none" stroke="rgba(0,0,0,0.32)" stroke-width="2.5" stroke-linecap="round"/>
    ${outfitExtra}
    ${badgeHtml}
    <!-- Pescoço com sombra projetada do queixo -->
    <path d="M108,166 L148,166 L152,204 C138,210 118,210 104,204 Z" fill="${spec.skin}" stroke="#111318" stroke-width="2.8"/>
    <path d="M108,170 Q128,196 148,170 L149,188 Q128,200 107,188 Z" fill="${spec.skinShadow}" opacity="0.82"/>
    <!-- Orelhas detalhadas -->
    <ellipse cx="83" cy="120" rx="8.5" ry="14" fill="${spec.skin}" stroke="#111318" stroke-width="2.6"/>
    <path d="M82,114 Q79,121 84,126" fill="none" stroke="${spec.skinShadow}" stroke-width="2"/>
    <ellipse cx="173" cy="120" rx="8.5" ry="14" fill="${spec.skin}" stroke="#111318" stroke-width="2.6"/>
    <path d="M174,114 Q177,121 172,126" fill="none" stroke="${spec.skinShadow}" stroke-width="2"/>
    ${earringsHtml}
    <!-- Rosto com sombreamento cel-shaded HQ -->
    <path d="${jawPath}" fill="${spec.skin}" stroke="#111318" stroke-width="3.2"/>
    <path d="M150,62 C166,82 170,136 149,174 C162,160 171,134 170,104 C170,76 161,66 150,62 Z" fill="${spec.skinShadow}" opacity="0.58"/>
    <path d="M90,138 C95,156 108,176 128,184 C112,180 96,162 90,138 Z" fill="${spec.skinShadow}" opacity="0.32"/>
    <!-- Maçãs do rosto suaves -->
    <ellipse cx="101" cy="134" rx="10" ry="5" fill="#D97766" opacity="0.14"/>
    <ellipse cx="155" cy="134" rx="10" ry="5" fill="#D97766" opacity="0.14"/>
    <!-- Sobrancelhas expressivas -->
    <path d="M94,104 Q107,96 120,102" fill="none" stroke="#111318" stroke-width="${isF ? "3.2" : "4"}" stroke-linecap="round"/>
    <path d="M136,102 Q149,96 162,104" fill="none" stroke="#111318" stroke-width="${isF ? "3.2" : "4"}" stroke-linecap="round"/>
    <!-- Olhos realistas estilo Graphic Novel (íris, pupila, brilho e cílios de nanquim) -->
    <path d="M96,115 Q107,108 118,115 Q107,121 96,115 Z" fill="#FFFFFF" stroke="#111318" stroke-width="1.8"/>
    <circle cx="107" cy="115" r="4.2" fill="${irisColor}"/>
    <circle cx="107" cy="115" r="2.1" fill="#0B0D12"/>
    <circle cx="105.5" cy="113.5" r="1.2" fill="#FFFFFF"/>
    <path d="M95,114 Q107,106 119,114" fill="none" stroke="#111318" stroke-width="${isF ? "3" : "2.4"}" stroke-linecap="round"/>
    <path d="M99,108 Q107,104 116,108" fill="none" stroke="${spec.skinShadow}" stroke-width="1.2"/>

    <path d="M138,115 Q149,108 160,115 Q149,121 138,115 Z" fill="#FFFFFF" stroke="#111318" stroke-width="1.8"/>
    <circle cx="149" cy="115" r="4.2" fill="${irisColor}"/>
    <circle cx="149" cy="115" r="2.1" fill="#0B0D12"/>
    <circle cx="147.5" cy="113.5" r="1.2" fill="#FFFFFF"/>
    <path d="M137,114 Q149,106 161,114" fill="none" stroke="#111318" stroke-width="${isF ? "3" : "2.4"}" stroke-linecap="round"/>
    <path d="M140,108 Q149,104 157,108" fill="none" stroke="${spec.skinShadow}" stroke-width="1.2"/>
    <!-- Nariz esculpido -->
    <path d="M128,113 L125,134 Q128,139 133,135" fill="none" stroke="#111318" stroke-width="2" stroke-linecap="round" opacity="0.72"/>
    <path d="M121,137 Q128,142 135,137" fill="none" stroke="${spec.skinShadow}" stroke-width="2.2" stroke-linecap="round"/>
    <line x1="129" y1="115" x2="128" y2="132" stroke="rgba(255,255,255,0.38)" stroke-width="2" stroke-linecap="round"/>
    ${facialHair}
    ${mouth}
    ${glasses}
    ${hairFront}
  </svg>`;

  return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg.replace(/\s+/g, " ").trim());
}

/**
 * Retorna um avatar EXCLUSIVO para qualquer personagem do jogo (sem jamais repetir).
 * - Os 23 personagens principais (Chefe, Sócios, Todas as 4 Autoridades, Todos os 4 Chefes da Cúpula/Rivais,
 *   Todos os 4 Candidatos às Eleições e Lideranças de MNLM, SUS, CPERS, Samba, ONGs e Associações)
 *   usam ilustrações PNG em alta definição no padrão Graphic Novel da Del. Patrícia Mendes.
 * - Todos os demais personagens secundários usam o motor Graphic Novel HQ cel-shaded em alta definição.
 */
export function getUniqueAvatar(key: string, fallbackGender: "m" | "f" = "m"): string {
  // 66 retratos PNG exclusivos em alta resolução no padrão HQ (zero repetição!)
  const exclusivePngs: Record<string, string> = {
    // Chefe & Equipe Principal
    chefe: "assets/avatars/avatar_bicheiro.png",
    "Chefe da Banca": "assets/avatars/avatar_bicheiro.png",
    "Seu Antônio (Sócio)": "assets/avatars/avatar_apontador_mesa.png",
    "Seu Zé da Banca": "assets/avatars/avatar_apontador_ponto.png",
    "Juca Malote": "assets/avatars/avatar_motoboy.png",

    // Todas as 4 Autoridades (100% PNG HQ!)
    aut_sinos: "assets/avatars/avatar_aut_sinos.png",
    aut_canoas: "assets/avatars/avatar_aut_canoas.png",
    aut_gravatai: "assets/avatars/avatar_aut_gravatai.png",
    aut_poa: "assets/avatars/avatar_aut_poa.png",

    // Todos os 4 Chefes da Cúpula & Rivais (100% PNG HQ!)
    "Comendador Silveira": "assets/avatars/avatar_comendador.png",
    "Alemão da BR": "assets/avatars/avatar_alemao.png",
    "Dona Carmem": "assets/avatars/avatar_carmem.png",
    "Turco do Sinos": "assets/avatars/avatar_turco.png",

    // Todos os 4 Candidatos às Eleições Municipais (100% PNG HQ!)
    pol_sinos: "assets/avatars/avatar_pol_sinos.png",
    pol_canoas: "assets/avatars/avatar_pol_canoas.png",
    pol_gravatai: "assets/avatars/avatar_pol_gravatai.png",
    pol_poa: "assets/avatars/avatar_pol_poa.png",

    // Todos os 20 Apontadores & Motoboys Candidatos (100% PNG HQ!)
    "Tião do Bar": "assets/avatars/avatar_st_tiao.png",
    "Dona Marlene": "assets/avatars/avatar_st_marlene.png",
    "Caco da Estação": "assets/avatars/avatar_st_caco.png",
    "Gerson Ligeiro": "assets/avatars/avatar_st_gerson.png",
    "Beto da BR": "assets/avatars/avatar_st_beto.png",
    "Nando Motoca": "assets/avatars/avatar_st_nando.png",
    "Chicão do Sinos": "assets/avatars/avatar_st_chicao.png",
    "Duda da Zona Norte": "assets/avatars/avatar_st_duda.png",
    "Valdir Velha Guarda": "assets/avatars/avatar_st_valdir.png",
    "Rafaela do Centro": "assets/avatars/avatar_st_rafaela.png",
    "Kiko do Trensurb": "assets/avatars/avatar_st_kiko.png",
    "Sandro Lábia": "assets/avatars/avatar_st_sandro.png",
    "Ademir da Esquina": "assets/avatars/avatar_st_ademir.png",
    "Claudinho do Calçadão": "assets/avatars/avatar_st_claudinho.png",
    "Tia Salete": "assets/avatars/avatar_st_salete.png",
    "Léo da Parada 48": "assets/avatars/avatar_st_leo.png",
    "Márcio da Ferragem": "assets/avatars/avatar_st_marcio.png",
    "Zuleica do Ponto": "assets/avatars/avatar_st_zuleica.png",
    "Dinho da 116": "assets/avatars/avatar_st_dinho.png",
    "Renato da Oficina": "assets/avatars/avatar_st_renato.png",

    // Todas as 30 Lideranças Comunitárias, Professoras, Samba, Associações & ONGs (100% PNG HQ!)
    com_mnlm_1: "assets/avatars/avatar_mnlm.png",
    com_mnlm_2: "assets/avatars/avatar_com_mnlm_2.png",
    com_mnlm_3: "assets/avatars/avatar_com_mnlm_3.png",
    com_mnlm_4: "assets/avatars/avatar_com_mnlm_4.png",
    com_sus_1: "assets/avatars/avatar_sus_acs.png",
    com_sus_2: "assets/avatars/avatar_com_sus_2.png",
    com_sus_3: "assets/avatars/avatar_com_sus_3.png",
    com_sus_4: "assets/avatars/avatar_com_sus_4.png",
    com_cpers_1: "assets/avatars/avatar_cpers.png",
    com_cpers_2: "assets/avatars/avatar_com_cpers_2.png",
    com_cpers_3: "assets/avatars/avatar_com_cpers_3.png",
    com_cpers_4: "assets/avatars/avatar_com_cpers_4.png",
    com_cpers_5: "assets/avatars/avatar_com_cpers_5.png",
    com_cpers_6: "assets/avatars/avatar_com_cpers_6.png",
    com_cpers_7: "assets/avatars/avatar_com_cpers_7.png",
    com_cpers_8: "assets/avatars/avatar_com_cpers_8.png",
    com_samba_1: "assets/avatars/avatar_samba_tingao.png",
    com_samba_2: "assets/avatars/avatar_samba_imperadores.png",
    com_samba_3: "assets/avatars/avatar_samba_bambas.png",
    com_samba_4: "assets/avatars/avatar_samba_gravatai.png",
    com_samba_5: "assets/avatars/avatar_samba_imperiosol.png",
    com_assoc_1: "assets/avatars/avatar_assoc_amovila.png",
    com_assoc_2: "assets/avatars/avatar_assoc_guajuviras.png",
    com_assoc_3: "assets/avatars/avatar_assoc_cohab.png",
    com_assoc_4: "assets/avatars/avatar_assoc_umbu.png",
    com_ong_1: "assets/avatars/avatar_ong_banco.png",
    com_ong_2: "assets/avatars/avatar_ong_misturai.png",
    com_ong_3: "assets/avatars/avatar_ong_calabria.png",
    com_ong_4: "assets/avatars/avatar_ong_wimbelemdon.png",
    com_ong_5: "assets/avatars/avatar_ong_projetovida.png"
  };

  if (exclusivePngs[key]) return exclusivePngs[key];
  if (cache.has(key)) return cache.get(key)!;

  let spec = NAMED_PORTRAITS[key];
  if (!spec) {
    // Fallback determinístico único para nomes gerados dinamicamente
    let hash = 0;
    for (let i = 0; i < key.length; i++) hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
    const skins = [SKIN_FAIR_1, SKIN_FAIR_2, SKIN_OLIVE, SKIN_FAIR_2, SKIN_PARDO, SKIN_BROWN, SKIN_FAIR_1, SKIN_DARK];
    const hairs = ["#3B2618", "#C89D54", "#18181B", "#7C2D12", "#6B7280", "#5C3A21"];
    const outfits = ["#1E3A8A", "#0F766E", "#7C2D12", "#374151", "#6D28D9", "#B45309"];
    const bgs = [["#1E3A5F", "#60A5FA"], ["#7C2D12", "#F59E0B"], ["#065F46", "#34D399"], ["#312E81", "#818CF8"]];
    const sk = skins[hash % skins.length];
    const bg = bgs[(hash >> 3) % bgs.length];
    spec = {
      id: "dyn_" + hash,
      gender: fallbackGender,
      skin: sk.skin,
      skinShadow: sk.shadow,
      hair: hairs[(hash >> 5) % hairs.length],
      hairStyle: fallbackGender === "f" ? (hash % 2 === 0 ? "bob" : "long") : (hash % 3 === 0 ? "slick" : "short"),
      bgTop: bg[0],
      bgBottom: bg[1],
      outfit: outfits[(hash >> 7) % outfits.length],
      outfitAccent: "#FACC15",
      collar: "shirt",
      glasses: hash % 4 === 0 ? "rect" : "none",
      facialHair: fallbackGender === "m" && hash % 3 === 1 ? "mustache" : "none",
      smile: "warm"
    };
  }

  const uri = renderPortraitSvg(spec);
  cache.set(key, uri);
  return uri;
}
