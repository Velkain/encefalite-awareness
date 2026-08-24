# Publicar no GitHub Pages

O projeto já está configurado para publicação automática.

## 1. Criar o repositório

Exemplo:

```text
encefalite-experience
```

## 2. Enviar o projeto

```bash
git init
git add .
git commit -m "Versão inicial da experiência sobre encefalite"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/encefalite-experience.git
git push -u origin main
```

## 3. Ativar Pages

No repositório:

```text
Settings
→ Pages
→ Build and deployment
→ Source: GitHub Actions
```

O arquivo `.github/workflows/deploy-pages.yml` cuida do restante.

## 4. Endereço

Sem domínio próprio:

```text
https://SEU-USUARIO.github.io/encefalite-experience/
```

O projeto usa `base: './'`, então não é necessário alterar o código para o nome do repositório.

## 5. Domínio próprio (opcional)

Depois que o Pages estiver funcionando, configure o domínio em:

```text
Settings → Pages → Custom domain
```

Como o build usa caminhos relativos, o mesmo artefato também funciona na raiz de um domínio próprio.

## 6. Atualizações

Depois da configuração inicial:

```bash
git add .
git commit -m "Atualiza experiência"
git push
```

O GitHub Actions recompila e publica automaticamente.

## Modelo 3D

O arquivo abaixo está versionado junto do projeto:

```text
public/models/human-brain-web.glb
```

Ele tem cerca de 3,7 MB, portanto não exige Git LFS.

No build ele vira:

```text
dist/models/human-brain-web.glb
```
