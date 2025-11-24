export enum PaymentMethod {
  PIX = 'PIX',
  DINHEIRO = 'Dinheiro',
  DEBITO = 'Cartão Débito',
  CREDITO_1X = 'Crédito 1x',
  CREDITO_PARCELADO = 'Crédito Parcelado',
  PRAZO = 'A Prazo'
}

export interface ProductModel {
  id: string;
  category: string;
  name: string;
}

export interface ProductItem {
  name: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  imei1?: string;
  imei2?: string;
  serial?: string;
  isPhone: boolean;
}

export interface Customer {
  name: string;
  phone: string;
  address: {
    street: string;
    number: string;
    complement?: string;
    district: string;
    city: string;
    state: string;
    zip: string;
  };
}

export interface Receipt {
  id: string;
  sequenceNumber: number;
  date: string; // ISO string
  customer: Customer;
  items: ProductItem[];
  paymentMethod: string;
  sellerName: string;
  totalAmount: number;
  warrantyText: string;
}

export interface StoreInfo {
  name: string;
  cnpj: string;
  instagram: string;
  site: string;
  email: string;
  whatsapp: string;
  headerText: string;
  obsFixed: string;
  // warrantyText removed from global store info as it is now per-receipt
}