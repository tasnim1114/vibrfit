import {
  type User,
  type UpsertUser,
  type Product,
  type InsertProduct,
  type CartItem,
  type InsertCartItem,
  type Wishlist,
  type Order,
  type InsertOrder,
  type OrderItem,
  type InsertOrderItem,
} from "@shared/schema";

export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;

  // Product operations
  getProducts(filters?: {
    category?: string;
    fashionModes?: string[];
    search?: string;
    priceRange?: { min: number; max: number };
    sortBy?: "price_asc" | "price_desc" | "newest" | "featured";
  }): Promise<Product[]>;
  getProduct(id: number): Promise<Product | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: number, product: Partial<InsertProduct>): Promise<Product>;
  deleteProduct(id: number): Promise<void>;

  // Cart operations
  getCartItems(userId: string): Promise<(CartItem & { product: Product })[]>;
  addToCart(item: InsertCartItem): Promise<CartItem>;
  updateCartItem(id: number, quantity: number): Promise<CartItem>;
  removeFromCart(id: number): Promise<void>;
  clearCart(userId: string): Promise<void>;

  // Wishlist operations
  getWishlist(userId: string): Promise<(Wishlist & { product: Product })[]>;
  addToWishlist(userId: string, productId: number): Promise<Wishlist>;
  removeFromWishlist(userId: string, productId: number): Promise<void>;
  isInWishlist(userId: string, productId: number): Promise<boolean>;

  // Order operations
  createOrder(order: InsertOrder, items: InsertOrderItem[]): Promise<Order>;
  getOrders(userId?: string): Promise<(Order & { orderItems: (OrderItem & { product: Product })[] })[]>;
  getOrder(id: number, userId?: string): Promise<(Order & { orderItems: (OrderItem & { product: Product })[] }) | undefined>;
  updateOrderStatus(id: number, status: string): Promise<Order>;

  // Admin operations
  getStats(): Promise<{
    totalOrders: number;
    revenue: string;
    totalProducts: number;
    totalUsers: number;
  }>;
}

export class MemStorage implements IStorage {
  private users = new Map<string, User>();
  private products = new Map<number, Product>();
  private cartItems = new Map<number, CartItem>();
  private wishlistItems = new Map<string, Wishlist>();
  private orders = new Map<number, Order>();
  private orderItems = new Map<number, OrderItem>();
  private nextId = 1;

  constructor() {
    this.seedProducts();
  }

