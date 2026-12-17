# Post para LinkedIn (versão final; publicação manual)

> Mídia sugerida: `docs/divulgacao/video-demo-9x16.mp4` (vídeo de 46 s) ou `docs/divulgacao/imagem-apresentacao.png`.
> Números conferidos na execução do CI de 17/12/2026: 88 testes unitários e de integração e 35 E2E passando.

---

Meio-dia. Reunião às 13h. Fome.

Você abre o app de delivery: pizza em 25–30 min, hambúrguer em 35–41 min. Os dois parecem caber.

Só que você ainda precisa de 20 minutos para comer. Então o pedido tem de chegar até 12:40. No pior caso de cada estimativa, a pizza chega com 10 minutos de folga, e o hambúrguer chega 1 minuto atrasado.

Essa conta todo mundo faz de cabeça, e quase sempre com o número mais otimista.

Foi daí que nasceu o **Cabe no Tempo**, um conceito de produto que eu construí para responder a uma pergunta só: "esse pedido cabe na minha agenda?"

Você informa o horário do compromisso e quanto tempo precisa para comer. O app calcula até que horas o pedido precisa chegar e classifica cada restaurante:
✅ Confortável: 10 min de folga ou mais
⚠️ Atenção: entre 0 e 9 min
❌ Incompatível: não chega a tempo

Como Quality Engineer, eu tratei o produto pelo risco que ele carrega: **se a classificação errar, alguém se atrasa.** Por isso:

🔹 A margem usa o limite superior da estimativa. O app não promete o que a estimativa não garante.
🔹 Os dados simulados caem de propósito nas fronteiras (10/9 e 0/−1), e há testes de valores-limite para cada uma.
🔹 Cada restaurante mostra "Como calculamos", com a conta passo a passo. Transparência também é qualidade.
🔹 Acessibilidade foi requisito desde o primeiro commit: axe-core (WCAG 2.2 AA) no pipeline, status com cor + ícone + texto e anúncios para leitor de tela.
🔹 O deploy só acontece com todos os quality gates verdes. Hoje são 123 testes automatizados (unitários, integração, E2E, acessibilidade e responsividade).

E o pipeline me ensinou algo no caminho: um teste de acessibilidade falhou só no CI. Investigando, vi que o axe analisava a tela no meio de uma animação. O problema estava no teste, não na interface, e foi corrigido no teste. Teste que falha também é informação.

Stack: React, TypeScript, Vite, Tailwind, Vitest, Playwright, axe-core e GitHub Actions. Sem backend e sem coleta de dados.

É um conceito independente e não oficial, sem vínculo com nenhuma plataforma de delivery. Os restaurantes e os tempos são simulados.

Qualidade não começa no teste. Começa quando a gente pergunta o que o usuário realmente precisa decidir.

🔗 Teste a demo: https://jonasqasoftware.github.io/cabe-no-tempo/
💻 Código e estratégia de testes: https://github.com/jonasqasoftware/cabe-no-tempo

Que outra decisão do dia a dia você acha que os apps deixam para o usuário calcular sozinho?

#QualityEngineering #ProductThinking #Acessibilidade #Playwright #React #UX #TestesDeSoftware
