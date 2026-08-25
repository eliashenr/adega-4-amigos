# Prompt — Imagens de Produto (28 itens)

Como usar: cole o **Bloco A** uma vez para fixar o estilo, depois peça
um produto por vez colando a linha correspondente do **Bloco B**.
Gerar um de cada vez dá muito mais controle que pedir os 28 de uma vez.

Formato de saída: **quadrado 1:1, 1000×1000px** (o card do cardápio é
quadrado — o banner 2.5:1 é só para as capas de categoria).

---

## Bloco A — Estilo da casa (constante)

```
Você vai gerar imagens de produto para o cardápio digital da Adega 4 Amigos,
uma adega de bairro em Sorocaba/SP. As imagens precisam ser irmãs visuais dos
banners de categoria que já existem no site.

ESTILO OBRIGATÓRIO — igual em todas as 28 imagens:
- Fotografia cinematográfica realista. Não é ilustração, não é 3D render,
  não é vetor, não é flat design.
- Ambiente: bar / adega à noite. Fundo sempre desfocado com profundidade de
  campo rasa (bokeh forte, prateleiras e luzes fora de foco ao fundo).
- Paleta base da casa: âmbar quente e dourado (#D4952B) contra azul-noite
  profundo e preto. Cada produto desloca essa base para a sua própria cor
  dominante, mas nunca abandona o âmbar/azul por completo.
- Luz lateral suave e direcional, com brilho especular nas bordas do vidro
  e da lata. Reflexo no tampo escuro e molhado da bancada.
- Composição: o produto ocupa o terço central, ligeiramente descentralizado,
  com respiro em volta. Nada encostando nas bordas.
- Clima: premium, aconchegante, noturno. Convida a beber, não a analisar.

REGRA CRÍTICA — SEM MARCA:
- A garrafa ou lata NÃO pode ter rótulo legível, logotipo, tipografia,
  brasão ou selo de nenhuma marca real.
- O rótulo deve aparecer como: superfície lisa, ou textura de papel sem
  texto, ou totalmente encoberto por sombra, condensação ou desfoque.
- Nada de texto na imagem. Nenhuma palavra, número ou letra em lugar nenhum.
- A identidade do produto vem do NOME escrito no card do site, não da imagem.
  A imagem entrega o clima e a cor — só isso.
- Formato e cor do vidro/lata devem ser genéricos do tipo de bebida
  (long neck, lata, garrafa de gin, garrafa de vinho), nunca a silhueta
  exclusiva registrada de uma marca específica.

SAÍDA: quadrado 1:1, 1000×1000px, sem borda, sem moldura, sem watermark.
```

---

## Bloco B — Direção por produto

Cada linha começa com o `slug` (nome do arquivo final: `<slug>.webp`).

### Cervejas (7)

| slug | direção |
|---|---|
| `brahma-duplo-malte-350ml` | Lata de alumínio dourada, condensação densa escorrendo. Balcão de bar brasileiro, luz quente e amarela ao fundo. Clima de fim de tarde. |
| `budweiser-330ml` | Long neck de vidro âmbar-escuro, gelo picado em volta. Luz vermelha profunda vindo de trás, contraluz marcado. |
| `corona-extra-330ml` | Garrafa de vidro transparente com cerveja clara dourada, rodela de limão no gargalo. Luz mais quente e solar que as outras, fundo com bokeh âmbar. Única da série com clima de calor. |
| `heineken-330ml-long-neck` | Long neck de vidro verde-esmeralda, muito gelo, gotas de condensação. Luz fria esverdeada contrastando com o âmbar do fundo. |
| `skol-lata-350ml` | Lata prateada e amarela, brilho metálico forte, condensação. Fundo azul-noite com pontos de luz dourada. |
| `spaten-puro-malte-350ml` | Lata âmbar e dourada sobre madeira escura de bar tradicional. Luz de lâmpada incandescente, clima de cervejaria antiga. |
| `stella-artois-275ml` | Cálice de vidro com pé, cerveja dourada clara e colarinho branco cremoso. A mais elegante da série — luz suave, fundo mais escuro e limpo. |

### Energéticos (5)

