// Drizzle ORM database integration - javascript_database blueprint
import { type User, type InsertUser, type Template, type InsertTemplate, type Favorite, type InsertFavorite, users, templates, favorites } from "@shared/schema";
import { db } from "./db";
import { eq, and, sql } from "drizzle-orm";

export interface IStorage {
  // User methods
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserSubscription(id: number, subscriptionData: {
    subscriptionStatus: string;
    subscriptionProvider?: string;
    subscriptionPlan?: string;
    paystackCustomerCode?: string;
    paystackReference?: string;
  }): Promise<User>;
  
  // Template methods
  getAllTemplates(): Promise<Template[]>;
  getTemplate(id: number): Promise<Template | undefined>;
  getTemplatesByCategory(category: string): Promise<Template[]>;
  createTemplate(template: InsertTemplate): Promise<Template>;
  deleteTemplate(id: number): Promise<boolean>;
  
  // Favorite methods
  getUserFavorites(userId: number): Promise<Template[]>;
  addFavorite(favorite: InsertFavorite): Promise<Favorite>;
  removeFavorite(userId: number, templateId: number): Promise<boolean>;
  
  // Stats methods
  getAdminStats(): Promise<{ users: number; subscribers: number; revenue: number }>;
}

export class DatabaseStorage implements IStorage {
  // User methods
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values({
        ...insertUser,
        role: "guest",
        subscriptionStatus: "inactive",
      })
      .returning();
    return user;
  }

  async updateUserSubscription(id: number, subscriptionData: {
    subscriptionStatus: string;
    subscriptionProvider?: string;
    subscriptionPlan?: string;
    paystackCustomerCode?: string;
    paystackReference?: string;
  }): Promise<User> {
    const [user] = await db
      .update(users)
      .set(subscriptionData)
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  // Template methods
  async getAllTemplates(): Promise<Template[]> {
    return await db.select().from(templates);
  }

  async getTemplate(id: number): Promise<Template | undefined> {
    const [template] = await db.select().from(templates).where(eq(templates.id, id));
    return template || undefined;
  }

  async getTemplatesByCategory(category: string): Promise<Template[]> {
    return await db.select().from(templates).where(eq(templates.category, category));
  }

  async createTemplate(insertTemplate: InsertTemplate): Promise<Template> {
    const [template] = await db
      .insert(templates)
      .values(insertTemplate)
      .returning();
    return template;
  }

  async deleteTemplate(id: number): Promise<boolean> {
    const result = await db.delete(templates).where(eq(templates.id, id));
    return result.rowCount ? result.rowCount > 0 : false;
  }

  // Favorite methods
  async getUserFavorites(userId: number): Promise<Template[]> {
    const userFavorites = await db
      .select({ template: templates })
      .from(favorites)
      .innerJoin(templates, eq(favorites.templateId, templates.id))
      .where(eq(favorites.userId, userId));
    
    return userFavorites.map(f => f.template);
  }

  async addFavorite(insertFavorite: InsertFavorite): Promise<Favorite> {
    const [favorite] = await db
      .insert(favorites)
      .values(insertFavorite)
      .returning();
    return favorite;
  }

  async removeFavorite(userId: number, templateId: number): Promise<boolean> {
    const result = await db
      .delete(favorites)
      .where(and(
        eq(favorites.userId, userId),
        eq(favorites.templateId, templateId)
      ));
    return result.rowCount ? result.rowCount > 0 : false;
  }

  // Stats methods
  async getAdminStats(): Promise<{ users: number; subscribers: number; revenue: number }> {
    const [userCount] = await db.select({ count: sql<number>`count(*)::int` }).from(users);
    const [subscriberCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(users)
      .where(eq(users.subscriptionStatus, "active"));
    
    const allSubscribers = await db
      .select({ subscriptionPlan: users.subscriptionPlan })
      .from(users)
      .where(eq(users.subscriptionStatus, "active"));
    
    const revenue = allSubscribers.reduce((sum, user) => {
      const monthlyPrice = user.subscriptionPlan === "yearly" ? 79 / 12 : 9;
      return sum + monthlyPrice;
    }, 0);

    return {
      users: userCount.count,
      subscribers: subscriberCount.count,
      revenue: Math.round(revenue),
    };
  }
}

export const storage = new DatabaseStorage();
