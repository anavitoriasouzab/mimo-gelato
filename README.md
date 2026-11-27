# Mimo Gelato · landing page

Projeto conceitual de portfólio: a landing page de uma gelateria artesanal fictícia em Manaus. HTML, CSS e JavaScript puros, sem build. GSAP 3.12.5, ScrollTrigger e Lenis 1.1.20 já estão em `js/vendor`, então a página funciona sem internet (só o mapa precisa de conexão).

## Como abrir
1. Abra esta pasta no VS Code (Arquivo › Abrir pasta).
2. Instale a extensão **Live Server** (Ritwick Dey), se ainda não tiver.
3. Clique com o botão direito em `index.html` › **Open with Live Server**.

> Use sempre o Live Server (ou outro servidor local). Aberto direto pelo explorador (`file://`), o navegador bloqueia as fontes e tudo aparece em Georgia e na fonte do sistema.

## Estrutura
```
index.html          todas as seções e textos
css/style.css       tokens (cores, fontes, espaços da biblioteca Mimo no Figma), seções e responsivo
js/main.js          movimento: topo por rolagem, mãos, setas, selos, entradas
js/copinho.js       o montador do "Monte seu copinho"
js/vendor/          gsap.min.js, ScrollTrigger.min.js, lenis.min.js
assets/img/         fotos (copos, frutas e mãos já sem fundo, em .webp; fotos do Instagram em .jpg)
assets/svg/         logo (creme e noite), copinho em 6 cores e padronagem
assets/fonts/       Fraunces 600 e DM Sans 400/500/600
```

O CSS muda de layout em dois pontos: `1024px` (tablet) e `760px` (celular).

## Seções da página

| # | Âncora | O que tem |
|---|---|---|
| 01 | `#topo` | Carrossel de 4 sabores controlado pela rolagem |
| 02 | `#sabores` | Sabores da semana: mãos entrando pela borda da tela, setas desenhadas |
| 03 | `#nosso-jeito` | Texto da marca, copo de frente e selo girando |
| 04 | `#monte` | Montador: tamanho, sabores e coberturas, com o copinho se montando ao lado |
| 05 | (sem âncora) | Avaliações e grade do Instagram |
| 06 | `#onde` | Endereço, horário, botões e mapa |
| 07 | rodapé | Links, horários e selos que giram no hover |

## Como mexer

### Cores e fontes
Tudo começa no `:root` de `css/style.css`. As cores têm nome de sabor (`--uva`, `--turquesa`, `--manteiga`, `--framboesa`, `--pistache`) e cada uma tem uma versão `-clara` para fundos. Texto usa `--noite`; fundo da página usa `--creme`.

### Trocar ou adicionar um sabor no topo
Cada sabor do topo aparece em quatro elementos ligados pelo mesmo `data-i` (0, 1, 2…). Para trocar o sabor 2, por exemplo, edite todos os que têm `data-i="2"`:

1. `.hero__word`: a palavra gigante atrás do copo.
2. `.hero__fruits`: as 4 frutas flutuando (as posições vêm das classes `f1` a `f4` no CSS).
3. `.hero__cup`: a foto do copo e o `alt`.
4. `.hero__info`: título, descrição, preço e o `data-quero` do botão "Quero esse". O preço do topo é sempre o do copinho pequeno (R$ 14), porque o montador cobra pelo tamanho, não pelo sabor.
5. No `js/main.js`, ajuste a linha correspondente em `cores` (o degradê de fundo: cor de cima, cor de baixo).

Para **adicionar** um quinto sabor, crie os quatro elementos com `data-i="4"` e uma quinta linha em `cores`. O script conta os copos sozinho e ajusta a rolagem e o encaixe. Se o sabor for novo, inclua ele também no montador (veja abaixo).

Detalhes que quebram fácil:
- Se mudar a cor do primeiro sabor, mude também `--c1` e `--c2` em `.hero` no CSS, que é o fundo antes do script rodar.
- Só o primeiro `.hero__info` usa `<h1>`; os outros usam `<h2>`.
- Só o primeiro copo não tem `loading="lazy"` e é pré-carregado no `<head>`. Se trocar a foto dele, troque também o `<link rel="preload">`.

