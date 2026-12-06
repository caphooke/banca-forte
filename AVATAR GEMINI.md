# AVATAR GEMINI — Guia Completo de Recriação de Avatares (**Banca Forte — RMPA**)

Este guia contém **todos os 66 personagens** do jogo **Banca Forte — Império da RMPA**, com prompts prontos para copiar e colar diretamente no **Google Gemini** (web ou app), mantendo **100% o padrão visual Graphic Novel / HQ do retrato da Del. Patrícia Mendes** (`avatar_aut_gravatai.png`).

---

## Como usar no Gemini para manter o padrão idêntico

1. **Referência visual (opcional, mas recomendado):** no chat do Gemini, anexe o arquivo `public/assets/avatars/avatar_aut_gravatai.png` (Del. Patrícia Mendes) e envie primeiro a instrução abaixo:
   > *"Use esta imagem apenas como referência de estilo artístico (traço de nanquim preto firme, pintura cel-shaded de graphic novel/HQ estilo GTA/Bande Dessinée, enquadramento fechado de busto/rosto 1:1 full-bleed sem bordas e fundo desfocado). A partir de agora vou pedir retratos de personagens diferentes mantendo exatamente esse mesmo estilo visual."*
2. **Cole 1 prompt por vez** da lista abaixo.
3. **Salve cada imagem** no formato PNG (ideal 512×512) dentro das pastas:
   - `public/assets/avatars/<nome_do_arquivo>.png`
   - `assets/avatars/<nome_do_arquivo>.png`
4. **Conecte no jogo:** adicione a chave e o caminho em `exclusivePngs` dentro de `src/ui/avatarStudio.ts` e rode `npm run build`.

---

## Base de Estilo Padrão (já embutida em cada prompt abaixo)

> `1:1 square full-bleed graphic novel comic-book head-and-shoulders close-up portrait, matching modern GTA / Bande Dessinée cel-shaded style: crisp bold black ink outlines, refined cel-shaded skin tones and hair highlights, expressive realistic proportions, warm natural lighting, softly blurred contextual background, edge-to-edge composition filling the entire square canvas with NO white border, NO circular frame, NO text, NO watermark.`

---

# PARTE 1 — PRIORIDADE ALTA (43 personagens que ainda estão em vetor HQ)

Estes são os personagens que ainda usam o motor vetorial em `src/ui/avatarStudio.ts`. Gerando estes primeiro no Gemini, **100% do jogo fica com retratos ilustrados em PNG!**

---

## 1A. Apontadores & Motoboys (20 personagens)

### 1. Tião do Bar
- **Chave `avatarStudio.ts`:** `"Tião do Bar"`
- **Arquivo:** `avatar_st_tiao.png`
```text
Generate a 1:1 square full-bleed graphic novel comic-book head-and-shoulders close-up portrait of "Tião do Bar", a 50-year-old dark-brown-skinned Brazilian neighborhood bar bookie from Sapucaia do Sul, RS. Short dark hair, thick neat mustache, warm streetwise smile, wearing an unbuttoned crisp white short-sleeve shirt over an undershirt. Softly blurred cozy Southern Brazilian corner bar with warm lighting in the background. Art style: modern graphic novel / GTA / Bande Dessinée cel-shaded illustration with crisp bold black ink linework, realistic facial proportions. Edge-to-edge full-bleed square, NO white border, NO circular frame, NO text, NO watermark.
```

### 2. Dona Marlene (Apontadora)
- **Chave `avatarStudio.ts`:** `"Dona Marlene"`
- **Arquivo:** `avatar_st_marlene.png`
```text
Generate a 1:1 square full-bleed graphic novel comic-book head-and-shoulders close-up portrait of "Dona Marlene", a 56-year-old fair-skinned blonde Southern Brazilian woman working as a neighborhood lottery bookie in Porto Alegre. Short honey-blonde bob hair, stylish rectangular eyeglasses, small gold earrings, warm sharp-eyed smile, wearing a magenta-pink collared blouse. Softly blurred sunlit neighborhood bakery counter in the background. Art style: modern graphic novel / GTA / Bande Dessinée cel-shaded illustration with crisp bold black ink linework, realistic facial proportions. Edge-to-edge full-bleed square, NO white border, NO circular frame, NO text, NO watermark.
```

### 3. Caco da Estação
- **Chave `avatarStudio.ts`:** `"Caco da Estação"`
- **Arquivo:** `avatar_st_caco.png`
```text
Generate a 1:1 square full-bleed graphic novel comic-book head-and-shoulders close-up portrait of "Caco da Estação", a 29-year-old light-tanned white Southern Brazilian young man from near the Trensurb train station. Short brown hair under a plain dark-blue baseball cap (no logo), light stubble, sly confident smirk, wearing a light grey polo shirt with navy collar trim. Softly blurred suburban train station walkway at morning light in the background. Art style: modern graphic novel / GTA / Bande Dessinée cel-shaded illustration with crisp bold black ink linework, realistic facial proportions. Edge-to-edge full-bleed square, NO white border, NO circular frame, NO text, NO watermark.
```

### 4. Gerson Ligeiro
- **Chave `avatarStudio.ts`:** `"Gerson Ligeiro"`
- **Arquivo:** `avatar_st_gerson.png`
```text
Generate a 1:1 square full-bleed graphic novel comic-book head-and-shoulders close-up portrait of "Gerson Ligeiro", a 34-year-old fair-skinned German-Brazilian man from Canoas with short sandy-blond hair, clean-shaven, quick alert friendly smile, wearing a dark charcoal polo shirt with subtle yellow collar stripe. Softly blurred busy commercial street in Canoas in the background. Art style: modern graphic novel / GTA / Bande Dessinée cel-shaded illustration with crisp bold black ink linework, realistic facial proportions. Edge-to-edge full-bleed square, NO white border, NO circular frame, NO text, NO watermark.
```

### 5. Beto da BR
- **Chave `avatarStudio.ts`:** `"Beto da BR"`
- **Arquivo:** `avatar_st_beto.png`
```text
Generate a 1:1 square full-bleed graphic novel comic-book head-and-shoulders close-up portrait of "Beto da BR", a 45-year-old olive-skinned Brazilian man from the BR-116 corridor. Slicked dark hair, trimmed full beard, calm experienced expression, wearing a deep teal collared button-down shirt. Softly blurred roadside diner and highway dusk glow in the background. Art style: modern graphic novel / GTA / Bande Dessinée cel-shaded illustration with crisp bold black ink linework, realistic facial proportions. Edge-to-edge full-bleed square, NO white border, NO circular frame, NO text, NO watermark.
```

### 6. Nando Motoca
- **Chave `avatarStudio.ts`:** `"Nando Motoca"`
- **Arquivo:** `avatar_st_nando.png`
```text
Generate a 1:1 square full-bleed graphic novel comic-book head-and-shoulders close-up portrait of "Nando Motoca", a 26-year-old fair-skinned blond Southern Brazilian motorcycle courier from Esteio, RS. Messy golden-blond short hair, light stubble, energetic grin, wearing a dark navy windbreaker motorcycle jacket with light blue accents. Softly blurred avenue with warm afternoon sunlight in the background. Art style: modern graphic novel / GTA / Bande Dessinée cel-shaded illustration with crisp bold black ink linework, realistic facial proportions. Edge-to-edge full-bleed square, NO white border, NO circular frame, NO text, NO watermark.
```

