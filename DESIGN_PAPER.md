# CineVerse · Design Paper da nova Home

> Escopo: redesign da rota `/` (Home). Navbar e Footer novos. Nenhuma chamada à API do TMDB foi removida ou teve a URL alterada; as tipagens existentes em `app/types` continuam intactas.

---

## 0. Ponto de partida (diagnóstico do código atual)

| Área | Hoje | Problema de produto |
| --- | --- | --- |
| `Header` | Sticky, fundo opaco 85%, menus Radix | Compete com o Hero; não existe estado "sobre a imagem" |
| `Hero` | Pôster **vertical** esticado e borrado (`blur-[2px]`, `opacity-45`) dentro de um card arredondado; pôster repetido à direita | A imagem mais forte do produto vira textura. O backdrop 16:9 do TMDB nem é usado |
| Trilhos | Só dois: filmes e séries em tendência (`trending/*/day`) | Uma Home de streaming precisa de variedade: ranking, aclamados, lançamentos, gêneros |
| `Card` | Nota verde em badge sobre o pôster, título abaixo | Verde não conversa com a marca; não há estado de hover informativo |
| Paleta | Preto neutro + vermelho `#E50914` em tudo (CTA, links, progresso, hover) | O vermelho perde valor por excesso de uso |

O que já está bom e foi mantido: proxy de imagens (`/api/image` + `image-loader.ts`), `prefers-reduced-motion`, rótulos acessíveis, `extractYear`, AbortController nas buscas.

---

## 1. Direção criativa

**Conceito: "Sala escura".** A Home se comporta como uma sala de cinema antes da sessão: o ambiente é escuro com um leve tom azulado (não preto puro), a imagem do filme é a única fonte de luz forte, e a cor de destaque é o **âmbar das lâmpadas de letreiro (marquee)**, usada só onde o olho precisa pousar: nota, progresso do destaque e ranking.

Regras da direção:

1. **A imagem manda.** Backdrops full-bleed sem blur. Gradientes existem para legibilidade, não decoração.
2. **Ousadia num lugar só:** o Hero. O resto da página é disciplinado e silencioso.
3. **Hierarquia de cor por função:** vermelho = marca (logo, item ativo, foco); âmbar = avaliação e progresso; branco = ação primária.
4. **CTA primário branco sólido** (estilo Apple TV+): contraste máximo sem disputar com o pôster.

### 1.1 Paleta

| Token | Hex | Uso | Contraste sobre `ink-950` |
| --- | --- | --- | --- |
| `ink-950` | `#090B10` | Canvas da página | — |
| `ink-900` | `#0F1218` | Superfície 1 (footer, faixas) | — |
| `ink-800` | `#161A22` | Superfície 2 (cards, placeholders) | — |
| `ink-700` | `#212632` | Superfície 3 (hover, pills) | — |
| `line` | `rgb(255 255 255 / 0.08)` | Bordas hairline | — |
| `glass` | `rgb(15 18 24 / 0.72)` + `backdrop-blur(20px)` | Navbar ao rolar, controles sobre imagem | — |
| `fg` | `#F3F4F6` | Texto primário, CTA primário | 17,9 : 1 ✅ |
| `fg-muted` | `#A9B0BE` | Texto secundário, sinopse em cards | 9,0 : 1 ✅ |
| `fg-subtle` | `#7E8696` | Metadados terciários | 5,4 : 1 ✅ AA |
| `brand` | `#E50914` | Logo, indicador ativo, anel de foco | 4,1 : 1 (só uso não textual) |
| `marquee` | `#F2B84B` | Estrela/nota, barra de progresso do Hero, numerais do Top 10 | 11,0 : 1 ✅ |

Glassmorphism é sutil e funcional: aparece apenas na Navbar após rolagem e nos botões de carrossel sobre a imagem.

### 1.2 Tipografia

- **Display:** *Bricolage Grotesque* (variável, `next/font/google`, `display: swap`). Grotesca com contraste ótico e terminais irregulares: lê como cartaz de cinema independente, não como template SaaS. Usada em títulos do Hero, títulos de seção e numerais do Top 10.
- **Texto:** pilha de sistema existente (Inter / system-ui), mantida para não alterar o resto do app.
- **Números:** `tabular-nums` em notas, anos e durações para alinhamento.

| Papel | Família | Tamanho | Peso | Entrelinha | Tracking |
| --- | --- | --- | --- | --- | --- |
| Display (título do Hero) | Bricolage | `clamp(2.5rem, 6vw, 5rem)` | 700 | 0.95 | -0.03em |
| H2 (seção) | Bricolage | 1.375rem → 1.75rem | 600 | 1.15 | -0.015em |
| Numeral Top 10 | Bricolage | 7rem → 9rem | 800 | 0.8 | -0.06em |
| Título de card | Sistema | 0.9375rem | 600 | 1.3 | 0 |
| Corpo / sinopse | Sistema | 1rem → 1.0625rem | 400 | 1.6 | 0 |
| Metadados (ano, nota, duração) | Sistema | 0.8125rem | 500 | 1.4 | 0, `tabular-nums` |

