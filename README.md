# Encefalite — experiência 3D interativa

Experiência educativa em formato **scrollytelling** sobre encefalite. O projeto combina narrativa por scroll, um cérebro 3D real, exploração por clique/toque, GSAP/ScrollTrigger e conteúdo médico explicativo.

## O que mudou nesta versão

### V5 — interação e ritmo de scroll

- a câmera volta automaticamente para a posição narrativa ao sair de **Explore o cérebro**;
- os textos das cenas longas agora ganham contraste de acordo com a posição real na tela: começam a entrar perto de 70% da viewport e já estão totalmente legíveis antes de alcançar o centro;
- as pontes visuais não ficam mais aparecendo em cinza antes do momento da animação;
- o bloco de convergência das causas ganhou tipografia mais uniforme;
- a antiga “decisão rápida” virou um **quiz de 5 questões**;
- há **19 perguntas** no banco e o conjunto é sorteado;
- alternativas também são embaralhadas, mas a resposta correta fica vinculada a um ID, portanto não muda de significado quando a ordem muda;
- cada resposta mostra explicação e fonte;
- ao terminar, é possível gerar outras 5 questões, evitando o conjunto anterior sempre que possível;
- a seção **PARTICIPANTES** continua com Victor Daniel, Matheus Eduardo e Tiago Santos;
- o footer agora inclui discretamente **desenvolvido por Victor Daniel**.


Esta versão já inclui o arquivo 3D fornecido para o projeto:

- **Human Brain** — 3DRT STUDIOS (Sketchfab: `Hanako.com`)
- arquivo web: `public/models/human-brain-web.glb`
- licença declarada no GLB original: **CC BY 4.0**
- fonte: https://sketchfab.com/3d-models/human-brain-7a27c17fd6c0488bb31ab093236a47fb

O GLB original tinha cerca de **3,7 MB**, **2.605 vértices** e **4.850 triângulos**. É uma única mesh, por isso as regiões educativas são hotspots calibrados sobre a superfície — o projeto não finge que o arquivo possui lobos separados.

### Compatibilidade do material

O arquivo original usa `KHR_materials_pbrSpecularGlossiness`, extensão antiga removida do `GLTFLoader` moderno. A versão `human-brain-web.glb` converte apenas esse fluxo de material para `pbrMetallicRoughness`.

Foram preservados:

- geometria;
- índices;
- UVs;
- textura de cor;
- normal map.

A conversão reproduzível está em:

```text
tools/convert_legacy_glb.py
```

## Stack

- Vite 8
- TypeScript
- Three.js 0.185.1
- GSAP 3.15 + ScrollTrigger
- HTML/CSS sem framework de UI

## Executar localmente

### Windows

Dê dois cliques em:

```text
start.bat
```

Na primeira execução, o script instala as dependências e inicia o Vite.

### Terminal

```bash
npm install
npm run dev
```

Abra:

```text
http://localhost:5173
```

## Build

```bash
npm run build
npm run preview
```

O resultado fica em `dist/`.

## GitHub Pages

O projeto já inclui:

```text
.github/workflows/deploy-pages.yml
```

O `vite.config.ts` usa `base: './'`, então o mesmo build funciona em:

```text
https://usuario.github.io/nome-do-repositorio/
```

ou em um domínio próprio configurado no Pages.

### Publicar

1. Crie um repositório no GitHub.
2. Envie todo o projeto para a branch `main`.
3. No GitHub, abra **Settings → Pages**.
4. Em **Build and deployment**, escolha **GitHub Actions**.
5. Faça um novo `push` ou execute manualmente o workflow **Deploy GitHub Pages**.

O workflow executa:

```text
checkout
→ Node 22
→ npm install
→ npm run build
→ upload de dist/
→ GitHub Pages
```

O cérebro GLB fica em `public/models/`; o Vite o copia para `dist/models/` durante o build.

## Sistema 3D

O cérebro real é carregado primeiro. Se houver algum problema no WebGL/arquivo, o projeto mantém um cérebro procedural como fallback.

O loader usa:

```text
models/human-brain-web.glb
↓
models/brain.glb (fallback opcional)
↓
cérebro procedural
```

### Hotspots

Como o modelo recebido possui uma única mesh, os hotspots não dependem de nomes de objetos internos. Depois do carregamento, o sistema:

