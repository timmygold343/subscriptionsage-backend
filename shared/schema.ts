import { sql, relations } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, serial, boolean, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users table
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  role: text("role").notNull().default("guest"), // admin, subscriber, guest
  subscriptionStatus: text("subscription_status").default("inactive"), // active, inactive, trial
  subscriptionProvider: text("subscription_provider"), // paystack, paypal
  subscriptionPlan: text("subscription_plan"), // monthly, yearly
  paystackCustomerCode: text("paystack_customer_code"),
  paystackReference: text("paystack_reference"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Templates table
export const templates = pgTable("templates", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  category: text("category").notNull(), // Cards, Buttons, Forms, etc.
  description: text("description").notNull(),
  codeHTML: text("code_html").notNull(),
  codeCSS: text("code_css").notNull(),
  codeJS: text("code_js").notNull().default(""),
  previewImage: text("preview_image"),
  tags: text("tags").array().default(sql`ARRAY[]::text[]`),
  createdBy: integer("created_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Favorites table
export const favorites = pgTable("favorites", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  templateId: integer("template_id").notNull().references(() => templates.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  templates: many(templates),
  favorites: many(favorites),
}));

export const templatesRelations = relations(templates, ({ one, many }) => ({
  creator: one(users, {
    fields: [templates.createdBy],
    references: [users.id],
  }),
  favorites: many(favorites),
}));

export const favoritesRelations = relations(favorites, ({ one }) => ({
  user: one(users, {
    fields: [favorites.userId],
    references: [users.id],
  }),
  template: one(templates, {
    fields: [favorites.templateId],
    references: [templates.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  email: true,
  password: true,
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const insertTemplateSchema = createInsertSchema(templates).omit({
  id: true,
  createdAt: true,
});

export const insertFavoriteSchema = createInsertSchema(favorites).omit({
  id: true,
  createdAt: true,
});

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertTemplate = z.infer<typeof insertTemplateSchema>;
export type Template = typeof templates.$inferSelect;
export type InsertFavorite = z.infer<typeof insertFavoriteSchema>;
export type Favorite = typeof favorites.$inferSelect;

// Categories constant
export const CATEGORIES = [
  "Cards",
  "Buttons", 
  "Forms",
  "Navigation",
  "Modals",
  "Inputs",
  "Loaders",
  "Animations",
] as const;

export type Category = typeof CATEGORIES[number];