Sem rótulos em caixa-alta espaçada. O "badge de tendência" do Hero é escrito em sentence case: "Em alta hoje no CineVerse".

### 1.3 Espaçamento, bordas e elevação

**Espaçamento:** grade de 4px. Escala usada: 4, 8, 12, 16, 24, 32, 48, 64, 96.

| Token | Valor | Uso |
| --- | --- | --- |
| `gutter` | 16 / 24 / 40 / 64px (`page-container`) | Margem lateral por breakpoint |
| `rail-gap` | 12px mobile, 16px desktop | Espaço entre cards |
| `section-gap` | 40 / 56 / 72px | Entre trilhos |
| `heading-gap` | 16px | Título de seção → trilho |

**Raio por hierarquia** (não um raio único para tudo):

| Elemento | Raio |
| --- | --- |
| Hero | 0 (full-bleed) |
| Movie card | 10px |
| Painéis (erro, vazio) | 16px |
| Botões, pills, badges | 999px (pílula) |

**Elevação:**

| Nível | Sombra | Uso |
| --- | --- | --- |
| e0 | nenhuma | Conteúdo em repouso |
| e1 | `0 1px 0 rgb(255 255 255/.04) inset, 0 12px 32px -16px rgb(0 0 0/.7)` | Card em repouso |
| e2 | `0 28px 56px -24px rgb(0 0 0/.9)` + anel `line` 1px clareado | Card em hover/foco |
| glass | `backdrop-blur(20px)` + `glass` + borda `line` | Navbar rolada |

**Movimento:** curva `cubic-bezier(0.2, 0.8, 0.2, 1)`, 200ms para hover, 500ms para troca de imagem do Hero. Um único movimento automático na página: a rotação do Hero (8s), desligada com `prefers-reduced-motion` e pausada no hover/foco.

---

## 2. Arquitetura da informação

```
┌──────────────────────────────────────────────────────────────────┐
│ NAVBAR  (transparente sobre o Hero → glass ao rolar > 24px)       │
│ [■ CineVerse]  Início  Filmes▾  Séries▾        [🔍 Buscar…]   [≡] │
├──────────────────────────────────────────────────────────────────┤
│ HERO full-bleed (backdrop 16:9)                     ░░░░░░░░░░░░ │
│ gradiente → da esquerda + fade inferior            ░ imagem  ░░ │
│                                                     ░░░░░░░░░░░░ │
│  ● Em alta hoje no CineVerse                                     │
│  TÍTULO EM DISPLAY                                               │
│  ★ 7.8   2024   Ação  Ficção científica                           │
│  Sinopse em até 3 linhas…                                        │
│  [ ▶ Assistir trailer ]  [ Ver detalhes ]                        │
│                                   [thumb][thumb][thumb][thumb][t] │
│                                   └─ barra âmbar de progresso ─┘  │
├──────────────────────────────────────────────────────────────────┤
│ Top 10 da semana                                     ‹ ›  Ver todos│
│  1▐pôster▌ 2▐pôster▌ 3▐pôster▌ 4▐pôster▌ …                        │
├──────────────────────────────────────────────────────────────────┤
│ Navegar por gênero                                               │
│ (Ação)(Aventura)(Animação)(Comédia)(Drama)… ← pills roláveis      │
│ ▐card▌▐card▌▐card▌▐card▌▐card▌▐card▌                              │
├──────────────────────────────────────────────────────────────────┤
│ Aclamados pela crítica                               ‹ ›  Ver todos│
├──────────────────────────────────────────────────────────────────┤
│ Nos cinemas agora                                    ‹ ›  Ver todos│
├──────────────────────────────────────────────────────────────────┤
│ Séries em alta                                       ‹ ›  Ver todas│
├──────────────────────────────────────────────────────────────────┤
│ FOOTER  logo + frase · Explorar · Séries · Projeto · TMDB         │
└──────────────────────────────────────────────────────────────────┘
```

Alinhamento: tudo alinhado à esquerda no mesmo eixo do `page-container`, inclusive o texto do Hero. O trilho sangra pela direita (o último card aparece cortado) para sinalizar que há mais conteúdo.

### 2.1 Navbar

