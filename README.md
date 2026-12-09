# Chris Heverton — portfólio

React + Vite, Canvas 2D, GSAP e `@gsap/react`.

```powershell
npm install
npm run dev
```

Abra http://127.0.0.1:5173/. `npm run build` gera a versão de produção. `npm test` verifica a chuva e a rotação dos modelos com o runner nativo do Node.

## GitHub Pages

O site pode ser hospedado como arquivos estáticos, sem backend. O workflow
`.github/workflows/pages.yml` instala as dependências com `npm ci`, executa os
testes, gera `dist/` e publica no GitHub Pages a cada push para `main`.

```powershell
npm run deploy
```

Execute o comando na branch `main`. Ele envia os commits locais para o GitHub.
Se a `main` já estiver sincronizada, dispara o workflow novamente usando a
credencial do Git ou `GH_TOKEN` / `GITHUB_TOKEN` com escrita em Actions.
Inclua suas alterações em um commit antes de publicar. O terminal mostra o link
para acompanhar a execução. Use `npm run deploy -- --dry-run` para conferir o
que o comando faria sem publicar.

Em Settings → Pages, a origem deve ser **GitHub Actions**. Os caminhos relativos
do Vite, dos ícones e dos modelos 3D permitem servir o site em `/Portfolio/`.
Para desfazer uma atualização publicada, reverta o commit e envie para `main`.

## Primeira tela

Em `src/Hero.jsx`, o retrato em partículas ocupa o centro e o letreiro PORTFOLIO fica na base. Os botões da abertura levam ao contato e o indicador circular leva às soluções. O endereço de orçamento no WhatsApp fica em `src/siteContent.js`.

Em `src/heroIntro.js`, a sequência coordena a gota, o impacto, a formação do nome, as duas decodificações e a entrada do retrato. O efeito de tinta fica em `src/heroInk.js`. Os textos reais deslizam até as posições medidas no layout. Na entrada pela página inicial, a rolagem e a navegação ficam disponíveis depois da sequência. Movimento reduzido e links diretos para outras seções abrem a página imediatamente. Em caso de falha, alteração nas dimensões da abertura ou tempo limite, o site exibe a composição final e libera a navegação.

## Projetos e imagens

As três imagens em `public/projects/bovitrack-*.webp` mostram o painel, a gestão de animais e os lotes. As capturas vieram da auditoria visual local do BoviTrack, em `outputs/ui-audit/after/1366x768`, gerada por `visual-audit.spec.js` com a base descartável de testes. Foram recortadas para a mesma proporção e convertidas para WebP.

Os arquivos `*-logo.webp` mostram os modelos do próprio portfólio e servem como imagens estáticas enquanto o 3D carrega ou quando ele fica indisponível.

## Fundo

A chuva é original em Canvas 2D. São duas trilhas independentes por coluna, com velocidades próprias e início acima da tela. A ponta branca desce e muda de símbolo com brilho e bloom. As dez letras verdes anteriores mantêm posição e símbolo, com remoção da mais antiga ao escrever outra.

A densidade horizontal usa o multiplicador 1,5× (base: 20 px no desktop e 26 px no celular). O brilho é composto em buffers de 50% da resolução no desktop e 40% no celular. Uma máscara atenua a chuva atrás dos textos e controles. A chuva pausa fora da seção ou com a aba oculta.

As cores da interface ficam em `src/theme.css`. Canvas e WebGL leem os mesmos tokens pelo módulo `src/theme.js`.

## Tech Text

[Componente oficial do React Bits](https://reactbits.dev/text-animations/tech-text), revisão `5427a690fb5f489113f83cbfbde0f29e7f345e0c` do [repositório oficial](https://github.com/DavidHDev/react-bits). Arquivos em `src/components/TechText.jsx` e `TechText.css`; licença MIT + Commons Clause preservada em `TechText.LICENSE.md`.

Adaptações locais: alinhamento à fonte/posição do HTML, degradê do título, elemento inline, fallback de texto e respeito dinâmico a movimento reduzido. Arraste, impulso no clique, varredura automática e intro própria estão desativados. O componente usa apenas React, sem dependências adicionais.

## Target Cursor

[Target Cursor oficial do React Bits](https://reactbits.dev/animations/target-cursor), revisão `5427a690fb5f489113f83cbfbde0f29e7f345e0c`, em `src/components/TargetCursor.jsx` e `TargetCursor.css`, com licença preservada em `TargetCursor.LICENSE.md`.

Configuração do preset Tight aplicada em `src/SiteCursor.jsx`: giro 1,8 s, transição de hover 0,4 s, tamanho 24 px, cantos 7 px, espessura 4,5 px, padding 2 px e ponto 2 px. Blend mode Difference, Match Radius, rótulo, feedback de clique e ocultação do cursor padrão ligados; paralaxe desligada. Esmeralda fora dos alvos e branco suave sobre eles.

Um único cursor atende todas as seções, incluindo títulos, links e ferramentas, sem bloquear Tech Text, cards ou o modelo 3D. Dispositivos de toque e movimento reduzido usam o cursor padrão. A mudança de preferência em tempo real restaura os estilos e remove o cursor personalizado.

A configuração de fundo `src/SectionBackground.jsx` usa o Shape Grid oficial do React Bits para as seções posteriores ao Home. Usa hexágonos de 20 px, linhas de 2,5 px, direção estacionária, raio 2,6, preenchimento 0,3, rastro 0,45, fade 0,65, twinkle 0,35 e glow 0,4. O canvas acompanha a tela para evitar uma superfície do tamanho da página inteira e pausa fora da tela ou com a aba oculta. Movimento reduzido exibe a grade estática.

A grade hexagonal estacionária usa cache da malha, geometria e fases pré-calculadas, sprites reutilizáveis de brilho e cálculo da cascata por anel. O tamanho do canvas é atualizado pelo ResizeObserver, sem medir o layout a cada quadro. As configurações visuais permanecem iguais. A comparação de imagens e o perfil local estão em `output/playwright/compare-shape-grid.cjs` e `profile-shape-grid.cjs`.

## Validação

- `npm test` verifica a estabilidade dos símbolos da chuva, o limite de dez letras por trilha, a mudança da ponta, o quadro estático, o reinício e a entrada da coluna, além da rotação dos modelos 3D.
- `npm run build`: compilação de produção.
- Roteiros locais e capturas em `output/playwright/`, ignorados pelo Git. Verificações visuais em Chromium desktop e celular emulado; não representam teste em aparelho físico.
- `output/playwright/verify-target-cursor.cjs`: medidas, rotação, encaixe e padding, rótulos, cores, ausência de paralaxe, feedback de clique, Tech Text, restauração do cursor padrão e contexto móvel com toque.

Referências de composição e ferramentas: [Hasibul Hasan](https://hasib.site/), [Terminal Rain](https://pro.reactbits.dev/docs/components/terminal-rain) e [GSAP / React](https://gsap.com/resources/React/).
