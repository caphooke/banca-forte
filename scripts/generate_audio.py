#!/usr/bin/env python3
"""
Gerador de Áudio Humano + Sound Design Orgânico — Banca Forte (Valeu o Escrito — RMPA)
======================================================================================
Gera automaticamente:
1. Vozes neurais pt-BR pré-renderizadas (.mp3) em public/assets/audio/cutscenes/
   usando edge-tts com prosódia natural de conversa de rua (Grande Porto Alegre),
   casting coerente por perfil de personagem e pausas respiratórias reais.
2. Ambiência sutil de rua/boteco/sala (~-24 dB) em public/assets/audio/ambience/cutscene_bed.wav
   com loop contínuo sem estalos.
3. 12 SFX físicos e orgânicos (.wav) em public/assets/audio/sfx/ (carimbo, dinheiro vivo,
   roleta de madeira, rádio AM, sirene abafada, etc.) sem bipes 8-bit artificiais.
4. Catálogo TypeScript em src/audio/voiceCatalog.ts listando os clipes gerados (zero 404).
"""

from __future__ import annotations

import asyncio
import json
import math
import os
import random
import re
import struct
import wave
from dataclasses import dataclass
from pathlib import Path
from typing import Dict, List, Tuple

import edge_tts

ROOT = Path(__file__).resolve().parent.parent
AUDIO_ROOT = ROOT / "public" / "assets" / "audio"
CUTSCENES_DIR = AUDIO_ROOT / "cutscenes"
SFX_DIR = AUDIO_ROOT / "sfx"
AMBIENCE_DIR = AUDIO_ROOT / "ambience"
VOICE_CATALOG_TS = ROOT / "src" / "audio" / "voiceCatalog.ts"


@dataclass(frozen=True)
class VoiceProfile:
    key: str
    label: str
    voice: str
    rate: str
    pitch: str


# Casting vocal neural pt-BR nativo (sem sotaque estrangeiro), variando ritmo e grave/agudo
# de forma sutil e orgânica para diferenciar cada perfil da Grande Porto Alegre.
VOICE_PROFILES: Dict[str, VoiceProfile] = {
    "chefe": VoiceProfile(
        key="chefe",
        label="Banqueiro / Chefe (masculina madura, grave, calma e pausada)",
        voice="pt-BR-AntonioNeural",
        rate="-4%",
        pitch="-5Hz",
    ),
    "apontador": VoiceProfile(
        key="apontador",
        label="Seu Antônio / Velha Guarda / Associações (masculina popular e direta)",
        voice="pt-BR-AntonioNeural",
        rate="+2%",
        pitch="-1Hz",
    ),
    "cambista_agil": VoiceProfile(
        key="cambista_agil",
        label="Juca Malote / Mestres de Samba / Rua (masculina ágil e expressiva)",
        voice="pt-BR-AntonioNeural",
        rate="+5%",
        pitch="+3Hz",
    ),
    "mnlm": VoiceProfile(
        key="mnlm",
        label="Liderança de Ocupação MNLM (masculina firme, peso e urgência real)",
        voice="pt-BR-AntonioNeural",
        rate="-2%",
        pitch="-3Hz",
    ),
    "autoridade_m": VoiceProfile(
        key="autoridade_m",
        label="Delegado / Promotor / Comendador / Rival (masculina grave e imponente)",
        voice="pt-BR-AntonioNeural",
        rate="-5%",
        pitch="-8Hz",
    ),
    "saude_f": VoiceProfile(
        key="saude_f",
        label="Agente de Saúde SUS / Velha Guarda Feminina (feminina acolhedora e natural)",
        voice="pt-BR-FranciscaNeural",
        rate="-2%",
        pitch="-1Hz",
    ),
    "professora_f": VoiceProfile(
        key="professora_f",
        label="Professora CPERS / Delegada / Coordenação ONG (feminina clara e articulada)",
        voice="pt-BR-ThalitaMultilingualNeural",
        rate="-1%",
        pitch="+1Hz",
    ),
}


@dataclass(frozen=True)
class VoiceLine:
    clip_id: str
    speaker: str
    profile_key: str
    raw_text: str


