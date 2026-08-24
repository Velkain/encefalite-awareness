# Changelog

## 7.0.0 — ritmo da primeira fala e comparação dos tipos

- A primeira fala das cenas `scrolly` passa a ser observada antes de a timeline principal atingir `top top`, evitando o atraso visual ao entrar em “O cérebro em equilíbrio”.
- A primeira fala começa a revelar um pouco antes (88% → 68% da viewport), enquanto as falas seguintes mantêm o timing mais contido.
- O título “Os sinais podem começar de forma inespecífica e evoluir.” foi reduzido discretamente.
- A seção de sinais ganhou uma comparação explícita entre encefalite infecciosa e autoimune: origem, forma possível de início, direção geral do tratamento e sobreposição de sintomas.
- O texto reforça que sintomas isolados não determinam o tipo e que a investigação clínica/laboratorial é necessária.

## 5.0.0

- reposiciona automaticamente a câmera ao sair da exploração 3D;
- corrige o timing dos textos das cenas scrollytelling usando a posição real de cada bloco na viewport, em vez de dividir o progresso do capítulo em quatro partes fixas;
- remove o efeito de texto “fantasma” antes da hora nas pontes de definição e convergência de causas;
- harmoniza a hierarquia tipográfica do bloco “caminhos diferentes / um mesmo ponto crítico / inflamação cerebral”;
- substitui a decisão rápida por um quiz completo de 5 questões;
- adiciona banco com 19 perguntas verificadas e respostas vinculadas por identificador, evitando desencontro após embaralhar alternativas;
- sorteia um conjunto diferente de 5 perguntas e evita repetir o conjunto anterior sempre que possível;
- adiciona placar, feedback, explicação, fonte e novo conjunto ao final do quiz;
- mantém a seção PARTICIPANTES inalterada;
- adiciona no footer a linha discreta “desenvolvido por Victor Daniel”.

## 4.0.0

- integra o modelo `Human Brain` fornecido para o projeto;
- converte o material legado `KHR_materials_pbrSpecularGlossiness` para PBR moderno;
- preserva geometria, base-color e normal map;
- corrige centralização do GLB após normalização de escala;
- calibra orientação anatômica e hotspots;
- encaixa hotspots automaticamente na superfície por raycasting;
- usa a geometria real como casca visual de meninges;
- preserva cérebro procedural como fallback;
- adiciona progresso real de carregamento do GLB;
- adiciona transições suaves de câmera ao selecionar regiões;
- usa `import.meta.env.BASE_URL` no loader;
- configura Vite com `base: './'` para GitHub Pages/subpastas/domínio próprio;
- adiciona workflow de deploy automático no GitHub Pages;
- adiciona manifest, checksum e atribuição do modelo;
- mantém a seção final como **PARTICIPANTES**: Victor Daniel, Matheus Eduardo e Tiago Santos.

## 6.0.0 — timing e continuidade de scroll
- Refeito o cálculo de opacidade dos textos das cenas longas: entrada começa mais tarde, chega a 100% antes do centro e desaparece por completo depois de passar.
- Adicionada suavização curta (140–340 ms) para textos e pose do cérebro, evitando saltos de roda/trackpad sem atrasar a narrativa.
- A ponte `INFECÇÃO → INFLAMAÇÃO CEREBRAL ← AUTOIMUNIDADE` agora usa seu próprio ScrollTrigger baseado na posição real do elemento na viewport.
- `cause-convergence` ganhou reveal independente, mais contraste e linhas/core mais legíveis.
- Criada zona de handoff no início de `#inflamacao`: o cérebro mantém a pose final de `#causas` antes de iniciar o grande zoom, removendo o corte brusco.
- Crédito do footer alterado para `Desenvolvido por: Victor Daniel`.
