import { StoreInfo, ProductModel } from './types';

export const STORE_INFO: StoreInfo = {
  name: 'VOLEVAR XIAOMI COMÉRCIO DE PRODUTOS ELETRÔNICOS',
  cnpj: '36.337.067/0001-63',
  instagram: '@volevar',
  site: 'volevarxiaomi.com.br',
  email: 'suportevolevar@gmail.com',
  whatsapp: '31 99822-5320 e 31 99405-6923',
  headerText: 'Documento de Compra e Garantia Eletrônico',
  obsFixed: 'Compra Presencial – Produto não elegível a troca/devolução.'
};

export const WARRANTY_OPTIONS = [
  {
    id: 'xiaomi_device',
    label: 'Xiaomi: Celular / Tablet / Smartwatch (90 dias)',
    text: 'Garantia: Aparelho 90 dias contra defeitos de fabricação, desde que o produto não apresente marcas de mal uso como: Quebra, trincado, mancha, riscos em excesso, oxidação, abertura por terceiros, descarga elétrica, bloqueio por senha pessoal definida pelo próprio usuário, entre outros mal feitos ao produto que se caracterizem como tal. Danos e bugs ao sistema operacional e apps não são cobertos por garantia. Garantia não se aplica a demais acessórios inclusos/adquirido'
  },
  {
    id: 'xiaomi_acc',
    label: 'Xiaomi: Fone / Acessórios (30 dias)',
    text: 'Garantia: Aparelho 30 dias contra defeitos de fabricação, desde que o produto não apresente marcas de mal uso como: Quebra, trincado, mancha, riscos em excesso, oxidação, abertura por terceiros, descarga elétrica, bloqueio por senha pessoal definida pelo próprio usuário, entre outros mal feitos ao produto que se caracterizem como tal. Danos e bugs ao sistema operacional e apps não são cobertos por garantia. Garantia não se aplica a demais acessórios inclusos/adquirido'
  },
  {
    id: 'realme_device',
    label: 'Realme: Celular (1 Ano Fabricante)',
    text: 'Garantia: 1 ANO PELO FABRICANTE, atraves do 0800-891-2707 ou 11 97509-9080 desde que o aparelho não apresente marcas de mal uso. Danos e bugs ao sistema operacional e apps não são cobertos por garantia.'
  },
  {
    id: 'realme_acc',
    label: 'Realme: Fone (180 dias Fabricante)',
    text: 'Garantia: 180 dias PELO FABRICANTE, atraves do 0800-891-2707 ou 11 97509-9080 desde que o aparelho não apresente marcas de mal uso. Danos e bugs ao sistema operacional e apps não são cobertos por garantia.'
  }
];

export const DEFAULT_PRODUCTS: ProductModel[] = [
  // Linha Redmi
  { id: 'r1', category: 'LINHA REDMI', name: 'Redmi A5 64GB 3GB' },
  { id: 'r2', category: 'LINHA REDMI', name: 'Redmi A5 128GB 4GB' },
  { id: 'r3', category: 'LINHA REDMI', name: 'Redmi 15C 128GB 4GB' },
  { id: 'r4', category: 'LINHA REDMI', name: 'Redmi 15C 256GB 4GB' },
  { id: 'r5', category: 'LINHA REDMI', name: 'Redmi 15C 256GB 8GB' },
  { id: 'r6', category: 'LINHA REDMI', name: 'Redmi 15 128GB 6GB' },
  { id: 'r7', category: 'LINHA REDMI', name: 'Redmi 15 256GB 8GB' },

  // Linha Redmi Note
  { id: 'rn1', category: 'LINHA REDMI NOTE', name: 'Redmi Note 14 128GB 6GB' },
  { id: 'rn2', category: 'LINHA REDMI NOTE', name: 'Redmi Note 14 256GB 8GB' },
  { id: 'rn3', category: 'LINHA REDMI NOTE', name: 'Redmi Note 14 5G 256GB 8GB' },
  { id: 'rn4', category: 'LINHA REDMI NOTE', name: 'Redmi Note 14 5G 512GB 12GB' },
  { id: 'rn5', category: 'LINHA REDMI NOTE', name: 'Redmi Note 14s 256GB 8GB' },
  { id: 'rn6', category: 'LINHA REDMI NOTE', name: 'Redmi Note 14s 512GB 12GB' },
  { id: 'rn7', category: 'LINHA REDMI NOTE', name: 'Redmi Note 14 PRO 256GB 8GB' },
  { id: 'rn8', category: 'LINHA REDMI NOTE', name: 'Redmi Note 14 PRO 512GB 12GB' },
  { id: 'rn9', category: 'LINHA REDMI NOTE', name: 'Redmi Note 14 PRO 5G 256GB 8GB' },
  { id: 'rn10', category: 'LINHA REDMI NOTE', name: 'Redmi Note 14 PRO 5G 512GB 12GB' },
  { id: 'rn11', category: 'LINHA REDMI NOTE', name: 'Redmi Note 14 Plus PRO 5G 256GB 8GB' },
  { id: 'rn12', category: 'LINHA REDMI NOTE', name: 'Redmi Note 14 PRO Plus 5G 512GB 12GB' },

  // Linha Mi
  { id: 'm1', category: 'LINHA MI', name: 'Xiaomi 14T 5G 512GB 12GB' },
  { id: 'm2', category: 'LINHA MI', name: 'Xiaomi 15T 5G 512GB 12GB' },
  { id: 'm3', category: 'LINHA MI', name: 'Xiaomi 14T PRO 5G 512GB 12GB' },
];

export const CATEGORIES = ['LINHA REDMI', 'LINHA REDMI NOTE', 'LINHA MI', 'OUTROS'];