import type { Express } from "express";
import { createServer, type Server } from "http";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { storage } from "./storage";
import { insertUserSchema, loginSchema, insertTemplateSchema } from "@shared/schema";
import type { User } from "@shared/schema";
import { createPaypalOrder, capturePaypalOrder, loadPaypalDefault } from "./paypal";

const JWT_SECRET = process.env.SESSION_SECRET || "development-secret-key";
const SALT_ROUNDS = 10;

// Middleware to verify JWT token
function authenticateToken(req: any, res: any, next: any) {
  const token = req.cookies?.token;

  if (!token) {
    return res.status(401).json({ message: "Not authenticated" });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: number };
    req.userId = decoded.userId;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid token" });
  }
}

// Middleware to check if user is admin
async function requireAdmin(req: any, res: any, next: any) {
  const user = await storage.getUser(req.userId);
  if (!user || user.role !== "admin") {
    return res.status(403).json({ message: "Admin access required" });
  }
  next();
}

export async function registerRoutes(app: Express): Promise<Server> {
  // ============================================================================
  // AUTHENTICATION ROUTES
  // ============================================================================

  // Register new user
  app.post("/api/auth/register", async (req, res) => {
    try {
      const validatedData = insertUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(validatedData.email);
      if (existingUser) {
        return res.status(400).json({ message: "Email already registered" });
      }

      const existingUsername = await storage.getUserByUsername(validatedData.username);
      if (existingUsername) {
        return res.status(400).json({ message: "Username already taken" });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(validatedData.password, SALT_ROUNDS);

      // Create user
      const user = await storage.createUser({
        ...validatedData,
        password: hashedPassword,
      });

      // Generate JWT
      const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: "7d" });

      // Set cookie
      res.cookie("token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      });

      // Return user without password
      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error: any) {
      console.error("Registration error:", error);
      res.status(400).json({ message: error.message || "Registration failed" });
    }
  });

  // Login user
  app.post("/api/auth/login", async (req, res) => {
    try {
      const validatedData = loginSchema.parse(req.body);

      // Find user
      const user = await storage.getUserByEmail(validatedData.email);
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      // Verify password
      const isValidPassword = await bcrypt.compare(validatedData.password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      // Generate JWT
      const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: "7d" });

      // Set cookie
      res.cookie("token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      });

      // Return user without password
      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error: any) {
      console.error("Login error:", error);
      res.status(400).json({ message: error.message || "Login failed" });
    }
  });

  // Logout user
  app.post("/api/auth/logout", (req, res) => {
    res.clearCookie("token");
    res.json({ message: "Logged out successfully" });
  });

  // Get current user
  app.get("/api/auth/me", async (req, res) => {
    const token = req.cookies?.token;

    if (!token) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    try {
      const decoded = jwt.verify(token, JWT_SECRET) as { userId: number };
      const user = await storage.getUser(decoded.userId);

      if (!user) {
        return res.status(401).json({ message: "User not found" });
      }

      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      res.status(401).json({ message: "Invalid token" });
    }
  });

  // ============================================================================
  // TEMPLATE ROUTES
  // ============================================================================

  // Get all templates
  app.get("/api/templates", async (req, res) => {
    try {
      const templates = await storage.getAllTemplates();
      res.json(templates);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to fetch templates" });
    }
  });

  // Get single template
  app.get("/api/templates/:id", async (req, res) => {
    try {
      const templateId = parseInt(req.params.id);
      if (isNaN(templateId)) {
        return res.status(400).json({ message: "Invalid template ID" });
      }
      const template = await storage.getTemplate(templateId);
      if (!template) {
        return res.status(404).json({ message: "Template not found" });
      }
      res.json(template);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to fetch template" });
    }
  });

  // Create template (admin only)
  app.post("/api/templates", authenticateToken, requireAdmin, async (req, res) => {
    try {
      const validatedData = insertTemplateSchema.parse(req.body);
      const template = await storage.createTemplate({
        ...validatedData,
        createdBy: req.userId,
      });
      res.status(201).json(template);
    } catch (error: any) {
      console.error("Template creation error:", error);
      res.status(400).json({ message: error.message || "Failed to create template" });
    }
  });

  // Delete template (admin only)
  app.delete("/api/templates/:id", authenticateToken, requireAdmin, async (req, res) => {
    try {
      const templateId = parseInt(req.params.id);
      if (isNaN(templateId)) {
        return res.status(400).json({ message: "Invalid template ID" });
      }
      const success = await storage.deleteTemplate(templateId);
      if (!success) {
        return res.status(404).json({ message: "Template not found" });
      }
      res.json({ message: "Template deleted successfully" });
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to delete template" });
    }
  });

  // Download template (requires subscription or admin)
  app.get("/api/templates/:id/download", authenticateToken, async (req, res) => {
    try {
      const user = await storage.getUser(req.userId);
      if (!user) {
        return res.status(401).json({ message: "User not found" });
      }

      // Check if user has access (admin or active subscriber)
      const hasAccess = user.role === "admin" || user.subscriptionStatus === "active";
      if (!hasAccess) {
        return res.status(403).json({ message: "Subscription required to download templates" });
      }

      const templateId = parseInt(req.params.id);
      if (isNaN(templateId)) {
        return res.status(400).json({ message: "Invalid template ID" });
      }

      const template = await storage.getTemplate(templateId);
      if (!template) {
        return res.status(404).json({ message: "Template not found" });
      }

      // Return template code for download
      res.json({
        title: template.title,
        codeHTML: template.codeHTML,
        codeCSS: template.codeCSS,
        codeJS: template.codeJS,
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to download template" });
    }
  });

  // ============================================================================
  // FAVORITES ROUTES
  // ============================================================================

  // Get user favorites
  app.get("/api/favorites", authenticateToken, async (req, res) => {
    try {
      const favorites = await storage.getUserFavorites(req.userId);
      res.json(favorites);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to fetch favorites" });
    }
  });

  // Add favorite
  app.post("/api/favorites", authenticateToken, async (req, res) => {
    try {
      const { templateId } = req.body;
      if (!templateId) {
        return res.status(400).json({ message: "Template ID is required" });
      }

      // Validate templateId is a number
      const parsedTemplateId = typeof templateId === 'number' ? templateId : parseInt(templateId);
      if (isNaN(parsedTemplateId)) {
        return res.status(400).json({ message: "Invalid template ID" });
      }

      const favorite = await storage.addFavorite({
        userId: req.userId,
        templateId: parsedTemplateId,
      });
      res.status(201).json(favorite);
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Failed to add favorite" });
    }
  });

  // Remove favorite
  app.delete("/api/favorites/:templateId", authenticateToken, async (req, res) => {
    try {
      const templateId = parseInt(req.params.templateId);
      if (isNaN(templateId)) {
        return res.status(400).json({ message: "Invalid template ID" });
      }
      const success = await storage.removeFavorite(req.userId, templateId);
      if (!success) {
        return res.status(404).json({ message: "Favorite not found" });
      }
      res.json({ message: "Favorite removed successfully" });
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to remove favorite" });
    }
  });

  // ============================================================================
  // ADMIN ROUTES
  // ============================================================================

  // Get admin statistics
  app.get("/api/admin/stats", authenticateToken, requireAdmin, async (req, res) => {
    try {
      const stats = await storage.getAdminStats();
      res.json(stats);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to fetch stats" });
    }
  });

  // ============================================================================
  // SUBSCRIPTION ROUTES (Placeholder - to be integrated with PayPal/Paystack)
  // ============================================================================

  // Update subscription (placeholder for PayPal/Paystack webhook)
  app.post("/api/subscription/update", authenticateToken, async (req, res) => {
    try {
      const { subscriptionStatus, subscriptionProvider, subscriptionPlan } = req.body;
      
      const user = await storage.updateUserSubscription(req.userId, {
        subscriptionStatus,
        subscriptionProvider,
        subscriptionPlan,
      });

      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Failed to update subscription" });
    }
  });

  // ============================================================================
  // PAYSTACK PAYMENT INTEGRATION
  // ============================================================================

  app.post("/api/paystack/initialize", authenticateToken, async (req, res) => {
    try {
      if (!process.env.PAYSTACK_SECRET_KEY) {
        return res.status(501).json({
          message: "Paystack integration pending - API keys required",
          note: "Please provide PAYSTACK_SECRET_KEY to enable payment processing",
        });
      }

      const { plan } = req.body;
      const user = await storage.getUser(req.userId);

      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const amount = plan === "yearly" ? 79 : 9;

      const paystackData = {
        email: user.email,
        amount: amount * 100,
        currency: "USD",
        metadata: {
          userId: user.id.toString(),
          username: user.username,
          plan: plan,
        },
        callback_url: `${process.env.BASE_URL || 'http://localhost:5000'}/subscribe/verify`,
      };

      const response = await fetch("https://api.paystack.co/transaction/initialize", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(paystackData),
      });

      const data = await response.json();

      if (data.status) {
        res.json({
          authorizationUrl: data.data.authorization_url,
          reference: data.data.reference,
        });
      } else {
        res.status(400).json({ message: data.message || "Failed to initialize payment" });
      }
    } catch (error: any) {
      console.error("Paystack initialization error:", error);
      res.status(500).json({
        message: error.message || "Failed to initialize payment",
      });
    }
  });

  app.get("/api/paystack/verify/:reference", authenticateToken, async (req, res) => {
    try {
      if (!process.env.PAYSTACK_SECRET_KEY) {
        return res.status(501).json({ message: "Paystack not configured" });
      }

      const { reference } = req.params;

      const response = await fetch(`https://api.paystack.co/transaction/verify/${reference}`, {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        },
      });

      const data = await response.json();

      if (data.status && data.data.status === "success") {
        const userId = parseInt(data.data.metadata.userId);
        const plan = data.data.metadata.plan;

        await storage.updateUserSubscription(userId, {
          subscriptionStatus: "active",
          subscriptionProvider: "paystack",
          subscriptionPlan: plan,
          paystackCustomerCode: data.data.customer?.customer_code,
          paystackReference: reference,
        });

        res.json({
          status: "success",
          message: "Payment verified successfully",
          data: data.data,
        });
      } else {
        res.status(400).json({
          status: "failed",
          message: data.message || "Payment verification failed",
        });
      }
    } catch (error: any) {
      console.error("Paystack verification error:", error);
      res.status(500).json({ message: error.message || "Verification failed" });
    }
  });

  app.post("/api/paystack/webhook", async (req, res) => {
    try {
      if (!process.env.PAYSTACK_SECRET_KEY) {
        return res.status(501).send("Paystack not configured");
      }

      const hash = req.headers["x-paystack-signature"];
      const event = req.body;

      if (event.event === "charge.success") {
        const userId = parseInt(event.data.metadata.userId);
        const plan = event.data.metadata.plan;

        await storage.updateUserSubscription(userId, {
          subscriptionStatus: "active",
          subscriptionProvider: "paystack",
          subscriptionPlan: plan,
          paystackReference: event.data.reference,
          paystackCustomerCode: event.data.customer?.customer_code,
        });
      }

      res.sendStatus(200);
    } catch (error: any) {
      console.error("Paystack webhook error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // ============================================================================
  // PAYPAL PAYMENT INTEGRATION
  // ============================================================================

  app.get("/api/paypal/setup", async (req, res) => {
    try {
      if (!process.env.PAYPAL_CLIENT_ID || !process.env.PAYPAL_CLIENT_SECRET) {
        return res.status(501).json({
          message: "PayPal integration pending - API keys required",
          note: "Please provide PAYPAL_CLIENT_ID and PAYPAL_CLIENT_SECRET to enable payment processing",
        });
      }
      await loadPaypalDefault(req, res);
    } catch (error: any) {
      console.error("PayPal setup error:", error);
      res.status(500).json({ message: error.message || "PayPal setup failed" });
    }
  });

  app.post("/api/paypal/order", async (req, res) => {
    try {
      if (!process.env.PAYPAL_CLIENT_ID || !process.env.PAYPAL_CLIENT_SECRET) {
        return res.status(501).json({
          message: "PayPal integration pending - API keys required",
          note: "Please provide PAYPAL_CLIENT_ID and PAYPAL_CLIENT_SECRET to enable payment processing",
        });
      }
      await createPaypalOrder(req, res);
    } catch (error: any) {
      console.error("PayPal order creation error:", error);
      res.status(500).json({ message: error.message || "Order creation failed" });
    }
  });

  app.post("/api/paypal/order/:orderID/capture", async (req, res) => {
    try {
      if (!process.env.PAYPAL_CLIENT_ID || !process.env.PAYPAL_CLIENT_SECRET) {
        return res.status(501).json({
          message: "PayPal integration pending - API keys required",
        });
      }
      await capturePaypalOrder(req, res);
    } catch (error: any) {
      console.error("PayPal capture error:", error);
      res.status(500).json({ message: error.message || "Order capture failed" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
