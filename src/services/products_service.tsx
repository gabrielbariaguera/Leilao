import { Product } from '../models/Product';
import api from './api';

type ApiProduct = {
  id: number | string;
  user_id?: number | string;
  title: string;
  description: string | null;
  initial_price: number | string;
  current_price?: number | string | null;
  expiration_date: string;
  image_url?: string | null;
  status?: string;
};

type ApiBid = {
  id: number | string;
  amount: number | string;
  created_at: string;
  product_id: number | string;
  title: string;
  description: string | null;
  initial_price: number | string;
  current_price?: number | string | null;
  expiration_date: string;
  image_url?: string | null;
  status?: string;
  user_id?: number | string;
};

export type UserBid = {
  id: string;
  amount: number;
  createdAt: string;
  product: Product;
};

const toFrontendProduct = (product: ApiProduct): Product => ({
  id: String(product.id),
  ownerId: product.user_id !== undefined ? String(product.user_id) : undefined,
  title: product.title,
  description: product.description ?? '',
  minimalValue: Number(product.current_price ?? product.initial_price ?? 0),
  currentPrice: product.current_price !== undefined && product.current_price !== null
    ? Number(product.current_price)
    : undefined,
  expireDate: product.expiration_date,
  photos: product.image_url ? [product.image_url] : [],
  status: product.status,
});

const toFrontendBid = (bid: ApiBid): UserBid => ({
  id: String(bid.id),
  amount: Number(bid.amount ?? 0),
  createdAt: bid.created_at,
  product: toFrontendProduct({
    id: bid.product_id,
    user_id: bid.user_id,
    title: bid.title,
    description: bid.description,
    initial_price: bid.initial_price,
    current_price: bid.current_price,
    expiration_date: bid.expiration_date,
    image_url: bid.image_url,
    status: bid.status,
  }),
});

const toApiPayload = (product: Omit<Product, 'id'>) => ({
  title: product.title,
  description: product.description,
  initialPrice: product.minimalValue,
  expirationDate: product.expireDate,
  imageUrl: product.photos?.[0] ?? null,
});

export const productService = {
  async create(product: Omit<Product, 'id'>): Promise<Product> {
    try {
      const response = await api.post('/products', toApiPayload(product));
      return toFrontendProduct(response.data.product);
    } catch (error: any) {
      const message =
        error.response?.data?.error || 'Erro ao criar produto';
      throw new Error(message);
    }
  },

  async getAll(): Promise<Product[]> {
    try {
      const response = await api.get('/products');
      return (response.data.products ?? []).map(toFrontendProduct);
    } catch (error: any) {
      const message =
        error.response?.data?.error || 'Erro ao buscar produtos';
      throw new Error(message);
    }
  },

  async getById(id: string | number): Promise<Product> {
    try {
      const response = await api.get(`/products/${id}`);
      return toFrontendProduct(response.data.product);
    } catch (error: any) {
      const message =
        error.response?.data?.error || 'Erro ao buscar produto';
      throw new Error(message);
    }
  },

  async getMyProducts(): Promise<Product[]> {
    try {
      const response = await api.get('/products/user/my-products');
      return (response.data.products ?? []).map(toFrontendProduct);
    } catch (error: any) {
      const message =
        error.response?.data?.error || 'Erro ao buscar seus produtos';
      throw new Error(message);
    }
  },

  async getMyBids(): Promise<UserBid[]> {
    try {
      const response = await api.get('/products/user/my-bids');
      return (response.data.bids ?? []).map(toFrontendBid);
    } catch (error: any) {
      const message =
        error.response?.data?.error || 'Erro ao buscar seus lances';
      throw new Error(message);
    }
  },

  async update(id: string | number, product: Partial<Product>): Promise<Product> {
    try {
      const response = await api.put(`/products/${id}`, {
        title: product.title,
        description: product.description,
        initialPrice: product.minimalValue,
        expirationDate: product.expireDate,
        imageUrl: product.photos?.[0] ?? null,
      });
      return toFrontendProduct(response.data.product);
    } catch (error: any) {
      const message =
        error.response?.data?.error || 'Erro ao atualizar produto';
      throw new Error(message);
    }
  },

  async delete(id: string | number): Promise<void> {
    try {
      await api.delete(`/products/${id}`);
    } catch (error: any) {
      const message =
        error.response?.data?.error || 'Erro ao deletar produto';
      throw new Error(message);
    }
  },

  async placeBid(id: string | number, amount: number) {
    try {
      const response = await api.post(`/products/${id}/bids`, { amount });
      return toFrontendProduct(response.data.product);
    } catch (error: any) {
      const message =
        error.response?.data?.error || 'Erro ao dar lance';
      throw new Error(message);
    }
  },
};