| slug | direção |
|---|---|
| `monster-energy-473ml` | Lata alta de 473ml, superfície preta fosca. Luz neon verde-limão vindo da lateral, fundo escuro. Clima noturno e elétrico. |
| `monster-mango-loco-473ml` | Mesma lata alta, mas banhada em neon laranja e amarelo tropical. Respingo de suco congelado no ar. |
| `red-bull-energy-250ml` | Lata pequena e esbelta de 250ml, superfície metálica prateada. Luz azul-elétrica fria com realce dourado. Fundo bem escuro. |
| `red-bull-tropical-250ml` | Mesma lata esbelta, luz amarela e coral tropical. Mais quente e vibrante que a anterior. |
| `tnt-energy-473ml` | Lata alta preta com luz vermelha intensa e dramática. Fundo com faíscas de bokeh vermelho. A mais agressiva da série. |

### Gin (5)

| slug | direção |
|---|---|
| `beefeater-london-dry-750ml` | Garrafa de vidro transparente com gin cristalino. Luz vermelha profunda de fundo, clima de pub londrino à noite. |
| `bombay-sapphire-750ml` | Garrafa de vidro azul-safira translúcido, luz atravessando o vidro e projetando azul na bancada. A mais luminosa da série. |
| `gordons-london-dry-750ml` | Garrafa de vidro verde-escuro, luz âmbar quente atrás criando contorno. Clima clássico e sóbrio. |
| `hendricks-700ml` | Garrafa escura estilo apotecário, opaca, forma arredondada e curta. Fatias de pepino e pétalas de rosa ao lado. Luz difusa e fria, clima botânico e misterioso. |
| `tanqueray-london-dry-750ml` | Garrafa curta e larga de vidro verde-esmeralda profundo, ombros marcados. Luz lateral dourada realçando o verde. |

### Vinhos (5)

| slug | direção |
|---|---|
| `almaden-branco-suave-750ml` | Garrafa de vinho branco em vidro claro, taça de vinho branco ao lado, condensação no vidro. Luz dourada suave. Único da série com clima leve e claro. |
| `casillero-cabernet-750ml` | Garrafa de vinho tinto em vidro verde-escuro dentro de adega de pedra. Luz dramática vindo de cima, sombras longas. O mais teatral da série. |
| `periquita-tinto-750ml` | Garrafa de tinto sobre mesa de madeira rústica com pão e queijo desfocados ao fundo. Luz quente de vela. Clima português e caseiro. |
| `santa-helena-merlot-750ml` | Garrafa de tinto com taça servida ao lado, cor rubi visível na taça. Luz âmbar aconchegante, fundo de sala escura. |
| `trapiche-malbec-750ml` | Garrafa de tinto com luz roxa-avermelhada profunda atravessando a taça. Fundo com barris de carvalho desfocados. Clima argentino, encorpado. |

### Whisky (6)

| slug | direção |
|---|---|
| `chivas-regal-12-anos-750ml` | Garrafa de vidro âmbar com copo de cristal lapidado ao lado, pedra de gelo grande. Luz dourada de luxo, muito brilho especular. O mais sofisticado da série. |
| `jack-daniels-old-no7-750ml` | Garrafa de vidro escuro sobre madeira queimada. Clima de destilaria do sul dos EUA, tom carvão e âmbar tostado. Luz baixa e fumacenta. |
| `jim-beam-bourbon-750ml` | Garrafa âmbar-mel sobre barril de carvalho. Luz quente cor de mel, clima rústico e acolhedor. |
| `johnnie-walker-black-label-750ml` | Garrafa de vidro escuro quase preto, luz dourada rasante criando contorno nítido. Fundo preto profundo. Alto contraste, dramático e elegante. |
| `johnnie-walker-red-label-750ml` | Garrafa âmbar com luz vermelha-alaranjada vibrante de fundo. Mais energético e vivo que o Black. Copo com gelo ao lado. |
| `white-horse-750ml` | Garrafa de vidro claro com whisky âmbar pálido. Névoa fria e leve no ambiente, luz azulada misturada ao dourado. O mais frio da série. |

---

## Pós-processamento

Depois de gerar, rodar o pipeline (ideia 3 do backlog):

1. Conferir 1:1 e 1000×1000.
2. Converter para WebP qualidade 80 com `sharp` — mesmo padrão dos banners.
3. Salvar como `public/produtos/<slug>.webp`.
4. `UPDATE products SET image = '/produtos/<slug>.webp' WHERE slug = '<slug>';`

## Checagem antes de subir

- [ ] Nenhum texto, letra ou número em nenhuma imagem
- [ ] Nenhum logo ou rótulo legível de marca real
- [ ] As 28 parecem da mesma série quando vistas lado a lado
- [ ] Dentro de cada categoria dá para distinguir um produto do outro
- [ ] Nenhuma silhueta exclusiva de marca registrada