### 7. Chicão do Sinos
- **Chave `avatarStudio.ts`:** `"Chicão do Sinos"`
- **Arquivo:** `avatar_st_chicao.png`
```text
Generate a 1:1 square full-bleed graphic novel comic-book head-and-shoulders close-up portrait of "Chicão do Sinos", a 58-year-old tanned white Southern Brazilian man from São Leopoldo. Balding grey hair on the sides, bushy grey mustache, hearty reliable smile, wearing a burgundy plaid short-sleeve button shirt. Softly blurred historic Vale do Sinos downtown sidewalk in the background. Art style: modern graphic novel / GTA / Bande Dessinée cel-shaded illustration with crisp bold black ink linework, realistic facial proportions. Edge-to-edge full-bleed square, NO white border, NO circular frame, NO text, NO watermark.
```

### 8. Duda da Zona Norte
- **Chave `avatarStudio.ts`:** `"Duda da Zona Norte"`
- **Arquivo:** `avatar_st_duda.png`
```text
Generate a 1:1 square full-bleed graphic novel comic-book head-and-shoulders close-up portrait of "Duda da Zona Norte", a 28-year-old parda Brazilian young woman from Zona Norte of Porto Alegre. Voluminous dark curly hair, small gold hoop earrings, charismatic bright smile, wearing a mustard-yellow casual top and light denim jacket. Softly blurred sunny urban neighborhood corner in Porto Alegre in the background. Art style: modern graphic novel / GTA / Bande Dessinée cel-shaded illustration with crisp bold black ink linework, realistic facial proportions. Edge-to-edge full-bleed square, NO white border, NO circular frame, NO text, NO watermark.
```

### 9. Valdir Velha Guarda
- **Chave `avatarStudio.ts`:** `"Valdir Velha Guarda"`
- **Arquivo:** `avatar_st_valdir.png`
```text
Generate a 1:1 square full-bleed graphic novel comic-book head-and-shoulders close-up portrait of "Valdir Velha Guarda", a 65-year-old fair-skinned white Southern Brazilian veteran bookie. Neatly combed silver-white hair, round wire-rimmed eyeglasses, trimmed white mustache, dignified calm gaze, wearing a classic navy-blue collared shirt. Softly blurred vintage coffee shop interior in Porto Alegre in the background. Art style: modern graphic novel / GTA / Bande Dessinée cel-shaded illustration with crisp bold black ink linework, realistic facial proportions. Edge-to-edge full-bleed square, NO white border, NO circular frame, NO text, NO watermark.
```

### 10. Rafaela do Centro
- **Chave `avatarStudio.ts`:** `"Rafaela do Centro"`
- **Arquivo:** `avatar_st_rafaela.png`
```text
Generate a 1:1 square full-bleed graphic novel comic-book head-and-shoulders close-up portrait of "Rafaela do Centro", a 31-year-old fair-skinned Southern Brazilian woman from Centro Histórico of Porto Alegre. Long wavy auburn-brown hair, small silver earrings, confident clever smirk, wearing a crisp dark slate blouse with open collar. Softly blurred historic downtown Porto Alegre street with warm daylight in the background. Art style: modern graphic novel / GTA / Bande Dessinée cel-shaded illustration with crisp bold black ink linework, realistic facial proportions. Edge-to-edge full-bleed square, NO white border, NO circular frame, NO text, NO watermark.
```

### 11. Kiko do Trensurb
- **Chave `avatarStudio.ts`:** `"Kiko do Trensurb"`
- **Arquivo:** `avatar_st_kiko.png`
```text
Generate a 1:1 square full-bleed graphic novel comic-book head-and-shoulders close-up portrait of "Kiko do Trensurb", a 25-year-old Black Brazilian young courier from Canoas. Clean fade haircut under a plain forest-green cap (no text), bright warm friendly smile, wearing a clean white t-shirt under an open green zip hoodie. Softly blurred modern metro walkway in sunlight in the background. Art style: modern graphic novel / GTA / Bande Dessinée cel-shaded illustration with crisp bold black ink linework, realistic facial proportions. Edge-to-edge full-bleed square, NO white border, NO circular frame, NO text, NO watermark.
```

### 12. Sandro Lábia
- **Chave `avatarStudio.ts`:** `"Sandro Lábia"`
- **Arquivo:** `avatar_st_sandro.png`
```text
Generate a 1:1 square full-bleed graphic novel comic-book head-and-shoulders close-up portrait of "Sandro Lábia", a 39-year-old olive-skinned Brazilian smooth-talking bookie from Novo Hamburgo. Sleek dark hair, light-tinted aviator glasses, charming confident smirk, wearing an indigo polo shirt with a neat collar. Softly blurred sunlit downtown pedestrian walkway in the background. Art style: modern graphic novel / GTA / Bande Dessinée cel-shaded illustration with crisp bold black ink linework, realistic facial proportions. Edge-to-edge full-bleed square, NO white border, NO circular frame, NO text, NO watermark.
```

### 13. Ademir da Esquina
- **Chave `avatarStudio.ts`:** `"Ademir da Esquina"`
- **Arquivo:** `avatar_st_ademir.png`
```text
Generate a 1:1 square full-bleed graphic novel comic-book head-and-shoulders close-up portrait of "Ademir da Esquina", a 48-year-old pardo Brazilian neighborhood bookie from Cachoeirinha. Short dark graying hair, neat short beard, steady calm expression, wearing an olive-green short-sleeve button-down shirt. Softly blurred neighborhood newsstand street corner in the background. Art style: modern graphic novel / GTA / Bande Dessinée cel-shaded illustration with crisp bold black ink linework, realistic facial proportions. Edge-to-edge full-bleed square, NO white border, NO circular frame, NO text, NO watermark.
```

### 14. Claudinho do Calçadão
- **Chave `avatarStudio.ts`:** `"Claudinho do Calçadão"`
- **Arquivo:** `avatar_st_claudinho.png`
```text
Generate a 1:1 square full-bleed graphic novel comic-book head-and-shoulders close-up portrait of "Claudinho do Calçadão", a 36-year-old fair-skinned white Southern Brazilian man from Canoas downtown walkway. Short chestnut-brown hair, clean-shaven, friendly approachable grin, wearing a crimson-red polo shirt. Softly blurred sunny pedestrian shopping street in the background. Art style: modern graphic novel / GTA / Bande Dessinée cel-shaded illustration with crisp bold black ink linework, realistic facial proportions. Edge-to-edge full-bleed square, NO white border, NO circular frame, NO text, NO watermark.
```

### 15. Tia Salete
- **Chave `avatarStudio.ts`:** `"Tia Salete"`
- **Arquivo:** `avatar_st_salete.png`
```text
Generate a 1:1 square full-bleed graphic novel comic-book head-and-shoulders close-up portrait of "Tia Salete", a 63-year-old fair-skinned Southern Brazilian older woman from Sapucaia do Sul. Short silver-grey bob hair, round eyeglasses, warm motherly smile, small pearl earrings, wearing a teal floral-accented collared blouse. Softly blurred cozy neighborhood storefront window in the background. Art style: modern graphic novel / GTA / Bande Dessinée cel-shaded illustration with crisp bold black ink linework, realistic facial proportions. Edge-to-edge full-bleed square, NO white border, NO circular frame, NO text, NO watermark.
```

