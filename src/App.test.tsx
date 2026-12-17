import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import App from './App';
import { restaurants } from './data/restaurants';

/** Testes de integração: formulário + domínio + renderização juntos. */

function cardNames() {
  return screen
    .getAllByTestId('restaurant-card')
    .map((c) => within(c).getByRole('heading', { level: 3 }).textContent);
}

function statuses() {
  return screen.getAllByTestId('restaurant-card').map((c) => c.getAttribute('data-status'));
}

const setField = (label: RegExp, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });

describe('App (integração)', () => {
  it('mostra o cenário inicial com horário limite e contagens', () => {
    render(<App restaurants={restaurants} />);
    expect(screen.getByTestId('deadline')).toHaveTextContent('12:40');
    expect(screen.getByTestId('window-summary')).toHaveTextContent('Janela de 40 min');
    expect(screen.getByTestId('count-confortavel')).toHaveTextContent('3 confortável');
    expect(screen.getByTestId('count-atencao')).toHaveTextContent('3 atenção');
    expect(screen.getByTestId('count-incompativel')).toHaveTextContent('2 incompatível');
    expect(cardNames()[0]).toBe('Prato da Vó Cida');
    expect(cardNames().at(-1)).toBe('Curry de Bairro');
  });

  it('recalcula instantaneamente ao mudar o compromisso', () => {
    render(<App restaurants={restaurants} />);
    setField(/Próximo compromisso/, '13:30');
    expect(screen.getByTestId('deadline')).toHaveTextContent('13:10');
    expect(statuses().every((s) => s === 'confortavel')).toBe(true);
    expect(screen.getByTestId('announcement')).toHaveTextContent('8 confortável, 0 atenção, 0 incompatível');
  });

  it('recalcula ao usar os atalhos de refeição e marca o atalho ativo', async () => {
    const user = userEvent.setup();
    render(<App restaurants={restaurants} />);
    const btn45 = screen.getByRole('button', { name: '45 min' });
    await user.click(btn45);
    expect(btn45).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByLabelText(/Tempo para comer/)).toHaveValue(45);
    expect(screen.getByTestId('deadline')).toHaveTextContent('12:15');
    expect(statuses().every((s) => s === 'incompativel')).toBe(true);
  });

  it('avisa quando não sobra janela de entrega', () => {
    render(<App restaurants={restaurants} />);
    setField(/Tempo para comer/, '60');
    expect(screen.getByTestId('window-summary')).toHaveTextContent('Não sobra tempo');
  });

  it('valida compromisso anterior ao pedido e acessibiliza o erro', () => {
    render(<App restaurants={restaurants} />);
    setField(/Próximo compromisso/, '11:00');
    const input = screen.getByLabelText(/Próximo compromisso/);
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription(/depois do horário do pedido/);
    expect(screen.queryAllByTestId('restaurant-card')).toHaveLength(0);
    expect(screen.getByTestId('invalid-state')).toBeInTheDocument();
  });

  it('valida campo de horário vazio e tempo de refeição fora do intervalo', () => {
    render(<App restaurants={restaurants} />);
    setField(/Vou pedir às/, '');
    setField(/Tempo para comer/, '200');
    expect(screen.getByLabelText(/Vou pedir às/)).toHaveAccessibleDescription(/horário de pedido válido/);
    expect(screen.getByLabelText(/Tempo para comer/)).toHaveAccessibleDescription(/entre 5 e 120/);
    expect(screen.getByTestId('announcement')).toHaveTextContent('Corrija os campos');
  });

  it('volta a exibir resultados quando o erro é corrigido', () => {
    render(<App restaurants={restaurants} />);
    setField(/Tempo para comer/, '');
    expect(screen.queryAllByTestId('restaurant-card')).toHaveLength(0);
    setField(/Tempo para comer/, '20');
    expect(screen.getAllByTestId('restaurant-card')).toHaveLength(8);
  });

  it('explica o cálculo de cada classificação', async () => {
    const user = userEvent.setup();
    render(<App restaurants={restaurants} />);
    const card = screen.getAllByTestId('restaurant-card')[2]!; // Forno: margem exatamente 10
    await user.click(within(card).getByText('Como calculamos'));
    expect(card).toHaveTextContent('13:00 − 20 min de refeição = 12:40');
    expect(card).toHaveTextContent('12:00 + 30 min (limite superior da estimativa) = 12:30');
    expect(card).toHaveTextContent('Margem: 12:40 − 12:30 = 10 min');
    expect(card).toHaveTextContent('Classificação: Confortável (margem de 10 min ou mais)');
  });

  it('descreve margens positiva, zero e negativa em texto', () => {
    render(<App restaurants={restaurants} />);
    const text = screen.getAllByTestId('restaurant-card').map((c) => c.textContent ?? '');
    expect(text[0]).toContain('sobram 20 min');
    expect(text[5]).toContain('chega no limite, sem folga');
    expect(text[6]).toContain('passa 1 min do limite');
  });

  it('usa o relógio injetado no botão de horário atual', async () => {
    const user = userEvent.setup();
    render(<App restaurants={restaurants} clock={() => new Date(2026, 0, 1, 12, 25)} />);
    await user.click(screen.getByRole('button', { name: /horário atual/ }));
    expect(screen.getByLabelText(/Vou pedir às/)).toHaveValue('12:25');
  });

  it('mostra fallback visual acessível quando a foto não carrega', () => {
    render(<App restaurants={restaurants.slice(0, 1)} />);
    const img = screen.getByRole('img', { name: restaurants[0]!.imageAlt });
    fireEvent.error(img);
    expect(screen.getByTestId('photo-fallback')).toHaveAccessibleName(restaurants[0]!.imageAlt);
  });

  it('deixa explícito que os dados são simulados e não há garantia', () => {
    render(<App restaurants={restaurants} />);
    expect(screen.getByText('Estimativas não são garantias.')).toBeInTheDocument();
    expect(screen.getByText('Dados simulados.')).toBeInTheDocument();
    expect(screen.getByText(/não oficial/)).toBeInTheDocument();
  });
});
