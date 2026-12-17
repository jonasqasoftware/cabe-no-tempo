import type { Restaurant } from '../domain/schedule';

/**
 * DADOS SIMULADOS. Restaurantes fictícios com estimativas de entrega inventadas
 * para demonstração. Não representam estabelecimentos nem tempos reais.
 *
 * As estimativas foram escolhidas para que o cenário padrão
 * (pedido 12:00, compromisso 13:00, 20 min de refeição → receber até 12:40)
 * exercite os valores-limite das regras: margens 20, 15, 10, 9, 5, 0, −1 e −10.
 *
 * Fotos: Pexels (https://www.pexels.com/license/), servidas localmente a partir de
 * public/images. Créditos em docs/CREDITOS-FOTOS.md.
 */
const photo = (file: string) => `${import.meta.env.BASE_URL}images/${file}.jpg`;

export const restaurants: Restaurant[] = [
  {
    id: 'prato-da-vo-cida',
    name: 'Prato da Vó Cida',
    cuisine: 'Brasileira · prato feito',
    etaMin: 15,
    etaMax: 20,
    imageUrl: photo('prato-da-vo-cida'),
    imageAlt: 'Prato com arroz, feijão e frango frito',
  },
  {
    id: 'poke-guaiba',
    name: 'Poke Guaíba',
    cuisine: 'Havaiana · bowls',
    etaMin: 20,
    etaMax: 25,
    imageUrl: photo('poke-guaiba'),
    imageAlt: 'Bowl com salmão fatiado, milho, tomate e cenoura',
  },
  {
    id: 'forno-da-cidade-baixa',
    name: 'Forno da Cidade Baixa',
    cuisine: 'Pizza · forno a lenha',
    etaMin: 25,
    etaMax: 30,
    imageUrl: photo('forno-da-cidade-baixa'),
    imageAlt: 'Pizza com queijo, tomate-cereja e manjericão',
  },
  {
    id: 'kaze-sushi',
    name: 'Kaze Sushi',
    cuisine: 'Japonesa · combinados',
    etaMin: 25,
    etaMax: 31,
    imageUrl: photo('kaze-sushi'),
    imageAlt: 'Peças de sushi de salmão sobre uma travessa',
  },
  {
    id: 'taqueria-sol',
    name: 'Taquería Sol',
    cuisine: 'Mexicana · tacos',
    etaMin: 30,
    etaMax: 35,
    imageUrl: photo('taqueria-sol'),
    imageAlt: 'Tacos de carne com coentro e cebola',
  },
  {
    id: 'massa-e-manjericao',
    name: 'Massa & Manjericão',
    cuisine: 'Italiana · massas',
    etaMin: 35,
    etaMax: 40,
    imageUrl: photo('massa-e-manjericao'),
    imageAlt: 'Espaguete com molho de tomate',
  },
  {
    id: 'brasa-burger',
    name: 'Brasa Burger',
    cuisine: 'Hambúrguer artesanal',
    etaMin: 35,
    etaMax: 41,
    imageUrl: photo('brasa-burger'),
    imageAlt: 'Hambúrguer com queijo, folhas e pão tostado',
  },
  {
    id: 'curry-de-bairro',
    name: 'Curry de Bairro',
    cuisine: 'Indiana · curries',
    etaMin: 40,
    etaMax: 50,
    imageUrl: photo('curry-de-bairro'),
    imageAlt: 'Curry de frango com arroz branco',
  },
];