- `position: fixed`, transparente com degradê superior sutil enquanto está sobre o Hero; após 24px de rolagem vira **glass** (`ink-900/72` + blur 20px + borda inferior `line`). Detecção com listener `scroll` passivo.
- Navegação: Início, Filmes ▾, Séries ▾ (mesmos links do `Header` atual). Estado ativo: texto `fg` + traço de 2px em `brand` abaixo do item; `aria-current="page"`.
- **Busca rápida:** campo pílula no desktop; atalho `/` foca a busca (anunciado no `aria-keyshortcuts`). No mobile, ícone com `aria-label="Buscar filmes, séries e pessoas"`. Submete para `/search?q=` como hoje.
- Mobile: menu em `Sheet` (reaproveitado do `Header`).

### 2.2 Hero cinematográfico

- **Fonte de dados:** `trending/movie/day` + `genre/movie/list` + `movie/{id}/videos` (exatamente as chamadas do `Hero` atual). Usa os 5 primeiros itens com imagem.
- **Imagem:** `backdrop_path` em `w1280` (fallback para `poster_path` via adaptador quando o backdrop não existir), `priority`, `sizes="100vw"`. Sem blur.
- **Gradientes de legibilidade:** (1) linear 90° de `ink-950` 0% → transparente 65% no desktop; (2) linear do rodapé de `ink-950` 100% → transparente 50% (funde com a página); (3) no mobile o gradiente é só vertical, e o texto fica sobre a metade inferior.
- **Conteúdo:** badge de tendência, título em display (máx. ~14ch por linha), linha de metadados (★ nota em âmbar, ano, até 3 gêneros), sinopse `line-clamp-3`, CTAs.
- **CTAs:** primário "Assistir trailer" (branco sólido, abre `Dialog` com YouTube, só aparece se houver trailer); secundário "Ver detalhes" (glass). Sem trailer, "Ver detalhes" vira o primário.
- **Seletor de destaques:** miniaturas 16:9 dos próximos títulos, com barra âmbar mostrando o tempo até a próxima troca. `role="tablist"`, setas do teclado navegam. Autoplay pausa no hover/foco e com reduced motion.
- **Altura:** `min(88svh, 820px)` no desktop, `78svh` no mobile (mínimo 560px).

### 2.3 Trilhos de conteúdo

| Ordem | Trilho | Endpoint (mesmo formato de URL do projeto) | Ver todos |
| --- | --- | --- | --- |
| 1 | Top 10 da semana | `trending/movie/week` | `/movies-trending` |
| 2 | Navegar por gênero | `genre/movie/list` + `discover/movie?with_genres=` | — |
| 3 | Aclamados pela crítica | `movie/top_rated` | `/movies-top-rated` |
| 4 | Nos cinemas agora | `movie/now_playing` | `/movies-now-playing` |
| 5 | Séries em alta | `trending/tv/day` | `/series-trending` |

Racional da ordem: o ranking é a prova social mais forte logo após o Hero; gênero vem em seguida porque é a intenção mais comum de quem não achou nada no topo; depois curadoria (aclamados) e frescor (lançamentos); séries fecham a página como segunda vertical.

**Controles:** botões ‹ › em pílula glass, no cabeçalho da seção (≥ `sm`), com `aria-label="Rolar {seção} para a esquerda/direita"` e `disabled` nas extremidades. O trilho é rolável por toque, trackpad e teclado (`tabIndex=0`, `role="region"`, `aria-label`). `scroll-snap` por card; avanço de ~85% da largura visível (lógica do `useCarousel` existente).

**Top 10:** numerais grandes em Bricolage com contorno (`-webkit-text-stroke`) atrás do pôster, à esquerda. Os numerais são informação (ranking real), por isso são legítimos aqui e não aparecem em nenhum outro lugar.

**Gêneros (`GenrePills`):** pílulas roláveis horizontalmente, num grupo de botões alternáveis (`role="group"` + `aria-pressed`); a pílula ativa é `fg` sobre `ink-700` sólido com texto `ink-950`. A troca refaz só a busca `discover/movie` daquele gênero (cache via React Query, então voltar a um gênero é instantâneo).

### 2.4 Footer

Uma faixa `ink-900` com borda superior `line`: logo + frase de uma linha; colunas "Explorar" e "Séries" (links reais existentes); link do GitHub; atribuição obrigatória do TMDB. Sem ícones decorativos, tipografia pequena, alto respiro.

---

## 3. Micro-interações, estados e responsividade

### 3.1 Movie card

