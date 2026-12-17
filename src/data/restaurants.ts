import type { Restaurant } from '../domain/schedule';

/**
 * DADOS SIMULADOS. Restaurantes fictícios com estimativas de entrega inventadas
 * para demonstração. Não representam estabelecimentos nem tempos reais.
 *
 * As estimativas foram escolhidas para que o cenário padrão
 * (pedido 12:00, compromisso 13:00, 20 min de refeição → receber até 12:40)
 * exercite os valores-limite das regras: margens 20, 15, 10, 9, 5, 0, −1 e −10.
 *
 * Fotos: Unsplash (https://unsplash.com/license), carregadas pelo navegador.
 */
const unsplash = (id: string) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=640&h=400&q=70`;

export const restaurants: Restaurant[] = [
  {
    id: 'prato-da-vo-cida',
    name: 'Prato da Vó Cida',
    cuisine: 'Brasileira · prato feito',
    etaMin: 15,
    etaMax: 20,
    imageUrl: unsplash('photo-1555939594-58d7cb561ad1'),
    imageAlt: 'Espetinhos grelhados servidos em um prato',
  },
  {
    id: 'poke-guaiba',
    name: 'Poke Guaíba',
    cuisine: 'Havaiana · bowls',
    etaMin: 20,
    etaMax: 25,
    imageUrl: unsplash('photo-1546069901-ba9599a7e63c'),
    imageAlt: 'Bowl colorido com legumes, grãos e folhas',
  },
  {
    id: 'forno-da-cidade-baixa',
    name: 'Forno da Cidade Baixa',
    cuisine: 'Pizza · forno a lenha',
    etaMin: 25,
    etaMax: 30,
    imageUrl: unsplash('photo-1565299624946-b28f40a0ae38'),
    imageAlt: 'Pizza com queijo derretido e manjericão',
  },
  {
    id: 'kaze-sushi',
    name: 'Kaze Sushi',
    cuisine: 'Japonesa · combinados',
    etaMin: 25,
    etaMax: 31,
    imageUrl: unsplash('photo-1579871494447-9811cf80d66c'),
    imageAlt: 'Peças de sushi variadas sobre uma bandeja',
  },
  {
    id: 'taqueria-sol',
    name: 'Taquería Sol',
    cuisine: 'Mexicana · tacos',
    etaMin: 30,
    etaMax: 35,
    imageUrl: unsplash('photo-1565299585323-38d6b0865b47'),
    imageAlt: 'Tacos recheados com carne e vegetais',
  },
  {
    id: 'massa-e-manjericao',
    name: 'Massa & Manjericão',
    cuisine: 'Italiana · massas',
    etaMin: 35,
    etaMax: 40,
    imageUrl: unsplash('photo-1621996346565-e3dbc646d9a9'),
    imageAlt: 'Prato de massa com molho de tomate',
  },
  {
    id: 'brasa-burger',
    name: 'Brasa Burger',
    cuisine: 'Hambúrguer artesanal',
    etaMin: 35,
    etaMax: 41,
    imageUrl: unsplash('photo-1568901346375-23c9450c58cd'),
    imageAlt: 'Hambúrguer com queijo, alface e tomate',
  },
  {
    id: 'curry-de-bairro',
    name: 'Curry de Bairro',
    cuisine: 'Indiana · curries',
    etaMin: 40,
    etaMax: 50,
    imageUrl: unsplash('photo-1565557623262-b51c2513a641'),
    imageAlt: 'Tigela de curry com arroz ao lado',
  },
];