  private seedProducts() {
    const sampleProducts: Product[] = [
      {
        id: 1,
        title: "Elegant Evening Dress",
        description: "A stunning black evening dress perfect for formal occasions and romantic dinners",
        price: "89.99",
        originalPrice: "120.00",
        category: "dresses",
        imageUrl: "https://images.unsplash.com/photo-1566479179817-c08de05e1ba8?w=500&q=80",
        stock: 15,
        sizes: ["S", "M", "L", "XL"],
        fashionModes: ["formal", "romantic", "classic"],
        sku: "DRESS001",
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 2,
        title: "Casual Summer Dress",
        description: "Light and breezy cotton dress ideal for casual outings and chill vibes",
        price: "45.99",
        originalPrice: "65.00",
        category: "dresses",
        imageUrl: "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=500&q=80",
        stock: 25,
        sizes: ["XS", "S", "M", "L"],
        fashionModes: ["casual", "chill", "minimal"],
        sku: "DRESS002",
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 3,
        title: "Vintage Floral Dress",
        description: "Retro-inspired floral print dress that brings back classic vintage charm",
        price: "67.99",
        originalPrice: "85.00",
        category: "dresses",
        imageUrl: "https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?w=500&q=80",
        stock: 12,
        sizes: ["S", "M", "L"],
        fashionModes: ["vintage", "retro", "romantic"],
        sku: "DRESS003",
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 4,
        title: "Bold Statement Dress",
        description: "Make a confident statement with this eye-catching dress in vibrant colors",
        price: "75.99",
        originalPrice: "95.00",
        category: "dresses",
        imageUrl: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=500&q=80",
        stock: 8,
        sizes: ["M", "L", "XL"],
        fashionModes: ["bold", "confident", "formal"],
        sku: "DRESS004",
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 5,
        title: "Luxury Matte Lipstick Set",
        description: "Premium collection of matte lipsticks in classic and bold shades",
        price: "34.99",
        originalPrice: "49.99",
        category: "makeup",
        imageUrl: "https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=500&q=80",
        stock: 50,
        sizes: ["One Size"],
        fashionModes: ["classic", "bold", "confident"],
        sku: "MAKEUP001",
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 6,
        title: "Natural Glow Foundation",
        description: "Lightweight foundation for a natural, minimal makeup look",
        price: "28.99",
        originalPrice: "35.00",
        category: "makeup",
        imageUrl: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=500&q=80",
        stock: 30,
        sizes: ["Light", "Medium", "Dark"],
        fashionModes: ["minimal", "casual", "chill"],
        sku: "MAKEUP002",
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 7,
        title: "Vintage Eye Shadow Palette",
        description: "Retro-inspired eyeshadow colors perfect for vintage and romantic looks",
        price: "42.99",
        originalPrice: "55.00",
        category: "makeup",
        imageUrl: "https://images.unsplash.com/photo-1583241800092-9fb010b42e44?w=500&q=80",
        stock: 20,
        sizes: ["One Size"],
        fashionModes: ["vintage", "retro", "romantic"],
        sku: "MAKEUP003",
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 8,
        title: "Classic Leather Watch",
        description: "Timeless leather strap watch that complements any formal or classic outfit",
        price: "159.99",
        originalPrice: "220.00",
        category: "watches",
        imageUrl: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=500&q=80",
        stock: 18,
        sizes: ["One Size"],
        fashionModes: ["classic", "formal", "confident"],
        sku: "WATCH001",
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 9,
        title: "Minimalist Steel Watch",
        description: "Clean, modern design perfect for minimal and casual styling",
        price: "89.99",
        originalPrice: "120.00",
        category: "watches",
        imageUrl: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&q=80",
        stock: 22,
        sizes: ["One Size"],
        fashionModes: ["minimal", "casual", "chill"],
        sku: "WATCH002",
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 10,
        title: "Vintage Gold Watch",
        description: "Elegant vintage-style timepiece with retro charm and romantic appeal",
        price: "199.99",
        originalPrice: "250.00",
        category: "watches",
        imageUrl: "https://images.unsplash.com/photo-1547996160-81dfa63595aa?w=500&q=80",
        stock: 10,
        sizes: ["One Size"],
        fashionModes: ["vintage", "retro", "romantic"],
        sku: "WATCH003",
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 11,
        title: "Casual Canvas Sneakers",
        description: "Comfortable everyday sneakers perfect for chill and casual looks",
        price: "65.99",
        originalPrice: "85.00",
        category: "shoes",
        imageUrl: "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=500&q=80",
        stock: 35,
        sizes: ["7", "8", "9", "10", "11"],
        fashionModes: ["casual", "chill", "minimal"],
        sku: "SHOES001",
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 12,
        title: "Classic High Heels",
        description: "Elegant black heels ideal for formal events and confident styling",
        price: "95.99",
        originalPrice: "125.00",
        category: "shoes",
        imageUrl: "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=500&q=80",
        stock: 15,
        sizes: ["6", "7", "8", "9", "10"],
        fashionModes: ["formal", "classic", "confident"],
        sku: "SHOES002",
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 13,
        title: "Vintage Leather Boots",
        description: "Retro-style ankle boots that add vintage flair to any outfit",
        price: "125.99",
        originalPrice: "160.00",
        category: "shoes",
        imageUrl: "https://images.unsplash.com/photo-1544966503-7cc5ac882d5f?w=500&q=80",
        stock: 12,
        sizes: ["6", "7", "8", "9"],
        fashionModes: ["vintage", "retro", "bold"],
        sku: "SHOES003",
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 14,
        title: "Bold Platform Sandals",
        description: "Make a statement with these eye-catching platform sandals",
        price: "78.99",
        originalPrice: "95.00",
        category: "shoes",
        imageUrl: "https://images.unsplash.com/photo-1535043934128-cf0b28d52f95?w=500&q=80",
        stock: 18,
        sizes: ["6", "7", "8", "9", "10"],
        fashionModes: ["bold", "confident", "casual"],
        sku: "SHOES004",
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    sampleProducts.forEach(product => {
      this.products.set(product.id, product);
    });
    this.nextId = 15;
  }

  // User operations
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const existingUser = this.users.get(userData.id);
    const user: User = {
      ...userData,
      createdAt: existingUser?.createdAt || new Date(),
      updatedAt: new Date(),
    };
    this.users.set(userData.id, user);
    return user;
  }

  // Product operations
  async getProducts(filters?: {
    category?: string;
    fashionModes?: string[];
    search?: string;
    priceRange?: { min: number; max: number };
    sortBy?: "price_asc" | "price_desc" | "newest" | "featured";
  }): Promise<Product[]> {
    let result = Array.from(this.products.values()).filter(p => p.isActive);

    if (filters?.category) {
      result = result.filter(p => p.category === filters.category);
    }

    if (filters?.search) {
      const searchLower = filters.search.toLowerCase();
      result = result.filter(p => 
        p.title.toLowerCase().includes(searchLower) ||
        p.description?.toLowerCase().includes(searchLower)
      );
    }

    if (filters?.fashionModes && filters.fashionModes.length > 0) {
      result = result.filter(p => {
        const productModes = p.fashionModes || [];
        return filters.fashionModes!.some(mode => productModes.includes(mode));
      });
    }

    if (filters?.priceRange) {
      result = result.filter(p => {
        const price = parseFloat(p.price);
        return price >= filters.priceRange!.min && price <= filters.priceRange!.max;
      });
    }

    switch (filters?.sortBy) {
      case "price_asc":
        result.sort((a, b) => parseFloat(a.price) - parseFloat(b.price));
        break;
      case "price_desc":
        result.sort((a, b) => parseFloat(b.price) - parseFloat(a.price));
        break;
      case "newest":
        result.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
        break;
      default:
        result.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    }

    return result;
  }

  async getProduct(id: number): Promise<Product | undefined> {
    return this.products.get(id);
  }

  async createProduct(product: InsertProduct): Promise<Product> {
    const newProduct: Product = {
      ...product,
      id: this.nextId++,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.products.set(newProduct.id, newProduct);
    return newProduct;
  }

  async updateProduct(id: number, product: Partial<InsertProduct>): Promise<Product> {
    const existing = this.products.get(id);
    if (!existing) throw new Error("Product not found");
    
    const updated: Product = {
      ...existing,
      ...product,
      updatedAt: new Date(),
    };
    this.products.set(id, updated);
    return updated;
  }

  async deleteProduct(id: number): Promise<void> {
    const existing = this.products.get(id);
    if (existing) {
      this.products.set(id, { ...existing, isActive: false });
    }
  }

  // Cart operations
  async getCartItems(userId: string): Promise<(CartItem & { product: Product })[]> {
    const userCartItems = Array.from(this.cartItems.values())
      .filter(item => item.userId === userId);
    
    return userCartItems.map(item => {
      const product = this.products.get(item.productId);
      if (!product) throw new Error("Product not found");
      return { ...item, product };
    });
  }

  async addToCart(item: InsertCartItem): Promise<CartItem> {
    const existingItem = Array.from(this.cartItems.values())
      .find(ci => ci.userId === item.userId && ci.productId === item.productId && ci.size === item.size);
    
    if (existingItem) {
      existingItem.quantity = (existingItem.quantity || 0) + (item.quantity || 1);
      return existingItem;
    }

    const cartItem: CartItem = {
      ...item,
      id: this.nextId++,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.cartItems.set(cartItem.id, cartItem);
    return cartItem;
  }

  async updateCartItem(id: number, quantity: number): Promise<CartItem> {
    const item = this.cartItems.get(id);
    if (!item) throw new Error("Cart item not found");
    
    item.quantity = quantity;
    item.updatedAt = new Date();
    return item;
  }

  async removeFromCart(id: number): Promise<void> {
    this.cartItems.delete(id);
  }

  async clearCart(userId: string): Promise<void> {
    const userCartItems = Array.from(this.cartItems.entries())
      .filter(([_, item]) => item.userId === userId);
    
    userCartItems.forEach(([id]) => this.cartItems.delete(id));
  }

  // Wishlist operations
  async getWishlist(userId: string): Promise<(Wishlist & { product: Product })[]> {
    const userWishlist = Array.from(this.wishlistItems.values())
      .filter(item => item.userId === userId);
    
    return userWishlist.map(item => {
      const product = this.products.get(item.productId);
      if (!product) throw new Error("Product not found");
      return { ...item, product };
    });
  }

  async addToWishlist(userId: string, productId: number): Promise<Wishlist> {
    const key = `${userId}-${productId}`;
    const existing = this.wishlistItems.get(key);
    
    if (existing) return existing;

    const wishlistItem: Wishlist = {
      id: this.nextId++,
      userId,
      productId,
      createdAt: new Date(),
    };
    this.wishlistItems.set(key, wishlistItem);
    return wishlistItem;
  }

  async removeFromWishlist(userId: string, productId: number): Promise<void> {
    const key = `${userId}-${productId}`;
    this.wishlistItems.delete(key);
  }

  async isInWishlist(userId: string, productId: number): Promise<boolean> {
    const key = `${userId}-${productId}`;
    return this.wishlistItems.has(key);
  }

  // Order operations
  async createOrder(order: InsertOrder, items: InsertOrderItem[]): Promise<Order> {
    const newOrder: Order = {
      ...order,
      id: this.nextId++,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.orders.set(newOrder.id, newOrder);

    items.forEach(item => {
      const orderItem: OrderItem = {
        ...item,
        id: this.nextId++,
        orderId: newOrder.id,
        createdAt: new Date(),
      };
      this.orderItems.set(orderItem.id, orderItem);
    });

    return newOrder;
  }

  async getOrders(userId?: string): Promise<(Order & { orderItems: (OrderItem & { product: Product })[] })[]> {
    let ordersList = Array.from(this.orders.values());
    
    if (userId) {
      ordersList = ordersList.filter(order => order.userId === userId);
    }
    
    return ordersList.map(order => {
      const items = Array.from(this.orderItems.values())
        .filter(item => item.orderId === order.id)
        .map(item => {
          const product = this.products.get(item.productId);
          if (!product) throw new Error("Product not found");
          return { ...item, product };
        });
      
      return { ...order, orderItems: items };
    });
  }

  async getOrder(id: number, userId?: string): Promise<(Order & { orderItems: (OrderItem & { product: Product })[] }) | undefined> {
    const order = this.orders.get(id);
    if (!order || (userId && order.userId !== userId)) return undefined;
    
    const items = Array.from(this.orderItems.values())
      .filter(item => item.orderId === order.id)
      .map(item => {
        const product = this.products.get(item.productId);
        if (!product) throw new Error("Product not found");
        return { ...item, product };
      });
    
    return { ...order, orderItems: items };
  }

  async updateOrderStatus(id: number, status: string): Promise<Order> {
    const order = this.orders.get(id);
    if (!order) throw new Error("Order not found");
    
    order.status = status;
    order.updatedAt = new Date();
    return order;
  }

  // Admin operations
  async getStats(): Promise<{
    totalOrders: number;
    revenue: string;
    totalProducts: number;
    totalUsers: number;
  }> {
    const totalOrders = this.orders.size;
    const revenue = Array.from(this.orders.values())
      .reduce((sum, order) => sum + parseFloat(order.total), 0)
      .toFixed(2);
    const totalProducts = Array.from(this.products.values()).filter(p => p.isActive).length;
    const totalUsers = this.users.size;

    return { totalOrders, revenue, totalProducts, totalUsers };
  }
}

export const storage = new MemStorage();