def pick_profile_for_speaker(speaker: str, category: str = "") -> str:
    s = speaker.strip().lower()
    if "chefe da banca" in s:
        return "chefe"
    if "seu antônio" in s or "seu antonio" in s or "seu jorge" in s or "seu nelson" in s:
        return "apontador"
    if "juca malote" in s or "mestre " in s or "cristiano" in s or "marcelo" in s:
        return "cambista_agil"
    if category == "ocupacao" or "companheiro " in s or "mnlm" in s:
        return "mnlm"
    if (
        "comendador" in s
        or "insp." in s
        or "dr. henrique" in s
        or "alemão" in s
        or "alemao" in s
    ):
        return "autoridade_m"
    if (
        category == "ubs"
        or "josy" in s
        or "enf" in s
        or "acs " in s
        or "tia " in s
        or "dona " in s
    ):
        return "saude_f"
    if (
        category == "escola"
        or "prof" in s
        or "del. patrícia" in s
        or "del. patricia" in s
        or "fernanda" in s
        or "aline" in s
        or "renata" in s
    ):
        return "professora_f"
    return "apontador"


def prepare_human_prosody(raw: str) -> str:
    """
    Ajusta pontuação e pronúncia APENAS no texto enviado ao gerador de voz neural,
    inserindo pausas respiratórias reais e removendo marcas de UI/hashtags.
    O texto exibido na tela do jogo permanece intacto.
    """
    txt = raw.replace("\\n", "\n").strip()

    # Remove emojis, hashtags e anotações de UI entre parênteses tipo (+12 Comunidade)
    txt = re.sub(r"[\U0001F300-\U0001FAFF\u2600-\u27BF]", "", txt)
    txt = re.sub(r"#[A-Za-zÀ-ÿ0-9_]+", "", txt)
    txt = re.sub(r"\(\s*[+-]\d+[^)]*\)", "", txt)

    # Normaliza quebras de linha e reticências duplas em pausas respiratórias reais
    txt = re.sub(r"\r?\n+", ". ", txt)
    txt = re.sub(r"\.\.\.+", "... ", txt)
    txt = re.sub(r"(?<!\.)\.\.(?!\.)", ", ", txt)

    # Pronúncia natural gaúcha / brasileira de siglas, horários e moedas
    replacements = [
        (r"R\$\s?([\d.]+)", lambda m: f"{m.group(1)} reais"),
        (r"\bRMPA\b", "Região Metropolitana de Porto Alegre"),
        (r"\bPOA\b", "Porto Alegre"),
        (r"\bBR-116\b", "B R cento e dezesseis"),
        (r"\bBR-290\b", "B R duzentos e noventa"),
        (r"\bRS-118\b", "R S cento e dezoito"),
        (r"\bMNLM\b", "M N L M"),
        (r"\bGAECO\b", "Gaeco"),
        (r"\bMARGS\b", "Margs"),
        (r"\bUFRGS\b", "Ufrgs"),
        (r"\bAMOVILA\b", "Amovila"),
        (r"\bUBS\b", "posto de saúde"),
        (r"\bUS\b", "unidade de saúde"),
        (r"\bEMEF\b", "escola municipal"),
        (r"\bE\.E\.E\.M\.", "escola estadual"),
        (r"\bCPERS\b", "Cepers"),
        (r"\bLED\b", "léd"),
        (r"\bRG\b", "identidade"),
        (r"\bPJ\b", "P J"),
        (r"\bONG\b", "ongue"),
        (r"\b2,5x\b", "duas vezes e meia"),
        (r"\b(\d+)x\b", lambda m: f"{m.group(1)} vezes"),
        (r"(\d+)\s*°C", lambda m: f"{m.group(1)} graus"),
        (r"\b(\d+)h\s*às\s*(\d+)h\b", lambda m: f"{m.group(1)} horas às {m.group(2)} horas"),
        (r"\b(\d+)h(\d+)\b", lambda m: f"{m.group(1)} e {m.group(2)}"),
        (r"\b(\d+)h\b", lambda m: f"{m.group(1)} horas"),
        (r"\s*:\s*", ", "),
    ]
    for pat, rep in replacements:
        txt = re.sub(pat, rep, txt, flags=re.IGNORECASE if pat.startswith(r"\bBR") else 0)

    # Limpa pontuação duplicada e espaços extras
    txt = re.sub(r"\s+([,.!?])", r"\1", txt)
    txt = re.sub(r",\s*,+", ", ", txt)
    txt = re.sub(r"\.\s*\.", ". ", txt)
    txt = re.sub(r"\s+", " ", txt).strip()

    # Garante fechamento com pontuação natural
    if txt and txt[-1] not in ".!?":
        txt += "."
    return txt