### 16. Léo da Parada 48
- **Chave `avatarStudio.ts`:** `"Léo da Parada 48"`
- **Arquivo:** `avatar_st_leo.png`
```text
Generate a 1:1 square full-bleed graphic novel comic-book head-and-shoulders close-up portrait of "Léo da Parada 48", a 27-year-old brown-skinned Brazilian motorcycle courier from Alvorada, RS. Short crisp dark hair, light beard stubble, focused confident smirk, wearing a black streetwear jacket with subtle yellow trim. Softly blurred busy avenue at golden hour in the background. Art style: modern graphic novel / GTA / Bande Dessinée cel-shaded illustration with crisp bold black ink linework, realistic facial proportions. Edge-to-edge full-bleed square, NO white border, NO circular frame, NO text, NO watermark.
```

### 17. Márcio da Ferragem
- **Chave `avatarStudio.ts`:** `"Márcio da Ferragem"`
- **Arquivo:** `avatar_st_marcio.png`
```text
Generate a 1:1 square full-bleed graphic novel comic-book head-and-shoulders close-up portrait of "Márcio da Ferragem", a 51-year-old fair-skinned Italian-Brazilian man from Gravataí. Receding brown-grey hair, full rugged beard, trustworthy calm expression, wearing an ochre-tan utility button-down work shirt. Softly blurred neighborhood hardware store shelves in the background. Art style: modern graphic novel / GTA / Bande Dessinée cel-shaded illustration with crisp bold black ink linework, realistic facial proportions. Edge-to-edge full-bleed square, NO white border, NO circular frame, NO text, NO watermark.
```

### 18. Zuleica do Ponto
- **Chave `avatarStudio.ts`:** `"Zuleica do Ponto"`
- **Arquivo:** `avatar_st_zuleica.png`
```text
Generate a 1:1 square full-bleed graphic novel comic-book head-and-shoulders close-up portrait of "Zuleica do Ponto", a 43-year-old olive-skinned Brazilian woman from Viamão / Porto Alegre. Long dark straight hair, gold hoop earrings, warm confident smile, wearing a royal-purple collared blouse. Softly blurred sunny neighborhood square with trees in the background. Art style: modern graphic novel / GTA / Bande Dessinée cel-shaded illustration with crisp bold black ink linework, realistic facial proportions. Edge-to-edge full-bleed square, NO white border, NO circular frame, NO text, NO watermark.
```

### 19. Dinho da 116
- **Chave `avatarStudio.ts`:** `"Dinho da 116"`
- **Arquivo:** `avatar_st_dinho.png`
```text
Generate a 1:1 square full-bleed graphic novel comic-book head-and-shoulders close-up portrait of "Dinho da 116", a 30-year-old pardo Brazilian motorcycle courier from São Leopoldo. Short dark hair, subtle goatee, alert streetwise smile, wearing a dark grey armored riding jacket over a red shirt. Softly blurred highway overpass in warm late-afternoon light in the background. Art style: modern graphic novel / GTA / Bande Dessinée cel-shaded illustration with crisp bold black ink linework, realistic facial proportions. Edge-to-edge full-bleed square, NO white border, NO circular frame, NO text, NO watermark.
```

### 20. Renato da Oficina
- **Chave `avatarStudio.ts`:** `"Renato da Oficina"`
- **Arquivo:** `avatar_st_renato.png`
```text
Generate a 1:1 square full-bleed graphic novel comic-book head-and-shoulders close-up portrait of "Renato da Oficina", a 46-year-old fair-skinned tanned Southern Brazilian mechanic and part-time bookie from Sapucaia do Sul. Short dark-brown hair, light stubble, honest warm grin, wearing a dark navy blue mechanic work shirt with open collar. Softly blurred sunlit auto repair shop interior in the background. Art style: modern graphic novel / GTA / Bande Dessinée cel-shaded illustration with crisp bold black ink linework, realistic facial proportions. Edge-to-edge full-bleed square, NO white border, NO circular frame, NO text, NO watermark.
```

---

## 1B. Lideranças Comunitárias, Professoras, Samba, Associações & ONGs (23 personagens)

### 21. Companheiro Valdir (MNLM — Sapucaia do Sul)
- **Chave `avatarStudio.ts`:** `"com_mnlm_2"`
- **Arquivo:** `avatar_com_mnlm_2.png`
```text
Generate a 1:1 square full-bleed graphic novel comic-book head-and-shoulders close-up portrait of "Companheiro Valdir", a 47-year-old tanned white Southern Brazilian housing movement leader from Sapucaia do Sul. Short brown hair under a plain crimson-red cap (no text), light beard stubble, earnest determined expression, wearing a red t-shirt. Softly blurred neighborhood community hall with warm sunlight in the background. Art style: modern graphic novel / GTA / Bande Dessinée cel-shaded illustration with crisp bold black ink linework, realistic facial proportions. Edge-to-edge full-bleed square, NO white border, NO circular frame, NO text, NO watermark.
```

### 22. Companheiro Sérgio (MNLM — Cozinha Solidária, São Leopoldo)
- **Chave `avatarStudio.ts`:** `"com_mnlm_3"`
- **Arquivo:** `avatar_com_mnlm_3.png`
```text
Generate a 1:1 square full-bleed graphic novel comic-book head-and-shoulders close-up portrait of "Companheiro Sérgio", a 52-year-old pardo Brazilian community kitchen organizer from Vila Brás, São Leopoldo. Short dark hair under a plain dark-red cap (no text), neat mustache, warm compassionate smile, wearing a red cotton t-shirt with a kitchen apron strap visible. Softly blurred warm community kitchen in the background. Art style: modern graphic novel / GTA / Bande Dessinée cel-shaded illustration with crisp bold black ink linework, realistic facial proportions. Edge-to-edge full-bleed square, NO white border, NO circular frame, NO text, NO watermark.
```

### 23. Companheiro Rogério (MNLM — Ocupação Lanceiros Negros, POA)
- **Chave `avatarStudio.ts`:** `"com_mnlm_4"`
- **Arquivo:** `avatar_com_mnlm_4.png`
```text
Generate a 1:1 square full-bleed graphic novel comic-book head-and-shoulders close-up portrait of "Companheiro Rogério", a 41-year-old Black Brazilian urban housing coordinator from Centro Histórico, Porto Alegre. Round eyeglasses, neat short beard, plain red cap (no text), calm resolute expression, wearing a red t-shirt under a dark winter jacket. Softly blurred historic Porto Alegre building corridor in cool winter light in the background. Art style: modern graphic novel / GTA / Bande Dessinée cel-shaded illustration with crisp bold black ink linework, realistic facial proportions. Edge-to-edge full-bleed square, NO white border, NO circular frame, NO text, NO watermark.
```

### 24. Enfª Camila (SUS — US Rubem Berta, POA)
- **Chave `avatarStudio.ts`:** `"com_sus_2"`
- **Arquivo:** `avatar_com_sus_2.png`
```text
Generate a 1:1 square full-bleed graphic novel comic-book head-and-shoulders close-up portrait of "Enfermeira Camila", a 33-year-old fair-skinned Southern Brazilian public health nurse from Rubem Berta, Porto Alegre. Long chestnut-brown hair pulled gently back, small stud earrings, warm caring smile, wearing a navy-blue public health vest over a white medical scrub top. Softly blurred bright sunlit community health clinic corridor in the background. Art style: modern graphic novel / GTA / Bande Dessinée cel-shaded illustration with crisp bold black ink linework, realistic facial proportions. Edge-to-edge full-bleed square, NO white border, NO circular frame, NO text, NO watermark.
```

