# Arquitetura

## 1. Camada narrativa

O HTML contém todo o conteúdo textual e continua semanticamente legível mesmo sem WebGL. As seções usam `data-scene` e `data-chapter` para conectar conteúdo, navegação e estado 3D.

## 2. Three.js

`src/modules/BrainExperience.ts` mantém uma única cena durante toda a página.

```text
scene
└─ storyRoot
   ├─ visualRoot
   │  ├─ cérebro procedural (fallback)
   │  ├─ human-brain-web.glb (quando carregado)
   │  ├─ hotspots
   │  ├─ meninges educativas
   │  └─ scanner
   └─ overlayRoot
      └─ partículas de inflamação
```

O cérebro não é recriado entre capítulos. O mesmo objeto é reposicionado, rotacionado e escalado conforme a narrativa.

## 3. GLB real

O arquivo principal é:

```text
public/models/human-brain-web.glb
```

Carregamento:

```text
GLTFLoader
→ bounding box
→ normalização de escala
→ centralização
→ preservação de base-color/normal map
→ materiais rastreáveis para tint de inflamação
→ ajuste das meninges educativas
→ encaixe dos hotspots por raycasting
```

O loader usa `import.meta.env.BASE_URL`, portanto o asset funciona em desenvolvimento, GitHub Pages sob subpasta e domínio próprio.

## 4. Fallback procedural

O cérebro procedural é criado antes do carregamento do GLB. Ele permanece visível até o modelo real estar pronto e volta a servir como fallback se o GLB falhar.

Assim, falha de rede/asset não destrói a experiência.

## 5. Hotspots

O asset recebido é uma única mesh. Por isso não existem meshes reais chamadas `frontal`, `temporal`, etc.

O projeto usa direções anatômicas aproximadas e, depois que o GLB é centralizado, lança raios contra a mesh:

```text
direção da região
→ Raycaster
→ ponto de interseção real
→ hotspot
```

O clique do usuário também usa `Raycaster`, mas contra os hotspots, não contra uma segmentação inexistente do modelo.

## 6. GSAP / ScrollTrigger

`scrollStory.ts` controla:

- `storyRoot.position`;
- `storyRoot.rotation`;
- `storyRoot.scale`;
- posição da câmera;
- intensidade visual da inflamação;
- scanner;
- meninges;
- beats textuais;
- transições definição → causas → inflamação.

Nos trechos narrativos, o scroll controla a câmera. Nos trechos de exploração, `OrbitControls` passa temporariamente o controle ao usuário.

## 7. UI

`ui.ts` controla:

- menu;
- progresso;
- capítulo atual;
- reduced motion;
- modo exploração;
- painel de regiões;
- quiz educativo;
- encefalite × meningite;
- planos do scanner.

## 8. Deploy

`vite.config.ts` usa caminhos relativos (`base: './'`).

`.github/workflows/deploy-pages.yml` executa build e publica `dist/` no GitHub Pages.

O GLB em `public/models/` é copiado integralmente para `dist/models/` pelo Vite.

## 9. Acessibilidade

- conteúdo real em HTML;
- skip link;
- controles nativos;
- alternativa por botões aos hotspots;
- `aria-live` em feedback relevante;
- `prefers-reduced-motion`;
- botão manual para reduzir movimento;
- sem flashes rápidos;
- nenhuma informação essencial depende de hover.
