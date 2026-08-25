# Backlog — Adega 4 Amigos

Ideias levantadas e ainda não implementadas. Ordem = prioridade sugerida.

---

## 1. Imagens de produto

**Contexto:** 72 produtos no catálogo, 0 com imagem hoje. O `ProductCard`
já suporta os dois modos — renderiza `product.image` se existir, senão cai
no emoji com gradiente (`src/components/features/products/ProductCard.tsx:113`).
A infra está pronta, falta o conteúdo.

**Decisão tomada:** não cobrir os 72. Foto só nas 5 categorias onde o rótulo
é a decisão de compra — **Whisky, Gin, Vinhos, Cervejas, Energéticos (28 produtos)**.
Nas commodities (gelo, seda, essência, carvão) a foto não agrega e o emoji
com gradiente fica mais limpo.

**Por que não cobrir tudo:** cobertura parcial aleatória é pior que zero
imagens — grid com metade foto e metade emoji parece site inacabado. O que
dá aparência profissional é a regra ser previsível por categoria.

**Fontes descartadas:**
- *Google Imagens + print* — direito de imagem de terceiros, qualidade
  degradada (o Google já serve comprimido), zero padrão visual entre fontes,
  e risco de errar SKU (Red Label 1L vs 750ml) gerando pedido errado.
- *IA recriando rótulos reais* — mesmo problema de trademark, só que por
  outra porta. Gerador recusa ou devolve rótulo falso e torto.

**Caminho escolhido:** gerar no estilo da casa com garrafa **sem rótulo
legível**, diferenciando cada produto por cor / luz / ambiente.
Prompt pronto em `docs/PROMPT-IMAGENS-PRODUTOS.md`.

**Alternativas ainda válidas (melhores, mais trabalhosas):**
- Allef fotografa o estoque real — celular, luz natural, fundo neutro.
  ~1h para 28 produtos. Ganho: é o produto que ele tem de fato.
- Material de PDV do distribuidor — Ambev, Coca-Cola, Heineken e
  distribuidores locais fornecem pack oficial com licença de revenda.
  É um WhatsApp para o representante que já atende a adega.

---

## 2. Upload de imagem no admin  *(gargalo real)*

Hoje não existe. Mesmo com as fotos prontas, o Allef não consegue subir
sozinho — dependeria de mim ou do Elias a cada produto novo.

Escopo: campo de upload no form de produto, armazenamento (Vercel Blob ou
similar), preview, e conversão automática para WebP no upload.

**Isso destrava todo o resto da ideia 1.** Deveria vir primeiro.

---

## 3. Pipeline de processamento de imagem

Script que recebe uma pasta de fotos e entrega o catálogo pronto:
recorte para quadrado, fundo padronizado, redimensionamento, export WebP,
e `UPDATE` no banco populando `products.image`.

Já existe precedente: a conversão dos banners de categoria fez
28 MB → 1 MB (-96%) com `sharp` em qualidade 80.

---

## 4. Guia de fotografia para o Allef

Uma página: enquadramento, distância, luz, fundo, o que evitar.
Só faz sentido se a opção "Allef fotografa" for escolhida.

---

## 5. Trocar a senha padrão do admin

`admin@adega4amigos.com` / `admin123` está em texto puro no seed
(`app/prisma/seed.mjs:214`). Antes de entregar em produção, gerar um
bcrypt novo (salt 12) e dar `UPDATE` no `passwordHash`.
