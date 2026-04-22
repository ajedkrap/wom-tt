import axios from 'axios';
import fetcher from './fetcher';
import { SessionExpiredError } from './error';

export type Product = {
  id: number;
  title: string;
  description: string;
  price: number;
  thumbnail: string;
  category: string;
  rating: number;
  stock: number;
  brand?: string;
  images?: string[];
};


function toMessage(e: unknown): string {
  if (axios.isAxiosError(e)) {
    if (e.code === 'ECONNABORTED') return 'Request timed out. Check your connection.';
    if (!e.response) return 'Network error. Check your connection.';
    const status = e.response.status;
    if (status === 401) return 'Session expired. Please sign in again.';
    if (status >= 500) return 'Server error. Try again in a moment.';
    return `Request failed (${status}).`;
  }
  if (e instanceof Error) return e.message;
  return 'Something went wrong.';
}

export async function getProducts(): Promise<Product[]> {
  try {
    const { data } = await fetcher.get<{ products: Product[] }>('/products?limit=30');
    return data.products;
  } catch (e) {
    if (e instanceof SessionExpiredError) throw e;
    throw new Error(toMessage(e));
  }
}

export async function getProduct(id: number): Promise<Product> {
  try {
    const { data } = await fetcher.get<Product>(`/products/${id}`);
    return data;
  } catch (e) {
    if (e instanceof SessionExpiredError) throw e;
    throw new Error(toMessage(e));
  }
}
