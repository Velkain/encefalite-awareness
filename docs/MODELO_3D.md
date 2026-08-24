# Modelo 3D — implementação real

## Asset utilizado

**Human Brain**  
Criador: **3DRT STUDIOS** (`Hanako.com` no Sketchfab)  
Fonte: https://sketchfab.com/3d-models/human-brain-7a27c17fd6c0488bb31ab093236a47fb  
Licença registrada dentro do GLB original: **CC BY 4.0**  
Licença: https://creativecommons.org/licenses/by/4.0/

## Inspeção do arquivo recebido

O GLB contém:

- tamanho original: `3.851.744 bytes` (~3,7 MB);
- 1 mesh;
- 1 material;
- 2.605 vértices;
- 14.550 índices / 4.850 triângulos;
- 3 texturas PNG embutidas;
- base color: 1024×1024;
- specular/glossiness legado: 512×512;
- normal map: 1024×1024.

Eixos observados no asset:

- `X`: esquerda ↔ direita;
- `Y`: inferior ↔ superior;
- `Z`: posterior ↔ anterior.

Isso permite manter a câmera inicial voltada para `+Z` e calibrar os hotspots com direções anatômicas consistentes.

## Por que o GLB foi convertido

O asset usa:

```text
KHR_materials_pbrSpecularGlossiness
```

Essa extensão foi removida do GLTFLoader atual do Three.js. O projeto gera:

```text
public/models/human-brain-web.glb
```

com material:

```text
pbrMetallicRoughness
```

A conversão preserva a geometria, a textura difusa/base-color e o normal map. O mapa specular/glossiness legado deixa de ser usado pelo material moderno.

Script:

```bash
python tools/convert_legacy_glb.py human_brain.glb public/models/human-brain-web.glb
```

## Hotspots em uma mesh única

O modelo não possui objetos separados como `frontal`, `temporal` ou `cerebellum`. Portanto o projeto não trata essas regiões como meshes reais.

A solução usada é geométrica:

```text
direção anatômica aproximada
→ Raycaster
→ interseção com a mesh real
→ hotspot encaixado na superfície
```

Isso mantém a interação visual correta sem inventar uma segmentação que o arquivo não possui.

## Meninges

Quando o modelo real carrega, a antiga casca procedural é substituída por uma cópia transparente e ligeiramente expandida da própria geometria do cérebro. Essa camada é uma **representação visual educativa**, não uma reconstrução anatômica individual das meninges.

## Scanner

Os planos axial/coronal/sagital continuam sendo uma demonstração visual. O projeto não apresenta o cérebro 3D como se fosse uma ressonância médica real.

## Tamanho para web

Com ~3,7 MB, o GLB já está em uma faixa muito boa para GitHub Pages e para carregamento em celular. Não foi aplicada redução geométrica adicional para evitar perda visual desnecessária.
