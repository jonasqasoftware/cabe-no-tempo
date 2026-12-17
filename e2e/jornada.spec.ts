import { cardNames, cardStatuses, expect, test } from './fixtures';

/**
 * Jornadas críticas (risco alto): o usuário precisa confiar na classificação
 * para decidir o pedido. Cobrimos o caminho feliz, recálculo e valores-limite.
 */
test.describe('Jornada principal', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('cenário da história: reunião às 13h, 20 min para comer', async ({ page }) => {
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('O almoço que cabe na sua agenda.');
    await expect(page.getByTestId('deadline')).toHaveText('12:40');
    expect(await cardNames(page)).toEqual([
      'Prato da Vó Cida',
      'Poke Guaíba',
      'Forno da Cidade Baixa',
      'Kaze Sushi',
      'Taquería Sol',
      'Massa & Manjericão',
      'Brasa Burger',
      'Curry de Bairro',
    ]);
    expect(await cardStatuses(page)).toEqual([
      'confortavel',
      'confortavel',
      'confortavel', // margem 10: limite do verde
      'atencao', // margem 9
      'atencao',
      'atencao', // margem 0: limite do amarelo
      'incompativel', // margem −1
      'incompativel',
    ]);
  });

  test('recalcula instantaneamente ao alterar horários pelo teclado', async ({ page }) => {
    const appt = page.getByLabel('Próximo compromisso');
    await appt.fill('13:30');
    await expect(page.getByTestId('deadline')).toHaveText('13:10');
    await expect(page.getByTestId('count-confortavel')).toHaveText(/8 confortável/);

    await page.getByLabel('Vou pedir às').fill('12:40');
    await expect(page.getByTestId('window-summary')).toContainText('Janela de 30 min');
    expect((await cardStatuses(page))[0]).toBe('confortavel');
  });

  test('atalho de refeição de 45 min deixa todos incompatíveis', async ({ page }) => {
    await page.getByRole('button', { name: '45 min' }).click();
    await expect(page.getByRole('button', { name: '45 min' })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByTestId('count-incompativel')).toHaveText(/8 incompatível/);
  });

  test('detalha como a classificação foi calculada', async ({ page }) => {
    const card = page.getByTestId('restaurant-card').filter({ hasText: 'Massa & Manjericão' });
    await card.getByText('Como calculamos').click();
    await expect(card).toContainText('Margem: 12:40 − 12:40 = 0 min');
    await expect(card).toContainText('Classificação: Atenção (margem entre 0 e 9 min)');
  });

  test('anuncia o resultado para leitores de tela', async ({ page }) => {
    await expect(page.getByRole('status')).toHaveText(
      'Receber até 12:40. 3 confortável, 3 atenção, 2 incompatível.',
    );
  });
});

test.describe('Validação de horários inválidos', () => {
  test('compromisso antes do pedido bloqueia o resultado com mensagem acessível', async ({ page }) => {
    await page.goto('/');
    const appt = page.getByLabel('Próximo compromisso');
    await appt.fill('11:30');
    await expect(appt).toHaveAttribute('aria-invalid', 'true');
    await expect(page.getByText('O compromisso precisa ser depois do horário do pedido')).toBeVisible();
    await expect(page.getByTestId('restaurant-card')).toHaveCount(0);
    await expect(page.getByRole('status')).toHaveText(/Corrija os campos/);
  });

  test('tempo de refeição fora do intervalo e vazio', async ({ page }) => {
    await page.goto('/');
    const meal = page.getByLabel('Tempo para comer (minutos)');
    for (const value of ['4', '121', '']) {
      await meal.fill(value);
      await expect(page.getByTestId('invalid-state')).toBeVisible();
    }
    await meal.fill('5');
    await expect(page.getByTestId('restaurant-card')).toHaveCount(8);
  });

  test('horário apagado é tratado como inválido', async ({ page }) => {
    await page.goto('/');
    await page.getByLabel('Vou pedir às').fill('');
    await expect(page.getByText('Informe um horário de pedido válido (HH:MM).')).toBeVisible();
  });
});

test.describe('Resiliência', () => {
  test('mostra fallback quando as fotos falham', async ({ page }) => {
    await page.route('**/images/*.jpg', (route) => route.abort());
    await page.goto('/');
    // As fotos usam loading="lazy": rolamos até o fim para que todas sejam requisitadas.
    await page.getByTestId('restaurant-card').last().scrollIntoViewIfNeeded();
    await expect(page.getByTestId('photo-fallback')).toHaveCount(8);
  });

  test('carrega todas as fotos localmente', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('restaurant-card').last().scrollIntoViewIfNeeded();
    const imgs = page.getByTestId('restaurant-card').locator('img');
    await expect(imgs).toHaveCount(8);
    for (const img of await imgs.all()) {
      await expect(img).toHaveJSProperty('complete', true);
      expect(await img.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
    }
    await expect(page.getByTestId('photo-fallback')).toHaveCount(0);
  });

  test('não faz nenhuma requisição a terceiros', async ({ page }) => {
    const hosts = new Set<string>();
    page.on('request', (req) => hosts.add(new URL(req.url()).host));
    await page.goto('/');
    await page.getByLabel('Próximo compromisso').fill('13:15');
    await expect(page.getByTestId('deadline')).toHaveText('12:55');
    const external = [...hosts].filter((h) => !h.startsWith('localhost'));
    expect(external).toEqual([]);
  });
});