1. normaliza e centraliza o cérebro;
2. usa direções anatômicas aproximadas;
3. lança raios contra a geometria real;
4. posiciona cada hotspot sobre a superfície encontrada.

Regiões educativas:

- lobo frontal;
- lobo parietal;
- lobo temporal;
- lobo occipital;
- cerebelo;
- tronco encefálico.

## Experiência implementada

- prólogo cinematográfico;
- cérebro persistente durante a página;
- câmera controlada pelo scroll;
- transição contínua definição → causas → inflamação;
- modo de exploração 3D;
- arrastar para girar;
- clique/toque em hotspots;
- botões alternativos acessíveis;
- inflamação visual por partículas e mudança gradual de material/luz;
- comparação encefalite × meningite × meningoencefalite;
- scanner 3D axial, coronal e sagital;
- sintomas e sinais de urgência;
- quiz rotativo de 5 questões com banco de 19 perguntas, placar, explicações e fontes;
- diagnóstico com imagem, LCR, EEG e exames;
- tratamento;
- demonstração de memória;
- demonstração de linguagem com busca de palavra;
- demonstração de movimento com mãos estilizadas;
- recuperação não linear;
- prevenção;
- fontes científicas;
- seção **PARTICIPANTES** com Victor Daniel, Matheus Eduardo e Tiago Santos;
- atribuição do modelo 3D no footer;
- movimento reduzido;
- responsividade desktop/mobile.

## Estrutura

```text
encefalite-experience-v5/
├─ .github/
│  └─ workflows/
│     └─ deploy-pages.yml
├─ docs/
│  ├─ ARQUITETURA.md
│  ├─ ATRIBUICOES.md
│  ├─ CONTEUDO.md
│  ├─ GITHUB_PAGES.md
│  ├─ MODELO_3D.md
│  └─ STORYBOARD.md
├─ public/
│  ├─ favicon.svg
│  └─ models/
│     ├─ human-brain-web.glb
│     ├─ model-manifest.json
│     ├─ ATTRIBUTION.txt
│     └─ README.txt
├─ src/
│  ├─ data/
│  ├─ modules/
│  ├─ main.ts
│  ├─ styles.css
│  └─ types.ts
├─ tools/
│  └─ convert_legacy_glb.py
├─ index.html
├─ package.json
├─ start.bat
├─ tsconfig.json
└─ vite.config.ts
```

## Atribuição do modelo

> “Human Brain” by 3DRT STUDIOS (Hanako.com), via Sketchfab, licensed under CC BY 4.0. Material workflow adapted for modern Three.js compatibility; geometry, base-color texture and normal map preserved.

Veja `docs/ATRIBUICOES.md`.

## Princípios editoriais

1. O 3D serve para ensinar, não apenas decorar.
2. Funções cerebrais complexas são descritas como redes, não como um único ponto.
3. Nenhuma interação fornece diagnóstico pessoal.
4. Sinais neurológicos agudos são tratados como situação de urgência.
5. Representações microscópicas são identificadas como simplificações educativas.
6. O conteúdo essencial não depende de hover.
7. Movimento reduzido preserva a informação.

## Fontes médicas principais

- World Health Organization. *Encephalitis: global threats, trends and public health implications*. Technical brief, 2025.
- Mayo Clinic. *Encephalitis — Symptoms and causes*.
- Mayo Clinic. *Encephalitis — Diagnosis and treatment*.
- NHS. *Encephalitis*.

As fontes também aparecem dentro da experiência.

## Ajustes de timing — V7

A V7 sincroniza as cenas longas pela posição real dos textos na viewport. Os `beat`s começam a aparecer perto de 78% da altura da tela, chegam a opacidade total antes de 61% e só começam a desaparecer depois de cruzarem a parte superior. As pontes de definição/causas possuem `ScrollTrigger`s próprios, evitando ficarem presas em meia opacidade quando já estão no centro da tela. A passagem de causas para inflamação também ganhou uma pequena zona de handoff antes do zoom 3D.


## Mudanças da V7

- Primeira fala das cenas longas aparece no momento correto ao entrar na seção.
- Título da seção de sinais ligeiramente menor.
- Comparação aprofundada entre encefalite infecciosa e autoimune, com sobreposição e diferenças apresentadas de forma cautelosa.
# encefalite-awareness
