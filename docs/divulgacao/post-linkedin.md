# Post para LinkedIn (rascunho; publicação manual)

> Imagem sugerida: `docs/divulgacao/imagem-apresentacao.png`
> Substituir os links depois de confirmar que a demo está no ar.

---

Meio-dia. Reunião às 13h. Fome.

Você abre o app de delivery e vê: pizza em 25–30 min, hambúrguer em 35–41 min. Os dois parecem caber.

Só que você ainda precisa de 20 minutos para comer. Então o pedido tem de chegar até 12:40. Pelo pior caso de cada estimativa, a pizza chega com 10 minutos de folga. O hambúrguer chega 1 minuto atrasado.

Essa conta, todo mundo faz de cabeça. E quase sempre usando o número mais otimista.

Foi daí que nasceu o **Cabe no Tempo**, um conceito independente que eu construí para explorar uma pergunta simples: "esse pedido cabe na minha agenda?"

Você informa o horário do compromisso e quanto tempo precisa para comer. O app calcula o horário limite e classifica cada restaurante:
✅ Confortável: 10 min de folga ou mais
⚠️ Atenção: entre 0 e 9 min
❌ Incompatível: não chega a tempo

Como sou Quality Engineer, o mais interessante para mim foi tratar o produto pelo risco que ele carrega: **se a classificação errar, alguém se atrasa**. Então:

🔹 A margem usa o **limite superior** da estimativa. O app não promete o que a estimativa não garante.
🔹 Os dados simulados foram desenhados para cair exatamente nas fronteiras (10/9 e 0/−1), e os testes de valores-limite cobrem cada uma.
🔹 Cada card mostra "Como calculamos", com a conta passo a passo. Transparência também é qualidade.
🔹 Acessibilidade entrou como requisito desde o início: axe-core (WCAG 2.2 AA) no pipeline, status com cor + ícone + texto e anúncios para leitor de tela.
🔹 O deploy só acontece se todos os quality gates passarem: tipos, lint, unitários e integração com cobertura mínima, build, E2E, acessibilidade e responsividade.

Stack: React, TypeScript, Vite, Tailwind, Vitest, Playwright, axe-core e GitHub Actions. Custo zero, sem backend e sem coleta de dados.

Importante: é um conceito **não oficial**, sem vínculo com nenhuma plataforma de delivery. Os restaurantes e os tempos são simulados.

Qualidade não começa no teste. Começa quando a gente pergunta o que o usuário realmente precisa decidir.

🔗 Demo: https://jonasqasoftware.github.io/cabe-no-tempo/
💻 Código: https://github.com/jonasqasoftware/cabe-no-tempo

Que outra decisão do dia a dia você acha que os apps deixam para o usuário calcular sozinho?

#QualityEngineering #ProductThinking #Acessibilidade #Playwright #React #UX #TestesDeSoftware