def extract_story_cutscenes() -> List[VoiceLine]:
    """Lê todas as cutscenes principais diretamente de src/data/cutscenes.ts."""
    content = (ROOT / "src" / "data" / "cutscenes.ts").read_text(encoding="utf-8")
    lines: List[VoiceLine] = []

    # Encontra cada bloco de cutscene por id: "..."
    script_matches = list(re.finditer(r'id:\s*"([^"]+)"\s*,\s*chapterTag:', content))
    for i, sm in enumerate(script_matches):
        script_id = sm.group(1)
        start = sm.start()
        end = script_matches[i + 1].start() if i + 1 < len(script_matches) else len(content)
        block = content[start:end]

        frame_matches = list(
            re.finditer(
                r'speaker:\s*"((?:\\.|[^"\\])*)"[\s\S]*?text:\s*"((?:\\.|[^"\\])*)"',
                block,
            )
        )
        for idx, fm in enumerate(frame_matches):
            speaker = fm.group(1).replace('\\"', '"')
            raw_text = fm.group(2).replace('\\"', '"')
            profile_key = pick_profile_for_speaker(speaker)
            lines.append(
                VoiceLine(
                    clip_id=f"{script_id}_{idx}",
                    speaker=speaker,
                    profile_key=profile_key,
                    raw_text=raw_text,
                )
            )
    return lines


def extract_community_requests() -> List[VoiceLine]:
    """Lê todos os 30 pedidos comunitários reais diretamente de src/data/comunidade.ts."""
    content = (ROOT / "src" / "data" / "comunidade.ts").read_text(encoding="utf-8")
    lines: List[VoiceLine] = []

    item_pattern = re.compile(
        r'id:\s*"(com_[^"]+)"[\s\S]*?categoria:\s*"([^"]+)"[\s\S]*?lider:\s*"((?:\\.|[^"\\])*)"[\s\S]*?falaNarrada:\s*"((?:\\.|[^"\\])*)"'
    )
    for m in item_pattern.finditer(content):
        req_id = m.group(1)
        categoria = m.group(2)
        lider = m.group(3).replace('\\"', '"')
        fala = m.group(4).replace('\\"', '"')
        profile_key = pick_profile_for_speaker(lider, categoria)
        lines.append(
            VoiceLine(
                clip_id=f"community_{req_id}_0",
                speaker=lider,
                profile_key=profile_key,
                raw_text=fala,
            )
        )
    return lines


def extract_static_action_cutscenes() -> List[VoiceLine]:
    """Lê as 6 falas fixas (sem variáveis dinâmicas) de src/data/actionCutscenes.ts."""
    content = (ROOT / "src" / "data" / "actionCutscenes.ts").read_text(encoding="utf-8")
    lines: List[VoiceLine] = []

    pol_block_m = re.search(
        r"export function buildAcaoPoliticaCutscene[\s\S]*?return \{", content
    )
    if pol_block_m:
        pol_block = pol_block_m.group(0)
        for key in ("arrego", "varzea", "cestas", "vereador"):
            m = re.search(
                rf'{key}:\s*\{{[\s\S]*?speaker:\s*"([^"]+)"[\s\S]*?text:\s*"((?:\\.|[^"\\])*)"',
                pol_block,
            )
            if m:
                speaker = m.group(1)
                raw_text = m.group(2).replace('\\"', '"')
                lines.append(
                    VoiceLine(
                        clip_id=f"act_pol_{key}_0",
                        speaker=speaker,
                        profile_key=pick_profile_for_speaker(speaker),
                        raw_text=raw_text,
                    )
                )

    cupula_m = re.search(
        r'export function buildCupulaAcaoCutscene[\s\S]*?text:\s*tipo === "fundo"\s*\?\s*"((?:\\.|[^"\\])*)"\s*:\s*"((?:\\.|[^"\\])*)"',
        content,
    )
    if cupula_m:
        lines.append(
            VoiceLine(
                clip_id="act_cupula_fundo_0",
                speaker="Comendador Silveira",
                profile_key="autoridade_m",
                raw_text=cupula_m.group(1).replace('\\"', '"'),
            )
        )
        lines.append(
            VoiceLine(
                clip_id="act_cupula_arbitragem_0",
                speaker="Comendador Silveira",
                profile_key="autoridade_m",
                raw_text=cupula_m.group(2).replace('\\"', '"'),
            )
        )

    return lines