| Estado | Comportamento |
| --- | --- |
| Repouso | Pôster 2:3, raio 10px, e1. Abaixo: título (1 linha, truncado) e linha de metadados: ★ nota em âmbar · ano |
| Hover (pointer fino) | Imagem `scale(1.05)` em 500ms; elevação e2; overlay inferior revela "Ver detalhes" + tipo (Filme/Série). Nada é escondido que não esteja também abaixo do card |
| Foco de teclado | Mesmo visual do hover + anel `brand` 2px com offset 3px |
| Ativo (toque) | `scale(0.98)` por 120ms |
| Sem pôster | Placeholder `ink-800` com o título em display, centralizado, em vez de ícone genérico |

A nota e o ano ficam **sempre visíveis abaixo do card**, porque em touch não existe hover.

### 3.2 Skeletons (`MovieSkeleton`)

- Variantes `poster`, `ranked` e `hero`, com as mesmas dimensões finais para evitar CLS.
- Shimmer diagonal em `ink-800 → ink-700`, 1,6s; vira bloco estático com reduced motion.
- `aria-busy="true"` no trilho e texto `sr-only` "Carregando {seção}".

### 3.3 Estados de erro e vazio

- Erro: painel `ink-900` raio 16px, frase direta ("Não foi possível carregar Aclamados pela crítica.") e botão "Tentar novamente" (usa `refetch`).
- Vazio (gênero sem resultados): "Nenhum filme encontrado para Faroeste." + sugestão de outro gênero.

### 3.4 Responsividade (mobile-first)

| Breakpoint | Card (largura) | Hero |
| --- | --- | --- |
| < 430px | 42vw (≈2,3 cards visíveis) | 78svh, texto na base, miniaturas escondidas, indicadores em pontos |
| ≥ 640px | 28vw | 80svh |
| ≥ 1024px | ~18% (5,5 cards) | 88svh, gradiente lateral, miniaturas à direita |
| ≥ 1536px | ~15% (6,5 cards) | máx. 820px de altura |

- Trilhos com `overscroll-behavior-x: contain` e `scroll-snap-type: x mandatory` para scroll de toque suave sem "arrastar" a página.
- Áreas de toque ≥ 44px em todos os controles.
- `scroll-padding` igual ao gutter para que o snap respeite a margem.

---

## 4. Arquitetura de componentes

```
app/
├── page.tsx                         → composição da Home
├── _components/footer.tsx           → redesenhado (compartilhado)
└── _components/home/
    ├── navbar.tsx          Navbar        (client) scroll → glass, busca, menus
    ├── hero-banner.tsx     HeroBanner    (client) destaque rotativo + trailer
    ├── movie-row.tsx       MovieRow      (client) seção + trilho + controles
    ├── movie-card.tsx      MovieCard     card padrão e variante ranked
    ├── genre-pills.tsx     GenrePills    seletor de gênero (tablist)
    ├── genre-row.tsx       GenreRow      GenrePills + MovieRow do gênero
    ├── movie-skeleton.tsx  MovieSkeleton poster | ranked | hero
    ├── use-tmdb.ts         hook React Query com a mesma URL base do projeto
    └── media-adapter.ts    TmdbListItem → MediaCardData (fallbacks)
```

**Dados:** o projeto já tem `@tanstack/react-query` e o `ReactQueryProvider` no layout, mas buscava com `useEffect`. O hook `useTmdb` monta a URL exatamente como hoje (`https://api.themoviedb.org/3/${endpoint}?api_key=${apiKey}&language=pt-BR`) e ganha cache, deduplicação e `refetch` de graça. `genre/movie/list` é buscado uma vez e compartilhado pelo Hero e pelos gêneros.

**Adaptador:** `toMediaCardData(item, contentType)` normaliza `title|name`, `release_date|first_air_date`, nota inválida → `null`, ausência de `backdrop_path` → `poster_path`. Os componentes visuais nunca leem o formato cru do TMDB.

**Preservação:** `Header`, `Hero`, `Card`, `MediaCarouselSection` e as tipagens de `app/types` continuam no projeto e seguem usados pelas outras páginas.

---

## 5. Acessibilidade (checklist)

- Contraste AA verificado para todos os pares de texto (tabela 1.1); texto sobre imagem sempre sobre gradiente ≥ 85% de opacidade.
- `alt` descritivo em pôsteres ("Pôster de Duna: Parte Dois"); imagens decorativas do Hero com `alt=""` porque o título já está no texto.
- `aria-label` em botões de carrossel, busca, menu, miniaturas do Hero e trailer.
- Foco visível em tudo, ordem de tabulação natural, `Esc` fecha diálogo (Radix).
- `prefers-reduced-motion`: sem autoplay, sem zoom, sem shimmer.
- `next/image` em todas as imagens, passando pelo loader/proxy existente.

## 6. Próximos passos sugeridos

Levar a `Navbar` e o `MovieCard` para as páginas internas, substituindo `Header` e `Card`, para que o app inteiro fale a mesma linguagem visual.