### Como o topo funciona
O topo fica preso enquanto você rola cerca de 2,5 telas (0,85 tela por troca de sabor, ajustável no `end` do bloco `01 · TOPO`). O `snapTo` faz cada gesto de rolagem parar no próximo sabor. Na troca, a palavra sobe letra por letra, o copo gira 90° no eixo Y, as frutas encolhem e as do novo sabor nascem. A saída de um sabor e a entrada do próximo se sobrepõem, para nunca ficar um vazio no meio da troca.

O `scrub` segue a rolagem sem atraso próprio (`true`) porque o Lenis já suaviza a rolagem. Somar os dois era o que deixava o topo arrastado. Com mouse, as frutas também seguem o cursor de leve.

### Monte seu copinho
A lógica fica em `js/copinho.js`; as opções ficam no HTML da seção `#monte`.

- **Tamanhos**: cada `input[name="tamanho"]` diz quantas bolas (`data-bolas`), quantas coberturas (`data-cob`, `0` = à vontade), o preço (`data-preco`), a cor do copo (`data-cor`) e o tamanho do desenho (`data-escala`).
- **Sabores**: cada `input[name="sabor"]` tem `data-nome` (como aparece no pedido) e `data-cor` (a cor da bola). Morango, pistache e menta ganham pedacinhos dentro da bola; açaí e cupuaçu têm acabamento próprio. Isso fica em `pedacinhos()`.
- **Coberturas**: calda, farofa, granola, frutas e biscoito têm desenho próprio em `desenhaCob()`. Uma cobertura nova precisa de um desenho ali.
- **Pedido**: o botão monta a mensagem e abre `wa.me`. Coloque o número da loja em `NUMERO_WHATSAPP`, no começo do arquivo.
- **"Quero esse" no topo**: marca o sabor no montador antes de rolar até ele. O valor de `data-quero` tem que ser igual ao `value` do sabor.

Se a pessoa trocar para um tamanho menor, o montador tira os últimos sabores e coberturas escolhidos e avisa quais saíram.

### Selos redondos
Qualquer `<div data-selo>` vira um selo com "MIMO GELATO ✦ GELATO ARTESANAL" em volta. Configure com atributos:

```html
<div class="selo selo--spin" data-selo
     data-bg="#7D5BD4" data-fg="#FFF3E4"
     data-icon="assets/svg/copinho-manteiga.svg"></div>
```

`selo--spin` gira sem parar; `selo--hover` gira só quando o mouse passa.

### Entradas na rolagem
Coloque `data-reveal` em qualquer elemento para ele subir 24px com fade quando aparecer na tela. As mãos de "Sabores da semana" e a grade do Instagram têm animação própria e não precisam do atributo.

## Movimento reduzido
Quem ativa "reduzir movimento" no sistema:
- não tem rolagem suave (o Lenis não liga);
- vê o topo ainda preso, mas os sabores trocam só com fade, sem giro nem letras;
- não vê as frutas seguirem o mouse nem flutuarem, e os selos ficam parados;
- vê as outras seções já paradas no lugar, sem animação de entrada;
- vê as bolas e coberturas do montador aparecerem direto no copo, sem cair.

A parte do JS fica em `main.js` (a variável `reduz`); a do CSS fica no fim de `style.css`, que desliga todas as animações e transições.

## Fotos do Instagram
As 5 fotos da grade ficam em `assets/img/insta-1.jpg` a `insta-5.jpg`, todas em 800×800 px. As originais em PNG (exportadas do Figma) estão na pasta `mimo projeto`, um nível acima do site. Para trocar uma foto, exporte em quadrado e salve com o mesmo nome.

## Pendências
Tudo isto é fictício e precisa ser trocado antes de virar um site de verdade:
- Endereço: `Rua 10 de Julho, 450 · Centro` (seção `#onde`). A rua existe, no Centro de Manaus; o número e a loja são inventados.
- WhatsApp: os links apontam para `https://wa.me/` sem número (seção `#onde`, rodapé e `NUMERO_WHATSAPP` em `js/copinho.js`).
- Instagram: o botão "Seguir", as 5 fotos da grade e o link do rodapé apontam para `#`, porque o perfil @mimogelato não existe.
- E-mail: `contato@mimogelato.com`.
- Mapa e "Como chegar": apontam para esse endereço. Se ele mudar, troque nos três lugares da seção `#onde` (texto, link do botão e `src` do mapa).
- Avaliações (Júlia, Rafael, Bia) e preços são exemplos.
- `assets/img/respingo.webp` não é mais usado na página e pode ser apagado.