async def synthesize_one(
    sem: asyncio.Semaphore, line: VoiceLine, force: bool = False
) -> Tuple[str, int, str]:
    profile = VOICE_PROFILES[line.profile_key]
    out_path = CUTSCENES_DIR / f"{line.clip_id}.mp3"
    if not force and out_path.exists() and out_path.stat().st_size > 1000:
        return line.clip_id, out_path.stat().st_size, profile.voice

    spoken = prepare_human_prosody(line.raw_text)
    tmp_path = CUTSCENES_DIR / f".{line.clip_id}.tmp.mp3"

    async with sem:
        last_err: Exception | None = None
        for attempt in range(4):
            try:
                use_pitch = "+0Hz" if attempt >= 2 else profile.pitch
                comm = edge_tts.Communicate(
                    spoken,
                    voice=profile.voice,
                    rate=profile.rate,
                    pitch=use_pitch,
                )
                await comm.save(str(tmp_path))
                size = tmp_path.stat().st_size if tmp_path.exists() else 0
                if size > 1000:
                    os.replace(tmp_path, out_path)
                    await asyncio.sleep(0.25)
                    return line.clip_id, size, profile.voice
                raise RuntimeError(f"Arquivo muito pequeno ({size} bytes)")
            except Exception as exc:
                last_err = exc
                if tmp_path.exists():
                    tmp_path.unlink(missing_ok=True)
                await asyncio.sleep(1.2 * (attempt + 1))
        raise RuntimeError(f"Falha ao gerar {line.clip_id}: {last_err}")


# ==============================================================================
# SOUND DESIGN ORGÂNICO (AMBIÊNCIA + 12 SFX FÍSICOS EM WAV, ZERO 8-BIT)
# ==============================================================================

def write_wav_mono(path: Path, samples: List[float], sample_rate: int = 22050) -> int:
    path.parent.mkdir(parents=True, exist_ok=True)
    peak = max((abs(s) for s in samples), default=1.0)
    scale = 0.92 / peak if peak > 0.92 else 1.0
    pcm = bytearray()
    for s in samples:
        v = max(-1.0, min(1.0, s * scale))
        pcm.extend(struct.pack("<h", int(v * 32767.0)))
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sample_rate)
        wf.writeframes(bytes(pcm))
    return path.stat().st_size


def pink_noise_generator(seed: int):
    rng = random.Random(seed)
    b0 = b1 = b2 = b3 = b4 = b5 = b6 = 0.0
    while True:
        white = rng.uniform(-1.0, 1.0)
        b0 = 0.99886 * b0 + white * 0.0555179
        b1 = 0.99332 * b1 + white * 0.0750759
        b2 = 0.96900 * b2 + white * 0.1538520
        b3 = 0.86650 * b3 + white * 0.3104856
        b4 = 0.55000 * b4 + white * 0.5329522
        b5 = -0.7616 * b5 - white * 0.0168980
        pink = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11
        b6 = white * 0.115926
        yield pink


def lowpass_1pole(samples: List[float], cutoff_hz: float, sr: int) -> List[float]:
    rc = 1.0 / (2.0 * math.pi * cutoff_hz)
    dt = 1.0 / sr
    alpha = dt / (rc + dt)
    out = [0.0] * len(samples)
    y = 0.0
    for i, x in enumerate(samples):
        y += alpha * (x - y)
        out[i] = y
    return out


def highpass_1pole(samples: List[float], cutoff_hz: float, sr: int) -> List[float]:
    rc = 1.0 / (2.0 * math.pi * cutoff_hz)
    dt = 1.0 / sr
    alpha = rc / (rc + dt)
    out = [0.0] * len(samples)
    y = 0.0
    prev_x = 0.0
    for i, x in enumerate(samples):
        y = alpha * (y + x - prev_x)
        prev_x = x
        out[i] = y
    return out