### 25. ACS Simone (SUS — UBS Mathias Velho, Canoas)
- **Chave `avatarStudio.ts`:** `"com_sus_3"`
- **Arquivo:** `avatar_com_sus_3.png`
```text
Generate a 1:1 square full-bleed graphic novel comic-book head-and-shoulders close-up portrait of "ACS Simone", a 44-year-old olive-skinned Brazilian community health agent from Mathias Velho, Canoas. Dark shoulder-length bob hair, rectangular eyeglasses, attentive warm smile, wearing a royal-blue community health jacket over a light blue polo. Softly blurred neighborhood clinic waiting room with sunlit windows in the background. Art style: modern graphic novel / GTA / Bande Dessinée cel-shaded illustration with crisp bold black ink linework, realistic facial proportions. Edge-to-edge full-bleed square, NO white border, NO circular frame, NO text, NO watermark.
```

### 26. ACS Márcia (SUS — UBS Primor, Sapucaia do Sul)
- **Chave `avatarStudio.ts`:** `"com_sus_4"`
- **Arquivo:** `avatar_com_sus_4.png`
```text
Generate a 1:1 square full-bleed graphic novel comic-book head-and-shoulders close-up portrait of "ACS Márcia", a 39-year-old light-tanned white Southern Brazilian community health agent from Primor, Sapucaia do Sul. Wavy light-brown honey curly hair, small gold earrings, cheerful friendly smile, wearing a navy health agent vest over a light-blue blouse. Softly blurred sunny clinic garden entrance in the background. Art style: modern graphic novel / GTA / Bande Dessinée cel-shaded illustration with crisp bold black ink linework, realistic facial proportions. Edge-to-edge full-bleed square, NO white border, NO circular frame, NO text, NO watermark.
```

### 27. Profª Denise (CPERS — EMEF Padre Orestes, Canoas)
- **Chave `avatarStudio.ts`:** `"com_cpers_2"`
- **Arquivo:** `avatar_com_cpers_2.png`
```text
Generate a 1:1 square full-bleed graphic novel comic-book head-and-shoulders close-up portrait of "Professora Denise", a 37-year-old parda Brazilian physical education teacher from Mathias Velho, Canoas. Dark curly hair tied loosely, energetic warm smile, wearing a dark athletic zip jacket over a black t-shirt with a whistle lanyard around her neck. Softly blurred sunlit public school sports court in the background. Art style: modern graphic novel / GTA / Bande Dessinée cel-shaded illustration with crisp bold black ink linework, realistic facial proportions. Edge-to-edge full-bleed square, NO white border, NO circular frame, NO text, NO watermark.
```

### 28. Profª Helena (CPERS — E.E.E.M. Bento Gonçalves, São Leopoldo)
- **Chave `avatarStudio.ts`:** `"com_cpers_3"`
- **Arquivo:** `avatar_com_cpers_3.png`
```text
Generate a 1:1 square full-bleed graphic novel comic-book head-and-shoulders close-up portrait of "Professora Helena", a 54-year-old fair-skinned white Southern Brazilian public high school teacher from São Leopoldo. Auburn-brown bob hair, round tortoiseshell glasses, gentle intelligent smile, wearing a dark cardigan over a cream blouse. Softly blurred warm school library with bookshelves in the background. Art style: modern graphic novel / GTA / Bande Dessinée cel-shaded illustration with crisp bold black ink linework, realistic facial proportions. Edge-to-edge full-bleed square, NO white border, NO circular frame, NO text, NO watermark.
```

### 29. Profª Luciana (CPERS — EMEF Antônio Giudice, Humaitá, POA)
- **Chave `avatarStudio.ts`:** `"com_cpers_4"`
- **Arquivo:** `avatar_com_cpers_4.png`
```text
Generate a 1:1 square full-bleed graphic novel comic-book head-and-shoulders close-up portrait of "Professora Luciana", a 42-year-old Black Brazilian pedagogical coordinator from Humaitá, Porto Alegre. Long braided dark hair, stylish rectangular eyeglasses, small gold earrings, warm inspiring smile, wearing a mustard blazer over a black top. Softly blurred sunny school hallway in the background. Art style: modern graphic novel / GTA / Bande Dessinée cel-shaded illustration with crisp bold black ink linework, realistic facial proportions. Edge-to-edge full-bleed square, NO white border, NO circular frame, NO text, NO watermark.
```

### 30. Profª Simone (Instituto de Educação Flores da Cunha, POA)
- **Chave `avatarStudio.ts`:** `"com_cpers_5"`
- **Arquivo:** `avatar_com_cpers_5.png`
```text
Generate a 1:1 square full-bleed graphic novel comic-book head-and-shoulders close-up portrait of "Professora Simone", a 46-year-old fair-skinned blonde Southern Brazilian teacher from Instituto de Educação in Bom Fim, Porto Alegre. Long straight golden-blonde hair, sleek rectangular glasses, kind radiant smile, wearing a navy-blue blouse with white collar detail. Softly blurred historic classical school corridor with arched windows in the background. Art style: modern graphic novel / GTA / Bande Dessinée cel-shaded illustration with crisp bold black ink linework, realistic facial proportions. Edge-to-edge full-bleed square, NO white border, NO circular frame, NO text, NO watermark.
```

### 31. Profª Cláudia (Colégio Estadual Júlio de Castilhos — Julinho, POA)
- **Chave `avatarStudio.ts`:** `"com_cpers_6"`
- **Arquivo:** `avatar_com_cpers_6.png`
```text
Generate a 1:1 square full-bleed graphic novel comic-book head-and-shoulders close-up portrait of "Professora Cláudia", a 49-year-old olive-skinned Brazilian literature teacher from Colégio Julinho in Santana, Porto Alegre. Dark-brown wavy bob hair, thin round eyeglasses, calm confident expression, wearing a deep burgundy blazer over a beige top. Softly blurred bright classroom chalkboard and windows in the background. Art style: modern graphic novel / GTA / Bande Dessinée cel-shaded illustration with crisp bold black ink linework, realistic facial proportions. Edge-to-edge full-bleed square, NO white border, NO circular frame, NO text, NO watermark.
```

### 32. Profª Patrícia (EMEF João XXIII — Fátima, Canoas)
- **Chave `avatarStudio.ts`:** `"com_cpers_7"`
- **Arquivo:** `avatar_com_cpers_7.png`
```text
Generate a 1:1 square full-bleed graphic novel comic-book head-and-shoulders close-up portrait of "Professora Patrícia", a 35-year-old fair-skinned Southern Brazilian elementary teacher with warm reddish-brown curly hair, freckles, bright cheerful smile, wearing a forest-teal collared shirt. Softly blurred green sunlit school garden courtyard in the background. Art style: modern graphic novel / GTA / Bande Dessinée cel-shaded illustration with crisp bold black ink linework, realistic facial proportions. Edge-to-edge full-bleed square, NO white border, NO circular frame, NO text, NO watermark.
```

