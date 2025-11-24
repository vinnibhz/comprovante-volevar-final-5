import { ProductModel, Receipt, ProductItem } from './types';
import { DEFAULT_PRODUCTS } from './constants';

const KEYS = {
  PRODUCTS: 'volevar_products',
  RECEIPTS: 'volevar_receipts',
  SEQUENCE: 'volevar_sequence',
  LOGO: 'volevar_logo',
  SIGNATURE: 'volevar_signature'
};

export const getProducts = (): ProductModel[] => {
  const stored = localStorage.getItem(KEYS.PRODUCTS);
  if (stored) {
    return JSON.parse(stored);
  }
  return DEFAULT_PRODUCTS;
};

export const saveProducts = (products: ProductModel[]) => {
  localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(products));
};

export const getReceipts = (): Receipt[] => {
  const stored = localStorage.getItem(KEYS.RECEIPTS);
  return stored ? JSON.parse(stored) : [];
};

export const saveReceipt = (receipt: Receipt) => {
  const current = getReceipts();
  // Keep only last 30
  const updated = [receipt, ...current].slice(0, 30);
  localStorage.setItem(KEYS.RECEIPTS, JSON.stringify(updated));
};

export const getNextSequenceNumber = (): number => {
  const stored = localStorage.getItem(KEYS.SEQUENCE);
  // Default is 8202 so the next one generated is 8203
  const current = stored ? parseInt(stored, 10) : 8202;
  return current + 1;
};

export const incrementSequenceNumber = () => {
  const next = getNextSequenceNumber();
  localStorage.setItem(KEYS.SEQUENCE, next.toString());
};

export const saveLogo = (base64: string) => {
  localStorage.setItem(KEYS.LOGO, base64);
};

export const getLogo = (): string | null => {
  return localStorage.getItem(KEYS.LOGO);
};

export const saveSignature = (base64: string) => {
  localStorage.setItem(KEYS.SIGNATURE, base64);
};

export const getSignature = (): string | null => {
  return localStorage.getItem(KEYS.SIGNATURE);
};