def apply_fade(samples: List[float], fade_in_s: float, fade_out_s: float, sr: int) -> List[float]:
    n = len(samples)
    fi = min(n, int(fade_in_s * sr))
    fo = min(n, int(fade_out_s * sr))
    out = list(samples)
    for i in range(fi):
        out[i] *= 0.5 * (1.0 - math.cos(math.pi * i / max(1, fi)))
    for i in range(fo):
        idx = n - 1 - i
        out[idx] *= 0.5 * (1.0 - math.cos(math.pi * i / max(1, fo)))
    return out


def generate_cutscene_ambience_bed() -> int:
    """
    Gera um fundo sutil e orgânico de rua/boteco abafado (8s em loop perfeito)
    calibrado para ficar por volta de -24 dB sob as vozes, eliminando silêncio seco.
    """
    sr = 16000
    dur = 8.0
    n = int(sr * dur)
    pn = pink_noise_generator(4201)
    raw = [next(pn) for _ in range(n)]

    # Camada 1: ar quente de rua/boteco filtrado entre 90 Hz e 780 Hz
    warm = highpass_1pole(lowpass_1pole(raw, 780.0, sr), 90.0, sr)
    # Camada 2: leve movimento orgânico de trânsito distante / murmúrio suave
    pn2 = pink_noise_generator(9902)
    murmur_raw = [next(pn2) for _ in range(n)]
    murmur = highpass_1pole(lowpass_1pole(murmur_raw, 420.0, sr), 140.0, sr)

    samples = []
    for i in range(n):
        t = i / sr
        swell = 0.78 + 0.22 * math.sin(2.0 * math.pi * t / dur)
        swell2 = 0.65 + 0.35 * math.sin(2.0 * math.pi * 2.0 * t / dur + 1.1)
        val = (warm[i] * 0.65 * swell + murmur[i] * 0.45 * swell2) * 0.38
        samples.append(val)

    # Crossfade circular nos 0.4s finais para loop 100% sem clique
    xf = int(0.4 * sr)
    for i in range(xf):
        w = i / xf
        samples[i] = samples[i] * w + samples[n - xf + i] * (1.0 - w)
    samples = samples[: n - xf]

    return write_wav_mono(AMBIENCE_DIR / "cutscene_bed.wav", samples, sr)


def karplus_pluck(freq: float, dur: float, sr: int, brightness: float = 0.55, seed: int = 7) -> List[float]:
    """Síntese física de corda/madeira dedilhada (som acústico quente, sem oscilador sintético)."""
    rng = random.Random(seed)
    period = max(2, int(round(sr / freq)))
    buf = [rng.uniform(-1.0, 1.0) for _ in range(period)]
    # Suaviza excitação inicial para timbre mais aveludado
    for _ in range(2):
        buf = [0.5 * (buf[i] + buf[(i - 1) % period]) for i in range(period)]
    n = int(sr * dur)
    out = [0.0] * n
    damp = 0.994 - (1.0 - brightness) * 0.012
    for i in range(n):
        p = i % period
        nxt = (p + 1) % period
        val = buf[p]
        out[i] = val
        buf[p] = damp * (brightness * val + (1.0 - brightness) * buf[nxt])
    return apply_fade(out, 0.004, 0.04, sr)