### 33. Profª Eliane (E.E.E.M. Érico Veríssimo — Gravataí)
- **Chave `avatarStudio.ts`:** `"com_cpers_8"`
- **Arquivo:** `avatar_com_cpers_8.png`
```text
Generate a 1:1 square full-bleed graphic novel comic-book head-and-shoulders close-up portrait of "Professora Eliane", a 45-year-old brown-skinned Brazilian arts teacher from Gravataí, RS. Chic dark shoulder-length bob hair, rectangular eyeglasses, gold stud earrings, warm proud smile, wearing an indigo-blue blazer with a subtle yellow scarf. Softly blurred school auditorium stage lighting in the background. Art style: modern graphic novel / GTA / Bande Dessinée cel-shaded illustration with crisp bold black ink linework, realistic facial proportions. Edge-to-edge full-bleed square, NO white border, NO circular frame, NO text, NO watermark.
```

### 34. Mestre Carlinhos (Bambas da Orgia — Santana / Azenha, POA)
- **Chave `avatarStudio.ts`:** `"com_samba_3"`
- **Arquivo:** `avatar_samba_bambas.png`
```text
Generate a 1:1 square full-bleed graphic novel comic-book head-and-shoulders close-up portrait of "Mestre Carlinhos", a 46-year-old pardo Brazilian samba school master from Bambas da Orgia in Porto Alegre. Neatly slicked dark hair, classic thin mustache, charismatic proud smile, wearing a royal-blue and white collared samba polo shirt. Softly blurred festive samba rehearsal hall with warm blue and white bokeh lights (no text) in the background. Art style: modern graphic novel / GTA / Bande Dessinée cel-shaded illustration with crisp bold black ink linework, realistic facial proportions. Edge-to-edge full-bleed square, NO white border, NO circular frame, NO text, NO watermark.
```

### 35. Dona Marlene (Acadêmicos de Gravataí)
- **Chave `avatarStudio.ts`:** `"com_samba_4"`
- **Arquivo:** `avatar_samba_gravatai.png`
```text
Generate a 1:1 square full-bleed graphic novel comic-book head-and-shoulders close-up portrait of "Dona Marlene", a 52-year-old light-tanned Brazilian samba harmony director from Gravataí, RS. Long dark-brown wavy hair, gold hoop earrings, radiant joyful smile, wearing a black and crimson-red embroidered samba blouse with golden trim. Softly blurred festive rehearsal courtyard with warm golden bokeh lights (no text) in the background. Art style: modern graphic novel / GTA / Bande Dessinée cel-shaded illustration with crisp bold black ink linework, realistic facial proportions. Edge-to-edge full-bleed square, NO white border, NO circular frame, NO text, NO watermark.
```

### 36. Mestre Beto (Império do Sol — São Leopoldo)
- **Chave `avatarStudio.ts`:** `"com_samba_5"`
- **Arquivo:** `avatar_samba_imperiosol.png`
```text
Generate a 1:1 square full-bleed graphic novel comic-book head-and-shoulders close-up portrait of "Mestre Beto", a 55-year-old fair-skinned white Southern Brazilian samba director from São Leopoldo. Short salt-and-pepper hair, trimmed graying beard, warm celebratory smile, wearing a golden-amber polo shirt with dark green collar accents. Softly blurred warm community hall with string lights (no text) in the background. Art style: modern graphic novel / GTA / Bande Dessinée cel-shaded illustration with crisp bold black ink linework, realistic facial proportions. Edge-to-edge full-bleed square, NO white border, NO circular frame, NO text, NO watermark.
```

### 37. Dona Rosângela (Associação de Moradores Guajuviras — Canoas)
- **Chave `avatarStudio.ts`:** `"com_assoc_2"`
- **Arquivo:** `avatar_assoc_guajuviras.png`
```text
Generate a 1:1 square full-bleed graphic novel comic-book head-and-shoulders close-up portrait of "Dona Rosângela", a 50-year-old parda Brazilian neighborhood association leader from Guajuviras, Canoas. Neat dark bob hair, small silver earrings, confident determined warm smile, wearing a deep teal button-down blouse. Softly blurred sunny neighborhood plaza with trees in the background. Art style: modern graphic novel / GTA / Bande Dessinée cel-shaded illustration with crisp bold black ink linework, realistic facial proportions. Edge-to-edge full-bleed square, NO white border, NO circular frame, NO text, NO watermark.
```

### 38. Seu Nelson (Associação Cohab / Capão da Cruz — Sapucaia do Sul)
- **Chave `avatarStudio.ts`:** `"com_assoc_3"`
- **Arquivo:** `avatar_assoc_cohab.png`
```text
Generate a 1:1 square full-bleed graphic novel comic-book head-and-shoulders close-up portrait of "Seu Nelson", a 53-year-old fair-skinned white Southern Brazilian neighborhood association leader from Sapucaia do Sul. Short brown hair with light gray temples, light stubble, sincere friendly gaze, wearing a slate-grey polo shirt with green trim. Softly blurred suburban soccer field and trees in warm daylight in the background. Art style: modern graphic novel / GTA / Bande Dessinée cel-shaded illustration with crisp bold black ink linework, realistic facial proportions. Edge-to-edge full-bleed square, NO white border, NO circular frame, NO text, NO watermark.
```

### 39. Dona Tereza (Associação do Bairro Umbu — Alvorada)
- **Chave `avatarStudio.ts`:** `"com_assoc_4"`
- **Arquivo:** `avatar_assoc_umbu.png`
```text
Generate a 1:1 square full-bleed graphic novel comic-book head-and-shoulders close-up portrait of "Dona Tereza", a 59-year-old olive-skinned Brazilian community leader from Bairro Umbu, Alvorada. Dark auburn curly shoulder-length hair, round glasses, warm compassionate smile, wearing a navy blouse with a yellow cardigan. Softly blurred bright neighborhood community center in the background. Art style: modern graphic novel / GTA / Bande Dessinée cel-shaded illustration with crisp bold black ink linework, realistic facial proportions. Edge-to-edge full-bleed square, NO white border, NO circular frame, NO text, NO watermark.
```

### 40. Coordenador Marcelo (ONG Misturaí — Quarto Distrito, POA)
- **Chave `avatarStudio.ts`:** `"com_ong_2"`
- **Arquivo:** `avatar_ong_misturai.png`
```text
Generate a 1:1 square full-bleed graphic novel comic-book head-and-shoulders close-up portrait of "Coordenador Marcelo", a 36-year-old olive-skinned Brazilian NGO coordinator from Quarto Distrito, Porto Alegre. Short curly dark hair, well-groomed full beard, warm approachable smile, wearing a vibrant orange crew-neck NGO t-shirt (no text). Softly blurred modern urban industrial brick warehouse with warm lights in the background. Art style: modern graphic novel / GTA / Bande Dessinée cel-shaded illustration with crisp bold black ink linework, realistic facial proportions. Edge-to-edge full-bleed square, NO white border, NO circular frame, NO text, NO watermark.
```

### 41. Educadora Aline (Rede Calábria — Restinga, POA)
- **Chave `avatarStudio.ts`:** `"com_ong_3"`
- **Arquivo:** `avatar_ong_calabria.png`
```text
Generate a 1:1 square full-bleed graphic novel comic-book head-and-shoulders close-up portrait of "Educadora Aline", a 32-year-old Black Brazilian youth educator from Restinga, Porto Alegre. Chic short natural hair, modern rectangular eyeglasses, small gold earrings, bright encouraging smile, wearing a royal-blue polo shirt with yellow collar accent. Softly blurred bright computer lab and classroom windows in the background. Art style: modern graphic novel / GTA / Bande Dessinée cel-shaded illustration with crisp bold black ink linework, realistic facial proportions. Edge-to-edge full-bleed square, NO white border, NO circular frame, NO text, NO watermark.
```

