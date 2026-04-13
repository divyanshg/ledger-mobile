export interface Product {
  id: string;
  name: string;
  description?: string;
  price: number;
  image?: string;
  images?: string[];
  createdAt: string; // ISO date string
  updatedAt: string; // ISO date string
}
