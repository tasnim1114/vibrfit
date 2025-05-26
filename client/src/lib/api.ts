import { apiRequest } from "@/lib/queryClient";
import type { Product, InsertProduct, CartItem, Order } from "@shared/schema";

// Product API
export const productsApi = {
  getAll: (filters?: {
    category?: string;
    fashionModes?: string[];
    search?: string;
    priceMin?: number;
    priceMax?: number;
    sortBy?: "price_asc" | "price_desc" | "newest" | "featured";
  }) => {
    const params = new URLSearchParams();
    if (filters?.category) params.append('category', filters.category);
    if (filters?.fashionModes?.length) params.append('fashionModes', filters.fashionModes.join(','));
    if (filters?.search) params.append('search', filters.search);
    if (filters?.priceMin) params.append('priceMin', filters.priceMin.toString());
    if (filters?.priceMax) params.append('priceMax', filters.priceMax.toString());
    if (filters?.sortBy) params.append('sortBy', filters.sortBy);
    
    return fetch(`/api/products?${params.toString()}`, {
      credentials: 'include'
    }).then(res => res.json()) as Promise<Product[]>;
  },

  getById: (id: number) => 
    fetch(`/api/products/${id}`, {
      credentials: 'include'
    }).then(res => res.json()) as Promise<Product>,

  create: (product: InsertProduct) =>
    apiRequest("POST", "/api/admin/products", product).then(res => res.json()) as Promise<Product>,

  update: (id: number, product: Partial<InsertProduct>) =>
    apiRequest("PUT", `/api/admin/products/${id}`, product).then(res => res.json()) as Promise<Product>,

  delete: (id: number) =>
    apiRequest("DELETE", `/api/admin/products/${id}`).then(res => res.json()),
};

// Cart API
export const cartApi = {
  getItems: () =>
    fetch("/api/cart", { credentials: 'include' }).then(res => res.json()) as Promise<(CartItem & { product: Product })[]>,

  add: (item: { productId: number; quantity: number; size?: string }) =>
    apiRequest("POST", "/api/cart", item).then(res => res.json()) as Promise<CartItem>,

  update: (id: number, quantity: number) =>
    apiRequest("PUT", `/api/cart/${id}`, { quantity }).then(res => res.json()) as Promise<CartItem>,

  remove: (id: number) =>
    apiRequest("DELETE", `/api/cart/${id}`).then(res => res.json()),

  clear: () =>
    apiRequest("DELETE", "/api/cart").then(res => res.json()),
};

// Wishlist API
export const wishlistApi = {
  getItems: () =>
    fetch("/api/wishlist", { credentials: 'include' }).then(res => res.json()),

  add: (productId: number) =>
    apiRequest("POST", `/api/wishlist/${productId}`).then(res => res.json()),

  remove: (productId: number) =>
    apiRequest("DELETE", `/api/wishlist/${productId}`).then(res => res.json()),

  check: (productId: number) =>
    fetch(`/api/wishlist/check/${productId}`, { credentials: 'include' }).then(res => res.json()) as Promise<{ isInWishlist: boolean }>,
};

// Orders API
export const ordersApi = {
  create: (orderData: {
    shippingInfo: any;
    paymentMethod: string;
    items: any[];
  }) =>
    apiRequest("POST", "/api/orders", orderData).then(res => res.json()) as Promise<Order>,

  getAll: () =>
    fetch("/api/orders", { credentials: 'include' }).then(res => res.json()),

  getById: (id: number) =>
    fetch(`/api/orders/${id}`, { credentials: 'include' }).then(res => res.json()),
};

// Admin API
export const adminApi = {
  getOrders: () =>
    fetch("/api/admin/orders", { credentials: 'include' }).then(res => res.json()),

  updateOrderStatus: (id: number, status: string) =>
    apiRequest("PUT", `/api/admin/orders/${id}/status`, { status }).then(res => res.json()),

  getStats: () =>
    fetch("/api/admin/stats", { credentials: 'include' }).then(res => res.json()) as Promise<{
      totalOrders: number;
      revenue: string;
      totalProducts: number;
      totalUsers: number;
    }>,
};