### 42. Voluntário Cristiano (ONG WimBelemDon — Belém Novo, POA)
- **Chave `avatarStudio.ts`:** `"com_ong_4"`
- **Arquivo:** `avatar_ong_wimbelemdon.png`
```text
Generate a 1:1 square full-bleed graphic novel comic-book head-and-shoulders close-up portrait of "Voluntário Cristiano", a 34-year-old fair-skinned tanned Southern Brazilian sports NGO coach from Belém Novo, Porto Alegre. Short light-brown hair, light stubble, sunny athletic smile, wearing a teal athletic polo shirt with yellow trim. Softly blurred outdoor tennis court and green trees by Guaíba lake in the background. Art style: modern graphic novel / GTA / Bande Dessinée cel-shaded illustration with crisp bold black ink linework, realistic facial proportions. Edge-to-edge full-bleed square, NO white border, NO circular frame, NO text, NO watermark.
```

### 43. Coordenadora Renata (Projeto Vida — Mathias Velho, Canoas)
- **Chave `avatarStudio.ts`:** `"com_ong_5"`
- **Arquivo:** `avatar_ong_projetovida.png`
```text
Generate a 1:1 square full-bleed graphic novel comic-book head-and-shoulders close-up portrait of "Coordenadora Renata", a 38-year-old parda Brazilian social project coordinator from Mathias Velho, Canoas. Long dark-brown straight hair, small earrings, warm gentle smile, wearing a sky-blue button-down shirt. Softly blurred bright community youth center with acoustic guitars blurred in the background. Art style: modern graphic novel / GTA / Bande Dessinée cel-shaded illustration with crisp bold black ink linework, realistic facial proportions. Edge-to-edge full-bleed square, NO white border, NO circular frame, NO text, NO watermark.
```

---

# PARTE 2 — PERSONAGENS QUE JÁ TÊM PNG (23 personagens — caso queira recriar algum)

Todos os 23 abaixo **já estão instalados em PNG no padrão HQ** dentro de `public/assets/avatars/`. Deixei os prompts aqui caso queira gerar variações futuras no Gemini:

### 44. Chefe da Banca (`chefe` / `avatar_bicheiro.png`)
```text
Generate a 1:1 square full-bleed graphic novel comic-book head-and-shoulders close-up portrait of a 48-year-old charismatic tanned white Southern Brazilian boss from Porto Alegre. Combed salt-and-pepper hair, classic glasses, confident calm gaze, wearing an unbuttoned sky-blue linen shirt with a subtle gold chain. Softly blurred sunlit historic downtown Porto Alegre street in the background. Modern graphic novel / GTA / Bande Dessinée cel-shaded style, crisp bold black ink linework, edge-to-edge full-bleed square, NO border, NO text, NO watermark.
```

### 45. Seu Antônio — Sócio (`"Seu Antônio (Sócio)"` / `avatar_apontador_mesa.png`)
```text
Generate a 1:1 square full-bleed graphic novel comic-book head-and-shoulders close-up portrait of "Seu Antônio", a 56-year-old pardo Brazilian veteran partner from Sapucaia do Sul. Short dark hair, thick neat mustache, warm trustworthy smile, wearing a crisp white dotted short-sleeve button shirt. Softly blurred traditional corner bakery interior in the background. Modern graphic novel / GTA / Bande Dessinée cel-shaded style, crisp bold black ink linework, edge-to-edge full-bleed square, NO border, NO text, NO watermark.
```

### 46. Seu Zé da Banca (`"Seu Zé da Banca"` / `avatar_apontador_ponto.png`)
```text
Generate a 1:1 square full-bleed graphic novel comic-book head-and-shoulders close-up portrait of "Seu Zé da Banca", a 59-year-old tanned Brazilian street bookie from RMPA. Short graying dark hair, mustache, steady friendly expression, wearing a white short-sleeve shirt with a pocket notebook and pen. Softly blurred sunny tiled street corner wall in the background. Modern graphic novel / GTA / Bande Dessinée cel-shaded style, crisp bold black ink linework, edge-to-edge full-bleed square, NO border, NO text, NO watermark.
```

### 47. Juca Malote (`"Juca Malote"` / `avatar_motoboy.png`)
```text
Generate a 1:1 square full-bleed graphic novel comic-book head-and-shoulders close-up portrait of "Juca Malote", a 28-year-old pardo Brazilian motorcycle courier from BR-116, RMPA. Short dark hair, sharp streetwise expression, wearing a dark charcoal motorcycle jacket with a brown leather messenger strap. Softly blurred highway overpass and sunlit trees in the background. Modern graphic novel / GTA / Bande Dessinée cel-shaded style, crisp bold black ink linework, edge-to-edge full-bleed square, NO border, NO text, NO watermark.
```

### 48. Insp. Rogério "Tigre" (`aut_sinos` / `avatar_aut_sinos.png`)
```text
Generate a 1:1 square full-bleed graphic novel comic-book head-and-shoulders close-up portrait of "Insp. Rogério Tigre", a 50-year-old tanned white Southern Brazilian police inspector from Vale do Sinos. Slicked dark hair with silver temples, thick mustache, knowing smirk, wearing a worn brown leather jacket over a dark olive collared shirt with a subtle metallic badge on the chest. Softly blurred dimly lit police precinct hallway in the background. Modern graphic novel / GTA / Bande Dessinée cel-shaded style, crisp bold black ink linework, edge-to-edge full-bleed square, NO border, NO text, NO watermark.
```

### 49. Del. Marcelo Peixoto (`aut_canoas` / `avatar_aut_canoas.png`)
```text
Generate a 1:1 square full-bleed graphic novel comic-book head-and-shoulders close-up portrait of "Del. Marcelo Peixoto", a 46-year-old white Southern Brazilian police delegate from Canoas. Neatly trimmed beard, rectangular glasses, serious composed expression, wearing a charcoal blazer over a light-blue open-collar shirt. Softly blurred sunlit detective office with bookshelves and window blinds in the background. Modern graphic novel / GTA / Bande Dessinée cel-shaded style, crisp bold black ink linework, edge-to-edge full-bleed square, NO border, NO text, NO watermark.
```

### 50. Del. Patrícia Mendes (`aut_gravatai` / `avatar_aut_gravatai.png`) — *PADRÃO DE REFERÊNCIA*
```text
Generate a 1:1 square full-bleed graphic novel comic-book head-and-shoulders close-up portrait of "Del. Patrícia Mendes", a 42-year-old fair-skinned white Southern Brazilian female police delegate from Gravataí. Wavy dark-brown shoulder-length hair, sharp confident slight smile, wearing a tailored navy-blue blazer over a crisp white open-collar shirt with a lanyard. Softly blurred bright modern police office with window blinds in the background. Modern graphic novel / GTA / Bande Dessinée cel-shaded style, crisp bold black ink linework, edge-to-edge full-bleed square, NO border, NO text, NO watermark.
```