def generate_all_organic_sfx() -> Dict[str, int]:
    sr = 22050
    sizes: Dict[str, int] = {}

    # 1. click.wav — toque sutil de madeira/papel no balcão
    n = int(sr * 0.055)
    pn = pink_noise_generator(101)
    s = []
    for i in range(n):
        t = i / sr
        body = math.sin(2 * math.pi * (320 - 140 * t / 0.055) * t) * math.exp(-t * 78)
        tap = next(pn) * math.exp(-t * 140) * 0.45
        s.append((body * 0.55 + tap) * 0.6)
    sizes["click"] = write_wav_mono(SFX_DIR / "click.wav", lowpass_1pole(s, 2600, sr), sr)

    # 2. stamp.wav — carimbo de borracha firme no talão de papel carbono
    n = int(sr * 0.19)
    pn = pink_noise_generator(202)
    raw_n = [next(pn) for _ in range(n)]
    slap = highpass_1pole(lowpass_1pole(raw_n, 1800, sr), 220, sr)
    s = []
    for i in range(n):
        t = i / sr
        thump = math.sin(2 * math.pi * (128 * math.exp(-t * 14) + 52) * t) * math.exp(-t * 24)
        wood = math.sin(2 * math.pi * 240 * t) * math.exp(-t * 42) * 0.35
        paper = slap[i] * math.exp(-t * 48) * 0.95
        s.append((thump * 0.85 + wood + paper) * 0.8)
    sizes["stamp"] = write_wav_mono(SFX_DIR / "stamp.wav", apply_fade(s, 0.002, 0.03, sr), sr)

    # 3. cash.wav — farfalhar de cédulas + dois toques metálicos quentes de moeda
    n = int(sr * 0.46)
    pn = pink_noise_generator(303)
    rustle = highpass_1pole(lowpass_1pole([next(pn) for _ in range(n)], 5200, sr), 1200, sr)
    s = [0.0] * n
    for i in range(n):
        t = i / sr
        # Cédula passando no dedo (0.00s - 0.14s)
        env_paper = math.sin(math.pi * min(1.0, t / 0.13)) * math.exp(-t * 9) if t < 0.16 else 0.0
        v = rustle[i] * env_paper * 0.55
        # Moeda 1 (0.07s) e Moeda 2 (0.17s) — parciais metálicos físicos inarmônicos
        for onset, base in ((0.06, 2140.0), (0.16, 2680.0)):
            if t >= onset:
                dt = t - onset
                coin = (
                    math.sin(2 * math.pi * base * dt) * math.exp(-dt * 15) * 0.42
                    + math.sin(2 * math.pi * base * 1.49 * dt) * math.exp(-dt * 21) * 0.24
                    + math.sin(2 * math.pi * base * 2.13 * dt) * math.exp(-dt * 28) * 0.14
                )
                v += coin * 0.65
        s[i] = v
    sizes["cash"] = write_wav_mono(SFX_DIR / "cash.wav", apply_fade(s, 0.005, 0.06, sr), sr)

    # 4. loss.wav — batida seca grave + corda abafada descendente (zero sawtooth)
    n = int(sr * 0.42)
    p1 = karplus_pluck(146.83, 0.36, sr, brightness=0.35, seed=41)
    p2 = karplus_pluck(110.0, 0.36, sr, brightness=0.30, seed=42)
    s = [0.0] * n
    off = int(0.11 * sr)
    for i in range(len(p1)):
        if i < n:
            s[i] += p1[i] * 0.6
    for i in range(len(p2)):
        if i + off < n:
            s[i + off] += p2[i] * 0.72
    sizes["loss"] = write_wav_mono(SFX_DIR / "loss.wav", lowpass_1pole(apply_fade(s, 0.005, 0.08, sr), 900, sr), sr)

    # 5. alert.wav — dois toques firmes de sino de balcão / madeira abafada (sem onda quadrada!)
    n = int(sr * 0.44)
    s = [0.0] * n
    for onset, f0 in ((0.0, 620.0), (0.14, 520.0)):
        for i in range(n):
            t = i / sr
            if t >= onset:
                dt = t - onset
                bell = (
                    math.sin(2 * math.pi * f0 * dt) * math.exp(-dt * 12) * 0.55
                    + math.sin(2 * math.pi * f0 * 2.02 * dt) * math.exp(-dt * 22) * 0.20
                    + math.sin(2 * math.pi * f0 * 0.5 * dt) * math.exp(-dt * 18) * 0.25
                )
                s[i] += bell * 0.65
    sizes["alert"] = write_wav_mono(SFX_DIR / "alert.wav", lowpass_1pole(apply_fade(s, 0.004, 0.06, sr), 2200, sr), sr)

    # 6. siren.wav — sirene policial distante filtrada atrás da janela (orgânica, cinematográfica)
    n = int(sr * 1.05)
    pn = pink_noise_generator(606)
    air = lowpass_1pole([next(pn) for _ in range(n)], 600, sr)
    s = [0.0] * n
    phase = 0.0
    for i in range(n):
        t = i / sr
        # Dois ciclos suaves de sirene distante (540 Hz <-> 860 Hz)
        lfo = 0.5 - 0.5 * math.cos(2 * math.pi * 1.45 * t)
        freq = 540.0 + 320.0 * lfo
        phase += 2 * math.pi * freq / sr
        tone = math.sin(phase) * 0.6 + math.sin(phase * 2.0) * 0.16 + math.sin(phase * 3.0) * 0.05
        env = math.sin(math.pi * (t / 1.05))
        s[i] = tone * env * 0.48 + air[i] * 0.18
    s = highpass_1pole(lowpass_1pole(s, 1250, sr), 280, sr)
    sizes["siren"] = write_wav_mono(SFX_DIR / "siren.wav", apply_fade(s, 0.08, 0.18, sr), sr)

    # 7. levelUp.wav — acorde acústico quente (violão/marimba em Ré maior)
    n = int(sr * 0.85)
    s = [0.0] * n
    notes = [(0.0, 293.66), (0.09, 369.99), (0.18, 440.0), (0.28, 587.33)]
    for idx, (onset, freq) in enumerate(notes):
        pl = karplus_pluck(freq, 0.55, sr, brightness=0.62, seed=70 + idx)
        off = int(onset * sr)
        for i, val in enumerate(pl):
            if i + off < n:
                s[i + off] += val * 0.42
    sizes["levelUp"] = write_wav_mono(SFX_DIR / "levelUp.wav", apply_fade(s, 0.005, 0.14, sr), sr)

    # 8. radio.wav — chiado curto de rádio AM / comunicador de rua com clique físico
    n = int(sr * 0.28)
    pn = pink_noise_generator(808)
    st = highpass_1pole(lowpass_1pole([next(pn) for _ in range(n)], 2900, sr), 650, sr)
    s = []
    for i in range(n):
        t = i / sr
        click_in = math.sin(2 * math.pi * 420 * t) * math.exp(-t * 95) * 0.45
        env = math.sin(math.pi * min(1.0, t / 0.24))
        carrier = math.sin(2 * math.pi * 1020 * t) * math.exp(-abs(t - 0.09) * 38) * 0.14
        s.append((st[i] * env * 0.55 + click_in + carrier) * 0.72)
    sizes["radio"] = write_wav_mono(SFX_DIR / "radio.wav", apply_fade(s, 0.005, 0.05, sr), sr)

    # 9. tension.wav — grave orgânico de contrabaixo + pulso abafado (ambiente de esquina tensa)
    n = int(sr * 0.78)
    pn = pink_noise_generator(909)
    rumble = lowpass_1pole([next(pn) for _ in range(n)], 180, sr)
    s = []
    for i in range(n):
        t = i / sr
        env = math.sin(math.pi * (t / 0.78))
        bass = (
            math.sin(2 * math.pi * (73.42 - 3.0 * t) * t) * 0.65
            + math.sin(2 * math.pi * (110.0 - 2.0 * t) * t) * 0.25
        )
        pulse = math.sin(2 * math.pi * 52 * t) * math.exp(-t * 14) * 0.45
        s.append((bass * env * 0.62 + pulse + rumble[i] * 0.35) * 0.78)
    sizes["tension"] = write_wav_mono(SFX_DIR / "tension.wav", lowpass_1pole(apply_fade(s, 0.04, 0.18, sr), 420, sr), sr)

    # 10. drawTick.wav — estalo orgânico de bolinha de madeira no globo de sorteio
    n = int(sr * 0.045)
    pn = pink_noise_generator(1010)
    s = []
    for i in range(n):
        t = i / sr
        wood = (
            math.sin(2 * math.pi * 780 * t) * math.exp(-t * 110) * 0.55
            + math.sin(2 * math.pi * 1340 * t) * math.exp(-t * 150) * 0.25
        )
        s.append((wood + next(pn) * math.exp(-t * 180) * 0.22) * 0.65)
    sizes["drawTick"] = write_wav_mono(SFX_DIR / "drawTick.wav", lowpass_1pole(s, 3000, sr), sr)

    # 11. drawReveal.wav — campainha acústica quente + carimbo suave de resultado
    n = int(sr * 0.42)
    s = []
    for i in range(n):
        t = i / sr
        thud = math.sin(2 * math.pi * 135 * t) * math.exp(-t * 32) * 0.38
        chime = (
            math.sin(2 * math.pi * 659.25 * t) * math.exp(-t * 11) * 0.42
            + math.sin(2 * math.pi * 987.77 * max(0.0, t - 0.05)) * (1.0 if t >= 0.05 else 0.0) * math.exp(-max(0.0, t - 0.05) * 9.5) * 0.45
        )
        s.append((thud + chime) * 0.75)
    sizes["drawReveal"] = write_wav_mono(SFX_DIR / "drawReveal.wav", apply_fade(s, 0.004, 0.08, sr), sr)

    # 12. typeBlip.wav — micro-toque de grafite / papel quase imperceptível
    n = int(sr * 0.024)
    pn = pink_noise_generator(1212)
    raw = [next(pn) for _ in range(n)]
    filt = highpass_1pole(lowpass_1pole(raw, 2100, sr), 550, sr)
    s = [filt[i] * math.exp(-(i / sr) * 190) * 0.28 for i in range(n)]
    sizes["typeBlip"] = write_wav_mono(SFX_DIR / "typeBlip.wav", s, sr)

    return sizes


