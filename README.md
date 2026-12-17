# Cabe no Tempo

> **O almoço que cabe na sua agenda.** Informe o horário do seu próximo compromisso e quanto tempo você precisa para comer. O Cabe no Tempo mostra quais pedidos de delivery chegam a tempo.

[![CI](https://github.com/jonasqasoftware/cabe-no-tempo/actions/workflows/ci.yml/badge.svg)](https://github.com/jonasqasoftware/cabe-no-tempo/actions/workflows/ci.yml)

**Demonstração:** https://jonasqasoftware.github.io/cabe-no-tempo/

> ⚠️ **Conceito independente e não oficial.** Este projeto explora uma possível evolução da experiência de delivery. Ele **não tem vínculo com o iFood** nem com qualquer plataforma. Todos os restaurantes e tempos de entrega são **simulados**, e **estimativas não são garantias de entrega**.

![Apresentação do projeto](docs/divulgacao/imagem-apresentacao.png)

---

## Sumário

- [Problema identificado](#problema-identificado)
- [Proposta de valor](#proposta-de-valor)
- [A história por trás do projeto](#a-história-por-trás-do-projeto)
- [Capturas de tela](#capturas-de-tela)
- [Regras de negócio](#regras-de-negócio)
- [Arquitetura](#arquitetura)
- [Estratégia de testes](#estratégia-de-testes)
- [Como executar](#como-executar)
- [Limitações conhecidas](#limitações-conhecidas)
- [Hipóteses de negócio e indicadores](#hipóteses-de-negócio-e-indicadores-para-validação-futura)

---

## Problema identificado

Apps de delivery mostram **quanto tempo o pedido leva para chegar**. Mas quem tem um compromisso marcado precisa saber outra coisa: **se o pedido chega a tempo de dar para comer antes do compromisso**.

Hoje essa conta fica com o consumidor. Ele soma o tempo de entrega, desconta o tempo de refeição e compara com a agenda, restaurante por restaurante. A conta costuma usar o tempo **mínimo** da estimativa, que é o mais otimista. Na prática, o que importa é o **máximo**.

## Proposta de valor

- **Uma pergunta só:** “isso cabe no meu tempo?”, respondida para todos os restaurantes ao mesmo tempo.
- **Decisão segura:** a margem usa o **limite superior** da estimativa. O app não promete o que a estimativa não garante.
- **Transparência:** cada classificação tem um “Como calculamos” com a conta passo a passo.
- **Acessível:** os status aparecem com cor, ícone e texto ao mesmo tempo, e os resultados são anunciados para leitores de tela.

## A história por trás do projeto

São 11h50. Marina tem uma reunião às 13h e quer pedir o almoço ao meio-dia. O app mostra “25–30 min” para a pizza e “35–41 min” para o hambúrguer. Parece que os dois cabem.

Mas Marina precisa de **20 minutos para comer**. Então o pedido tem de chegar até **12:40**. Pelo pior caso de cada estimativa:

- a pizza chega até 12:30 e sobram **10 minutos**: confortável;
- o hambúrguer chega até 12:41 e fica **1 minuto atrasado**: incompatível.

O Cabe no Tempo faz essa conta por ela, para todos os restaurantes, e recalcula assim que um horário muda. Esse cenário (12:00 → 13:00, 20 min) é o estado inicial da demonstração.

## Capturas de tela

| Início (mobile) | Lista por margem | Detalhamento do cálculo | Validação |
|---|---|---|---|
| ![Início](docs/screenshots/01-mobile-inicio.png) | ![Lista](docs/screenshots/02-mobile-lista.png) | ![Cálculo](docs/screenshots/03-detalhe-calculo.png) | ![Validação](docs/screenshots/04-validacao.png) |

![Desktop](docs/screenshots/05-desktop.png)

## Regras de negócio

| Conceito | Definição |
|---|---|
| Horário limite | `compromisso − tempo de refeição` |
| Chegada no pior caso | `horário do pedido + limite superior da estimativa` |
| Margem | `horário limite − chegada no pior caso` (em minutos) |

| Classificação | Condição | Indicação |
|---|---|---|
| ✅ **Confortável** | margem **≥ 10 min** | verde + ícone + texto |
| ⚠️ **Atenção** | margem **entre 0 e 9 min** | amarelo + ícone + texto |
| ❌ **Incompatível** | margem **negativa** | vermelho + ícone + texto |

Os restaurantes aparecem ordenados da **maior para a menor margem**. Em caso de empate, a ordem é alfabética (pt-BR), o que garante um resultado determinístico.

**Validações:** os horários precisam estar no formato `HH:MM` (00:00–23:59). O tempo de refeição deve ser um número inteiro entre 5 e 120 minutos. O compromisso precisa ser **depois** do horário do pedido, no mesmo dia. Se o tempo de refeição consumir toda a janela, o app avisa que não sobra tempo de entrega, e todos os restaurantes ficam incompatíveis.

As regras estão implementadas em [`src/domain/schedule.ts`](src/domain/schedule.ts), sem dependência de React.

## Arquitetura

```
src/
├── domain/            # Regras de negócio puras (sem React): 100% de cobertura exigida
│   ├── time.ts        # parse/format de horários e durações
│   └── schedule.ts    # validação, janela, margem, classificação e ordenação
├── data/
│   └── restaurants.ts # dados SIMULADOS (estimativas desenhadas para exercitar os limites)
public/images/         # fotos gratuitas do Pexels (640×400), baixadas pelo workflow fotos.yml
├── components/        # UI: formulário, card, status, logo
├── App.tsx            # composição + estado; recálculo derivado com useMemo
└── main.tsx
e2e/                   # Playwright: jornadas, acessibilidade (axe-core), responsividade
scripts/ci-summary.mjs # resumo dos relatórios no GitHub Actions
.github/workflows/     # CI (quality gates) + deploy no GitHub Pages
```

- **Stack:** React 19, TypeScript (strict), Vite, Tailwind CSS v4, Vitest, Testing Library, Playwright, axe-core e GitHub Actions.
- **Sem backend, banco de dados ou chave de API.** Todo o cálculo acontece no navegador. Nenhum dado pessoal é coletado ou enviado. As fotos ficam no próprio projeto, e um teste E2E verifica que a página não faz nenhuma requisição a terceiros.
- **Estado derivado:** só as entradas do formulário ficam em estado. A avaliação é recalculada a cada alteração, então não há botão “calcular”.
- **Microinterações:** a lista é reordenada com animação pela View Transitions API (quando o navegador suporta), o detalhamento abre com uma transição suave e os cards reagem ao hover. Tudo respeita `prefers-reduced-motion`.
- **Identidade própria:** a logo do relógio-prato, a paleta vermelho-pimenta e a tipografia [Outfit](https://github.com/Outfitio/Outfit-Fonts) (SIL Open Font License, servida localmente) não copiam a interface nem os materiais de nenhuma marca.

## Estratégia de testes

A estratégia é **baseada em risco**. O maior risco do produto é o usuário confiar numa classificação errada e se atrasar. Por isso a maior parte do esforço vai para o cálculo e para os valores-limite.

| Risco | Impacto | Como mitigamos |
|---|---|---|
| Classificação errada nas fronteiras (10/9, 0/−1) | Alto | Testes de valores-limite em `classify`. Os dados simulados produzem as margens 20, 15, **10, 9**, 5, **0, −1** e −10, verificadas de ponta a ponta |
| Uso do limite inferior em vez do superior | Alto | Teste específico: um restaurante em que o mínimo caberia, mas o máximo não, é incompatível |
| Entrada inválida gerar resultado enganoso | Alto | Validação de formato, faixa e ordem. Os resultados ficam ocultos enquanto há erro |
| Usuário não entender o porquê | Médio | “Como calculamos” testado na integração e no E2E |
| Barreiras de acessibilidade | Médio | axe-core (WCAG 2.2 AA) em 3 estados, navegação por teclado, `aria-invalid`/`aria-describedby` e live region |
| Quebra de layout no celular | Médio | 4 viewports sem rolagem horizontal, alvos de toque ≥ 44×44 px e emulação Pixel 7 |
| Foto que não carrega | Baixo | Fotos servidas localmente, teste que confirma o carregamento das 8 e fallback visual testado com as fotos bloqueadas |

**Camadas:**

1. **Unitários (Vitest):** `src/domain/*.test.ts` cobrem parse/format, classificação com valores-limite, janela, ordenação, validações e integridade dos dados simulados.
2. **Integração (Vitest + Testing Library):** `src/App.test.tsx` cobre formulário + domínio + renderização, recálculo, mensagens de erro acessíveis, fallback de imagem e relógio injetável.
3. **E2E (Playwright):** `e2e/jornada.spec.ts` cobre jornadas no build de produção, em Chromium desktop e mobile emulado.
4. **Acessibilidade:** `e2e/acessibilidade.spec.ts` roda o axe-core com as tags WCAG 2.0/2.1/2.2 A e AA e testa a navegação por teclado.
5. **Responsividade:** `e2e/responsividade.spec.ts` cobre os viewports 320, 390, 768 e 1366 px e os alvos de toque.

**Quality gates (CI, em ordem):** tipos → lint → unitários/integração com cobertura mínima (100% no domínio; 90% statements/lines/functions e 85% branches no total) → build → E2E + a11y + responsividade. O deploy no GitHub Pages só roda se todos os gates passarem.

**Relatórios automatizados:** cada execução do CI publica o artefato `relatorios-de-qualidade`, com JUnit (Vitest e Playwright), relatório HTML do Playwright, JSON de resultados e cobertura (HTML, LCOV e resumo JSON). O workflow também escreve um resumo em Markdown na própria execução (`scripts/ci-summary.mjs`).

> Os números de testes e de cobertura não estão fixados neste README de propósito. A fonte da verdade é a [execução mais recente do CI](https://github.com/jonasqasoftware/cabe-no-tempo/actions/workflows/ci.yml).

## Como executar

Requisitos: Node.js 20 ou superior.

```bash
git clone https://github.com/jonasqasoftware/cabe-no-tempo.git
cd cabe-no-tempo
npm ci

npm run dev            # http://localhost:5173
npm test               # unitários + integração
npm run test:coverage  # com cobertura (reports/coverage)
npm run build
npx playwright install chromium
npm run test:e2e       # E2E + a11y + responsividade (usa o build)
npm run quality        # todos os gates, na ordem do CI
```

Em ambientes sem acesso ao CDN do Playwright, dá para apontar para um Chrome instalado: `CHROME_PATH=/caminho/do/chrome npm run test:e2e`.

## Limitações conhecidas

- **Dados simulados:** os restaurantes e as estimativas são fictícios e fixos. Não há integração com nenhuma API real.
- **Mesmo dia:** compromissos depois da meia-noite não são suportados. O app pede um compromisso posterior ao pedido, no mesmo dia.
- **Estimativa ≠ garantia:** mesmo o limite superior pode ser ultrapassado no mundo real (chuva, pico de demanda). Por isso a categoria “Atenção” existe e o aviso fica sempre visível.
- **Fuso e formato:** o botão “Usar o horário atual” usa o relógio local do dispositivo. A exibição do campo `time` (24 h ou AM/PM) depende do idioma do navegador.
- **Fotos ilustrativas:** as fotos (Pexels) mostram tipos de prato, não os restaurantes, que são fictícios. Se uma foto falhar, o app exibe um fallback.
- **Navegadores nos testes:** o E2E roda só em Chromium (desktop e mobile emulado). Firefox e WebKit não fazem parte dos gates.
- **Sem validação com usuários:** o conceito ainda não foi testado com pessoas reais (veja abaixo).

## Hipóteses de negócio e indicadores para validação futura

Nada abaixo foi medido. São **hipóteses** para uma validação futura:

| Hipótese | Indicador sugerido | Como validar |
|---|---|---|
| Quem tem compromisso marcado desiste do pedido por insegurança sobre o horário | Taxa de abandono de carrinho em horários de pico do almoço | Entrevistas + análise de funil |
| Mostrar a margem aumenta a confiança na escolha | Conversão de quem interage com o filtro de tempo vs. controle | Teste A/B |
| Usar o limite superior reduz pedidos que chegam “tarde demais” | % de pedidos entregues depois do horário limite informado | Comparar o horário limite com o horário real de entrega |
| A explicação do cálculo reduz contatos com o suporte sobre atraso | Contatos por atraso a cada 1.000 pedidos | Antes/depois em um grupo piloto |
| A categoria “Atenção” é útil, e não só ruído | Distribuição das escolhas entre as 3 categorias | Telemetria anônima e agregada (com consentimento) |

## Divulgação

Os materiais ficam em [`docs/divulgacao/`](docs/divulgacao/): o post para LinkedIn, o roteiro do vídeo de 60 s, a imagem de apresentação e um [vídeo de uso (9:16, 46 s)](docs/divulgacao/video-demo-9x16.mp4). O vídeo é uma gravação real do app, automatizada com Playwright.

## Créditos e licença

Criado por **Jonas Davila**, Senior Quality Engineer. Código sob licença [MIT](LICENSE). Fotos do [Pexels](https://www.pexels.com/license/); créditos em [`docs/CREDITOS-FOTOS.md`](docs/CREDITOS-FOTOS.md).