### 51. Dr. Henrique Farias (`aut_poa` / `avatar_aut_poa.png`)
```text
Generate a 1:1 square full-bleed graphic novel comic-book head-and-shoulders close-up portrait of "Dr. Henrique Farias", a 48-year-old white Southern Brazilian prosecutor from Porto Alegre. Sleek silver-streaked dark hair, clean-shaven, stern determined expression, wearing a dark charcoal suit, white shirt, and dark burgundy tie. Softly blurred wood-paneled judicial office with window blinds in the background. Modern graphic novel / GTA / Bande Dessinée cel-shaded style, crisp bold black ink linework, edge-to-edge full-bleed square, NO border, NO text, NO watermark.
```

### 52. Comendador Silveira (`"Comendador Silveira"` / `avatar_comendador.png`)
```text
Generate a 1:1 square full-bleed graphic novel comic-book head-and-shoulders close-up portrait of "Comendador Silveira", a 68-year-old aristocratic white Southern Brazilian patriarch from Porto Alegre. Neatly combed silver-white hair, trimmed mustache, calm authoritative gaze, wearing a tailored cream-beige suit jacket over a light open-collar shirt. Softly blurred warm classic historic Mercado Público cafe interior in the background. Modern graphic novel / GTA / Bande Dessinée cel-shaded style, crisp bold black ink linework, edge-to-edge full-bleed square, NO border, NO text, NO watermark.
```

### 53. Alemão da BR (`"Alemão da BR"` / `avatar_alemao.png`)
```text
Generate a 1:1 square full-bleed graphic novel comic-book head-and-shoulders close-up portrait of "Alemão da BR", a 44-year-old German-Brazilian blond man from Canoas. Fair skin, short dirty-blond hair, rugged stubble, confident smirk, wearing a dark forest-green polo shirt and subtle gold chain. Softly blurred urban avenue near highway overpass at golden hour in the background. Modern graphic novel / GTA / Bande Dessinée cel-shaded style, crisp bold black ink linework, edge-to-edge full-bleed square, NO border, NO text, NO watermark.
```

### 54. Dona Carmem (`"Dona Carmem"` / `avatar_carmem.png`)
```text
Generate a 1:1 square full-bleed graphic novel comic-book head-and-shoulders close-up portrait of "Dona Carmem", a 55-year-old olive-skinned Brazilian businesswoman from Porto Alegre. Styled dark-auburn bob hair, gold earrings, sharp calculating smirk, wearing a deep plum-purple blazer over a cream blouse. Softly blurred warm sunlit office with blinds in the background. Modern graphic novel / GTA / Bande Dessinée cel-shaded style, crisp bold black ink linework, edge-to-edge full-bleed square, NO border, NO text, NO watermark.
```

### 55. Turco do Sinos (`"Turco do Sinos"` / `avatar_turco.png`)
```text
Generate a 1:1 square full-bleed graphic novel comic-book head-and-shoulders close-up portrait of "Turco do Sinos", a 52-year-old Arab-Brazilian man from São Leopoldo. Olive-tan skin, short salt-and-pepper hair, well-groomed beard, calm shrewd expression, wearing a deep burgundy collared button-down shirt. Softly blurred downtown commercial street of Vale do Sinos in the background. Modern graphic novel / GTA / Bande Dessinée cel-shaded style, crisp bold black ink linework, edge-to-edge full-bleed square, NO border, NO text, NO watermark.
```

### 56. Ver. Marcos da Vila (`pol_sinos` / `avatar_pol_sinos.png`)
```text
Generate a 1:1 square full-bleed graphic novel comic-book head-and-shoulders close-up portrait of "Ver. Marcos da Vila", a 42-year-old light-tanned white Southern Brazilian councilman from São Leopoldo. Neatly styled brown hair, warm charismatic smile, wearing a navy suit, white shirt, and golden-yellow tie. Softly blurred bright municipal council office in the background. Modern graphic novel / GTA / Bande Dessinée cel-shaded style, crisp bold black ink linework, edge-to-edge full-bleed square, NO border, NO text, NO watermark.
```

### 57. Ver. Dra. Luciana (`pol_canoas` / `avatar_pol_canoas.png`)
```text
Generate a 1:1 square full-bleed graphic novel comic-book head-and-shoulders close-up portrait of "Ver. Dra. Luciana", a 40-year-old fair-skinned blonde Southern Brazilian councilwoman from Canoas. Honey-blonde bob hair, stylish rectangular eyeglasses, warm confident smile, wearing a crisp white tailored blazer over a teal blouse. Softly blurred modern sunlit city hall office with blinds in the background. Modern graphic novel / GTA / Bande Dessinée cel-shaded style, crisp bold black ink linework, edge-to-edge full-bleed square, NO border, NO text, NO watermark.
```

### 58. Pref. Eduardo Silva (`pol_gravatai` / `avatar_pol_gravatai.png`)
```text
Generate a 1:1 square full-bleed graphic novel comic-book head-and-shoulders close-up portrait of "Pref. Eduardo Silva", a 56-year-old pardo Brazilian mayor from Gravataí. Short receding dark hair, neat mustache, rectangular glasses, calm seasoned statesman look, wearing a charcoal suit, white shirt, and sky-blue tie. Softly blurred municipal office with blinds in the background. Modern graphic novel / GTA / Bande Dessinée cel-shaded style, crisp bold black ink linework, edge-to-edge full-bleed square, NO border, NO text, NO watermark.
```

### 59. Dep. Dr. Ricardo Fontes (`pol_poa` / `avatar_pol_poa.png`)
```text
Generate a 1:1 square full-bleed graphic novel comic-book head-and-shoulders close-up portrait of "Dep. Dr. Ricardo Fontes", a 60-year-old fair-skinned white Southern Brazilian state deputy from Porto Alegre. Slicked silver-grey hair, thin metal-framed glasses, shrewd political smirk, wearing a dark tailored suit, white shirt, and royal blue tie. Softly blurred classic neoclassical legislative palace hall in the background. Modern graphic novel / GTA / Bande Dessinée cel-shaded style, crisp bold black ink linework, edge-to-edge full-bleed square, NO border, NO text, NO watermark.
```

### 60. Companheiro Cláudio (`com_mnlm_1` / `avatar_mnlm.png`)
```text
Generate a 1:1 square full-bleed graphic novel comic-book head-and-shoulders close-up portrait of "Companheiro Cláudio", a 50-year-old olive-skinned Brazilian housing leader from São Leopoldo. Salt-and-pepper beard, warm resolute gaze, wearing a red baseball cap and red cotton t-shirt. Softly blurred warm wooden community room background. Modern graphic novel / GTA / Bande Dessinée cel-shaded style, crisp bold black ink linework, edge-to-edge full-bleed square, NO border, NO text, NO watermark.
```

### 61. Josy — ACS SUS (`com_sus_1` / `avatar_sus_acs.png`)
```text
Generate a 1:1 square full-bleed graphic novel comic-book head-and-shoulders close-up portrait of "Josy", a 41-year-old parda Brazilian community health agent from São Leopoldo. Curly dark hair pulled back, clear-framed eyeglasses, warm kind smile, wearing a navy-blue SUS community health vest with reflective trim. Softly blurred sunny riverside neighborhood in the background. Modern graphic novel / GTA / Bande Dessinée cel-shaded style, crisp bold black ink linework, edge-to-edge full-bleed square, NO border, NO text, NO watermark.
```