def write_voice_catalog_ts(lines: List[VoiceLine]) -> None:
    clips_list = sorted({line.clip_id for line in lines})
    cast_map = {
        line.clip_id: {
            "speaker": line.speaker,
            "profile": line.profile_key,
            "voice": VOICE_PROFILES[line.profile_key].voice,
        }
        for line in lines
    }
    ts = f"""// Gerado automaticamente por scripts/generate_audio.py — não editar manualmente.
// Garante que apenas clipes .mp3 existentes sejam requisitados (zero HTTP 404).

export const PRE_RENDERED_VOICE_CLIPS: ReadonlySet<string> = new Set({json.dumps(clips_list, ensure_ascii=False, indent=2)});

export const VOICE_CLIP_META: Record<string, {{ speaker: string; profile: string; voice: string }}> = {json.dumps(cast_map, ensure_ascii=False, indent=2)};
"""
    VOICE_CATALOG_TS.write_text(ts, encoding="utf-8")


async def main() -> None:
    CUTSCENES_DIR.mkdir(parents=True, exist_ok=True)
    SFX_DIR.mkdir(parents=True, exist_ok=True)
    AMBIENCE_DIR.mkdir(parents=True, exist_ok=True)

    story_lines = extract_story_cutscenes()
    community_lines = extract_community_requests()
    static_action_lines = extract_static_action_cutscenes()
    all_lines = story_lines + community_lines + static_action_lines

    print(
        f"[AUDIO] Falas detectadas: {len(story_lines)} história + "
        f"{len(community_lines)} comunidade + {len(static_action_lines)} ações fixas = "
        f"{len(all_lines)} arquivos .mp3"
    )

    sem = asyncio.Semaphore(2)
    force = "--force" in os.sys.argv
    tasks = [synthesize_one(sem, line, force=force) for line in all_lines]
    results = await asyncio.gather(*tasks)

    total_voice_bytes = sum(sz for _, sz, _ in results)
    print(f"[AUDIO] {len(results)} vozes neurais geradas ({total_voice_bytes / 1024:.1f} KB total)")

    amb_size = generate_cutscene_ambience_bed()
    print(f"[AUDIO] Ambiência orgânica gerada: cutscene_bed.wav ({amb_size / 1024:.1f} KB)")

    sfx_sizes = generate_all_organic_sfx()
    print(
        f"[AUDIO] {len(sfx_sizes)} SFX físicos gerados "
        f"({sum(sfx_sizes.values()) / 1024:.1f} KB total)"
    )

    write_voice_catalog_ts(all_lines)
    print(f"[AUDIO] Catálogo TS atualizado: {VOICE_CATALOG_TS.relative_to(ROOT)}")

    # Verificação de integridade: nenhum arquivo zerado
    zero_files = [
        p
        for p in AUDIO_ROOT.rglob("*")
        if p.is_file() and p.stat().st_size == 0
    ]
    if zero_files:
        raise RuntimeError(f"Arquivos com tamanho zero encontrados: {zero_files}")
    print("[AUDIO] Verificação concluída: 0 arquivos vazios.")


if __name__ == "__main__":
    asyncio.run(main())
