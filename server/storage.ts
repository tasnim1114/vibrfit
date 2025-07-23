import {
  users,
  products,
  cartItems,
  wishlist,
  orders,
  orderItems,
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
import { db } from "./db";
import { eq, and, desc, asc, ilike, sql, count, sum } from "drizzle-orm";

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

export class DatabaseStorage implements IStorage {
  // User operations (mandatory for Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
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
    let whereConditions = [eq(products.isActive, true)];

    if (filters?.category) {
      whereConditions.push(eq(products.category, filters.category));
    }

    if (filters?.search) {
      whereConditions.push(ilike(products.title, `%${filters.search}%`));
    }

    let orderByClause;
    switch (filters?.sortBy) {
      case "price_asc":
        orderByClause = asc(products.price);
        break;
      case "price_desc":
        orderByClause = desc(products.price);
        break;
      case "newest":
        orderByClause = desc(products.createdAt);
        break;
      default:
        orderByClause = desc(products.createdAt);
    }

    let result = await db
      .select()
      .from(products)
      .where(and(...whereConditions))
      .orderBy(orderByClause);

    // Apply fashion mode filtering in application layer
    if (filters?.fashionModes && filters.fashionModes.length > 0) {
      result = result.filter(product => {
        const productModes = product.fashionModes || [];
        return filters.fashionModes!.some(mode => productModes.includes(mode));
      });
    }

    // Apply price range filtering in application layer
    if (filters?.priceRange) {
      result = result.filter(product => {
        const price = parseFloat(product.price);
        return price >= filters.priceRange!.min && price <= filters.priceRange!.max;
      });
    }

    return result;
  }

  async getProduct(id: number): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.id, id));
    return product;
  }

  async createProduct(product: InsertProduct): Promise<Product> {
    const [newProduct] = await db.insert(products).values(product).returning();
    return newProduct;
  }

  async updateProduct(id: number, product: Partial<InsertProduct>): Promise<Product> {
    const [updatedProduct] = await db
      .update(products)
      .set({ ...product, updatedAt: new Date() })
      .where(eq(products.id, id))
      .returning();
    return updatedProduct;
  }

  async deleteProduct(id: number): Promise<void> {
    await db.update(products).set({ isActive: false }).where(eq(products.id, id));
  }

  // Cart operations
  async getCartItems(userId: string): Promise<(CartItem & { product: Product })[]> {
    const result = await db
      .select()
      .from(cartItems)
      .leftJoin(products, eq(cartItems.productId, products.id))
      .where(eq(cartItems.userId, userId));
    
    return result.map(row => ({
      ...row.cart_items,
      product: row.products!
    }));
  }

  async addToCart(item: InsertCartItem): Promise<CartItem> {
    const [cartItem] = await db
      .insert(cartItems)
      .values(item)
      .onConflictDoUpdate({
        target: [cartItems.userId, cartItems.productId, cartItems.size],
        set: {
          quantity: sql`${cartItems.quantity} + ${item.quantity}`,
        },
      })
      .returning();
    return cartItem;
  }

  async updateCartItem(id: number, quantity: number): Promise<CartItem> {
    const [cartItem] = await db
      .update(cartItems)
      .set({ quantity })
      .where(eq(cartItems.id, id))
      .returning();
    return cartItem;
  }

  async removeFromCart(id: number): Promise<void> {
    await db.delete(cartItems).where(eq(cartItems.id, id));
  }

  async clearCart(userId: string): Promise<void> {
    await db.delete(cartItems).where(eq(cartItems.userId, userId));
  }

  // Wishlist operations
  async getWishlist(userId: string): Promise<(Wishlist & { product: Product })[]> {
    const result = await db
      .select()
      .from(wishlist)
      .leftJoin(products, eq(wishlist.productId, products.id))
      .where(eq(wishlist.userId, userId));
    
    return result.map(row => ({
      ...row.wishlist,
      product: row.products!
    }));
  }

  async addToWishlist(userId: string, productId: number): Promise<Wishlist> {
    const [wishlistItem] = await db
      .insert(wishlist)
      .values({ userId, productId })
      .onConflictDoNothing()
      .returning();
    return wishlistItem;
  }

  async removeFromWishlist(userId: string, productId: number): Promise<void> {
    await db
      .delete(wishlist)
      .where(and(eq(wishlist.userId, userId), eq(wishlist.productId, productId)));
  }

  async isInWishlist(userId: string, productId: number): Promise<boolean> {
    const [item] = await db
      .select()
      .from(wishlist)
      .where(and(eq(wishlist.userId, userId), eq(wishlist.productId, productId)));
    return !!item;
  }

  // Order operations
  async createOrder(order: InsertOrder, items: InsertOrderItem[]): Promise<Order> {
    return await db.transaction(async (tx) => {
      const [newOrder] = await tx.insert(orders).values(order).returning();
      
      const orderItemsWithOrderId = items.map(item => ({
        ...item,
        orderId: newOrder.id,
      }));
      
      await tx.insert(orderItems).values(orderItemsWithOrderId);
      
      return newOrder;
    });
  }

  async getOrders(userId?: string): Promise<(Order & { orderItems: (OrderItem & { product: Product })[] })[]> {
    let query = db.select().from(orders);
    
    if (userId) {
      query = query.where(eq(orders.userId, userId));
    }
    
    const ordersList = await query.orderBy(desc(orders.createdAt));
    
    const ordersWithItems = await Promise.all(
      ordersList.map(async (order) => {
        const items = await db
          .select()
          .from(orderItems)
          .leftJoin(products, eq(orderItems.productId, products.id))
          .where(eq(orderItems.orderId, order.id));
        
        return {
          ...order,
          orderItems: items.map(row => ({
            ...row.order_items,
            product: row.products!
          })),
        };
      })
    );
    
    return ordersWithItems;
  }

  async getOrder(id: number, userId?: string): Promise<(Order & { orderItems: (OrderItem & { product: Product })[] }) | undefined> {
    let conditions = [eq(orders.id, id)];
    
    if (userId) {
      conditions.push(eq(orders.userId, userId));
    }
    
    const [order] = await db.select().from(orders).where(and(...conditions));
    
    if (!order) return undefined;
    
    const items = await db
      .select()
      .from(orderItems)
      .leftJoin(products, eq(orderItems.productId, products.id))
      .where(eq(orderItems.orderId, order.id));
    
    return {
      ...order,
      orderItems: items.map(row => ({
        ...row.order_items,
        product: row.products!
      })),
    };
  }

  async updateOrderStatus(id: number, status: string): Promise<Order> {
    const [updatedOrder] = await db
      .update(orders)
      .set({ status, updatedAt: new Date() })
      .where(eq(orders.id, id))
      .returning();
    return updatedOrder;
  }

  // Admin operations
  async getStats(): Promise<{
    totalOrders: number;
    revenue: string;
    totalProducts: number;
    totalUsers: number;
  }> {
    const [orderStats] = await db
      .select({
        totalOrders: count(orders.id),
        revenue: sum(orders.total),
      })
      .from(orders);
    
    const [productStats] = await db
      .select({
        totalProducts: count(products.id),
      })
      .from(products)
      .where(eq(products.isActive, true));
    
    const [userStats] = await db
      .select({
        totalUsers: count(users.id),
      })
      .from(users);

    return {
      totalOrders: orderStats?.totalOrders || 0,
      revenue: orderStats?.revenue || "0",
      totalProducts: productStats?.totalProducts || 0,
      totalUsers: userStats?.totalUsers || 0,
    };
  }
}

// Switch to memory storage temporarily due to database connection issues
import { MemStorage } from "./memStorage";
export const storage = new MemStorage();