### 62. Profª Vera — CPERS (`com_cpers_1` / `avatar_cpers.png`)
```text
Generate a 1:1 square full-bleed graphic novel comic-book head-and-shoulders close-up portrait of "Professora Vera", a 47-year-old fair-skinned blonde Southern Brazilian public school teacher from Sapucaia do Sul. Straight blonde bob hair, stylish beige cat-eye glasses, determined kind expression, wearing a black t-shirt. Softly blurred sunlit public school hallway in the background. Modern graphic novel / GTA / Bande Dessinée cel-shaded style, crisp bold black ink linework, edge-to-edge full-bleed square, NO border, NO text, NO watermark.
```

### 63. Mestre Renatinho — Tingão (`com_samba_1` / `avatar_samba_tingao.png`)
```text
Generate a 1:1 square full-bleed graphic novel comic-book head-and-shoulders close-up portrait of "Mestre Renatinho", a 38-year-old Black Brazilian samba drum master from Restinga, Porto Alegre. Warm bright smile, short stubble, plain dark-green cap (no text), emerald-green polo shirt with yellow collar trim. Softly blurred lively samba quadra with warm golden bokeh lights (no text) in the background. Modern graphic novel / GTA / Bande Dessinée cel-shaded style, crisp bold black ink linework, edge-to-edge full-bleed square, NO border, NO text, NO watermark.
```

### 64. Tia Neusa — Imperadores do Samba (`com_samba_2` / `avatar_samba_imperadores.png`)
```text
Generate a 1:1 square full-bleed graphic novel comic-book head-and-shoulders close-up portrait of "Tia Neusa", a 66-year-old Black Brazilian elder woman from Imperadores do Samba, Porto Alegre. Short silver-white curls, round glasses, gold hoop earrings, joyful dignified smile, crimson-red silk blouse with white trim. Softly blurred festive red-and-white bokeh lights (no text) in the background. Modern graphic novel / GTA / Bande Dessinée cel-shaded style, crisp bold black ink linework, edge-to-edge full-bleed square, NO border, NO text, NO watermark.
```

### 65. Coordenadora Fernanda — Banco de Alimentos RS (`com_ong_1` / `avatar_ong_banco.png`)
```text
Generate a 1:1 square full-bleed graphic novel comic-book head-and-shoulders close-up portrait of "Coordenadora Fernanda", a 35-year-old fair-skinned Southern Brazilian woman from Porto Alegre. Shoulder-length honey-brown hair, small stud earrings, bright empathetic smile, crisp sky-blue collared polo shirt. Softly blurred clean community food warehouse with stacked boxes in the background. Modern graphic novel / GTA / Bande Dessinée cel-shaded style, crisp bold black ink linework, edge-to-edge full-bleed square, NO border, NO text, NO watermark.
```

### 66. Seu Jorge — AMOVILA (`com_assoc_1` / `avatar_assoc_amovila.png`)
```text
Generate a 1:1 square full-bleed graphic novel comic-book head-and-shoulders close-up portrait of "Seu Jorge", a 61-year-old white Southern Brazilian neighborhood association president from Vila Nova, Porto Alegre. Receding silver-grey hair, neat mustache, rectangular glasses, friendly expression, crisp navy-blue button-down shirt. Softly blurred bright community hall with windows in the background. Modern graphic novel / GTA / Bande Dessinée cel-shaded style, crisp bold black ink linework, edge-to-edge full-bleed square, NO border, NO text, NO watermark.
```

---

## Snippet pronto para colar em `src/ui/avatarStudio.ts` (quando salvar os novos PNGs)

Depois de gerar e salvar os novos arquivos da **Parte 1** em `public/assets/avatars/` (e `assets/avatars/`), adicione-os ao objeto `exclusivePngs` em `src/ui/avatarStudio.ts`:

```ts
// Apontadores & Motoboys
"Tião do Bar":           "assets/avatars/avatar_st_tiao.png",
"Dona Marlene":          "assets/avatars/avatar_st_marlene.png",
"Caco da Estação":       "assets/avatars/avatar_st_caco.png",
"Gerson Ligeiro":        "assets/avatars/avatar_st_gerson.png",
"Beto da BR":            "assets/avatars/avatar_st_beto.png",
"Nando Motoca":          "assets/avatars/avatar_st_nando.png",
"Chicão do Sinos":       "assets/avatars/avatar_st_chicao.png",
"Duda da Zona Norte":    "assets/avatars/avatar_st_duda.png",
"Valdir Velha Guarda":   "assets/avatars/avatar_st_valdir.png",
"Rafaela do Centro":     "assets/avatars/avatar_st_rafaela.png",
"Kiko do Trensurb":      "assets/avatars/avatar_st_kiko.png",
"Sandro Lábia":          "assets/avatars/avatar_st_sandro.png",
"Ademir da Esquina":     "assets/avatars/avatar_st_ademir.png",
"Claudinho do Calçadão": "assets/avatars/avatar_st_claudinho.png",
"Tia Salete":            "assets/avatars/avatar_st_salete.png",
"Léo da Parada 48":      "assets/avatars/avatar_st_leo.png",
"Márcio da Ferragem":    "assets/avatars/avatar_st_marcio.png",
"Zuleica do Ponto":      "assets/avatars/avatar_st_zuleica.png",
"Dinho da 116":          "assets/avatars/avatar_st_dinho.png",
"Renato da Oficina":     "assets/avatars/avatar_st_renato.png",
// Lideranças Comunitárias, Professoras, Samba, Associações & ONGs
com_mnlm_2:              "assets/avatars/avatar_com_mnlm_2.png",
com_mnlm_3:              "assets/avatars/avatar_com_mnlm_3.png",
com_mnlm_4:              "assets/avatars/avatar_com_mnlm_4.png",
com_sus_2:               "assets/avatars/avatar_com_sus_2.png",
com_sus_3:               "assets/avatars/avatar_com_sus_3.png",
com_sus_4:               "assets/avatars/avatar_com_sus_4.png",
com_cpers_2:             "assets/avatars/avatar_com_cpers_2.png",
com_cpers_3:             "assets/avatars/avatar_com_cpers_3.png",
com_cpers_4:             "assets/avatars/avatar_com_cpers_4.png",
com_cpers_5:             "assets/avatars/avatar_com_cpers_5.png",
com_cpers_6:             "assets/avatars/avatar_com_cpers_6.png",
com_cpers_7:             "assets/avatars/avatar_com_cpers_7.png",
com_cpers_8:             "assets/avatars/avatar_com_cpers_8.png",
com_samba_3:             "assets/avatars/avatar_samba_bambas.png",
com_samba_4:             "assets/avatars/avatar_samba_gravatai.png",
com_samba_5:             "assets/avatars/avatar_samba_imperiosol.png",
com_assoc_2:             "assets/avatars/avatar_assoc_guajuviras.png",
com_assoc_3:             "assets/avatars/avatar_assoc_cohab.png",
com_assoc_4:             "assets/avatars/avatar_assoc_umbu.png",
com_ong_2:               "assets/avatars/avatar_ong_misturai.png",
com_ong_3:               "assets/avatars/avatar_ong_calabria.png",
com_ong_4:               "assets/avatars/avatar_ong_wimbelemdon.png",
com_ong_5:               "assets/avatars/avatar_ong_projetovida.png",
```
