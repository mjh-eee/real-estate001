import express, { Request, Response } from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { Database, User, Property, Blog, BlogComment, Message, Notification, Review, Invoice, Coupon } from "./server/db.js";
import { GoogleGenAI } from "@google/genai";

// ES Module compatible dirname/filename resolution
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Initialize Database
  const db = Database.getInstance();

  // Middleware for body parsing
  app.use(express.json({ limit: "15mb" }));

  // Helper for generating IDs
  const generateId = (prefix: string) => `${prefix}-${Math.random().toString(36).substr(2, 9)}`;

  // Lazy-loaded Gemini AI client
  let geminiClient: GoogleGenAI | null = null;
  function getGeminiClient(): GoogleGenAI {
    if (!geminiClient) {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error("GEMINI_API_KEY environment variable is not configured.");
      }
      geminiClient = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
    }
    return geminiClient;
  }

  // ==========================================
  // API ROUTE: AUTHENTICATION
  // ==========================================

  app.post("/api/auth/login", (req: Request, res: Response) => {
    const { email, password } = req.body;
    const store = db.get();
    const user = store.users.find((u) => u.email === email && u.password === password);

    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    // Generate simple token (emulated JWT payload)
    const token = `token-${user.id}-${Date.now()}`;
    const { password: _, ...userWithoutPassword } = user;
    res.json({ user: userWithoutPassword, token });
  });

  app.post("/api/auth/register", (req: Request, res: Response) => {
    const { name, email, password, role } = req.body;
    const store = db.get();

    if (store.users.some((u) => u.email === email)) {
      return res.status(400).json({ message: "Email already registered" });
    }

    const newUser: User = {
      id: generateId("usr"),
      name,
      email,
      password,
      role: role || "customer",
      avatar: `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(name)}`,
      verified: true,
      createdAt: new Date().toISOString(),
    };

    store.users.push(newUser);
    db.save();

    // Welcome Notification
    store.notifications.push({
      id: generateId("ntf"),
      userId: newUser.id,
      title: "Welcome to EliteEstates!",
      content: `Hello ${name}, welcome to the world's premier post-minimalist real estate platform. We are delighted to assist you in expanding your property portfolio.`,
      read: false,
      type: "success",
      timestamp: new Date().toISOString(),
    });
    db.save();

    const { password: _, ...userWithoutPassword } = newUser;
    res.json({ user: userWithoutPassword, token: `token-${newUser.id}-${Date.now()}` });
  });

  app.get("/api/auth/profile", (req: Request, res: Response) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    const token = authHeader.split(" ")[1];
    const userId = token.split("-")[1];

    const store = db.get();
    const user = store.users.find((u) => u.id === userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const { password: _, ...userWithoutPassword } = user;
    res.json({ user: userWithoutPassword });
  });

  app.put("/api/auth/profile", (req: Request, res: Response) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ message: "Unauthorized" });
    const token = authHeader.split(" ")[1];
    const userId = token.split("-")[1];

    const store = db.get();
    const userIndex = store.users.findIndex((u) => u.id === userId);
    if (userIndex === -1) return res.status(404).json({ message: "User not found" });

    const { name, bio, phone, avatar } = req.body;
    const user = store.users[userIndex];
    if (name) user.name = name;
    if (bio !== undefined) user.bio = bio;
    if (phone !== undefined) user.phone = phone;
    if (avatar) user.avatar = avatar;

    db.save();
    const { password: _, ...userWithoutPassword } = user;
    res.json({ user: userWithoutPassword });
  });

  app.post("/api/auth/forgot-password", (req: Request, res: Response) => {
    const { email } = req.body;
    const store = db.get();
    const user = store.users.find((u) => u.email === email);
    if (!user) {
      return res.status(404).json({ message: "No account found with this email" });
    }
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.otp = otp;
    db.save();
    res.json({ message: "OTP sent successfully to email", otp }); // Echo back for prototype simulation convenience
  });

  app.post("/api/auth/verify-otp", (req: Request, res: Response) => {
    const { email, otp } = req.body;
    const store = db.get();
    const user = store.users.find((u) => u.email === email && u.otp === otp);
    if (!user) {
      return res.status(400).json({ message: "Invalid OTP code" });
    }
    user.otp = undefined;
    db.save();
    res.json({ message: "OTP verified successfully. You may now reset your password." });
  });

  app.post("/api/auth/reset-password", (req: Request, res: Response) => {
    const { email, newPassword } = req.body;
    const store = db.get();
    const user = store.users.find((u) => u.email === email);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    user.password = newPassword;
    db.save();
    res.json({ message: "Password updated successfully" });
  });

  // ==========================================
  // API ROUTE: PROPERTIES
  // ==========================================

  app.get("/api/properties", (req: Request, res: Response) => {
    const store = db.get();
    let results = [...store.properties];

    const {
      city,
      minPrice,
      maxPrice,
      propertyType,
      bedrooms,
      bathrooms,
      status,
      purpose,
      featured,
      search,
    } = req.query;

    if (city) {
      results = results.filter((p) => p.city.toLowerCase() === (city as string).toLowerCase());
    }
    if (minPrice) {
      results = results.filter((p) => p.price >= Number(minPrice));
    }
    if (maxPrice) {
      results = results.filter((p) => p.price <= Number(maxPrice));
    }
    if (propertyType) {
      results = results.filter((p) => p.propertyType === propertyType);
    }
    if (bedrooms) {
      results = results.filter((p) => p.bedrooms >= Number(bedrooms));
    }
    if (bathrooms) {
      results = results.filter((p) => p.bathrooms >= Number(bathrooms));
    }
    if (status) {
      results = results.filter((p) => p.status === status);
    } else {
      // Default to active/approved for general public queries
      results = results.filter((p) => p.status === "active");
    }
    if (purpose) {
      results = results.filter((p) => p.purpose === purpose);
    }
    if (featured) {
      results = results.filter((p) => p.featured === (featured === "true"));
    }
    if (search) {
      const q = (search as string).toLowerCase();
      results = results.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.city.toLowerCase().includes(q) ||
          p.address.toLowerCase().includes(q)
      );
    }

    res.json(results);
  });

  app.get("/api/properties/:id", (req: Request, res: Response) => {
    const store = db.get();
    const property = store.properties.find((p) => p.id === req.params.id);
    if (!property) return res.status(404).json({ message: "Property not found" });

    // Join Agent Data
    const agent = store.users.find((u) => u.id === property.agentId);
    const reviews = store.reviews.filter((r) => r.propertyId === property.id && r.status === "approved");

    res.json({
      ...property,
      agent: agent ? { id: agent.id, name: agent.name, email: agent.email, avatar: agent.avatar, phone: agent.phone, bio: agent.bio } : null,
      reviews,
    });
  });

  app.post("/api/properties", (req: Request, res: Response) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ message: "Unauthorized" });
    const token = authHeader.split(" ")[1];
    const userId = token.split("-")[1];

    const store = db.get();
    const user = store.users.find((u) => u.id === userId);
    if (!user || (user.role !== "super_admin" && user.role !== "admin" && user.role !== "agent")) {
      return res.status(403).json({ message: "Forbidden: Only agents and admins can register listings" });
    }

    const propData = req.body;
    const newProperty: Property = {
      id: generateId("prop"),
      title: propData.title || "Untitled Elite Residence",
      description: propData.description || "No description provided.",
      price: Number(propData.price) || 1000000,
      discountPrice: propData.discountPrice ? Number(propData.discountPrice) : undefined,
      address: propData.address || "TBD",
      city: propData.city || "Los Angeles",
      country: propData.country || "United States",
      latitude: propData.latitude || 34.0522,
      longitude: propData.longitude || -118.2437,
      bedrooms: Number(propData.bedrooms) || 3,
      bathrooms: Number(propData.bathrooms) || 3,
      garage: Number(propData.garage) || 2,
      kitchen: Number(propData.kitchen) || 1,
      livingRoom: Number(propData.livingRoom) || 1,
      area: Number(propData.area) || 3500,
      yearBuilt: Number(propData.yearBuilt) || 2024,
      status: user.role === "agent" ? "pending" : "active", // Agent listings need approval, Admin auto-approves
      purpose: propData.purpose || "buy",
      propertyType: propData.propertyType || "villa",
      amenities: propData.amenities || ["Smart Home", "Infinity Pool"],
      gallery: propData.gallery && propData.gallery.length ? propData.gallery : ["https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800&h=600&fit=crop"],
      thumbnail: propData.thumbnail || (propData.gallery && propData.gallery[0]) || "https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800&h=600&fit=crop",
      videoUrl: propData.videoUrl,
      virtualTourUrl: propData.virtualTourUrl,
      floorPlans: propData.floorPlans || [],
      nearbyPlaces: propData.nearbyPlaces || [],
      agentId: user.role === "agent" ? user.id : (propData.agentId || user.id),
      tags: propData.tags || ["modern", "new-build"],
      featured: propData.featured || false,
      seo: propData.seo || { title: propData.title, description: propData.description, keywords: "real estate, premium" },
      createdAt: new Date().toISOString(),
    };

    store.properties.push(newProperty);
    db.save();

    // Push notification to user
    store.notifications.push({
      id: generateId("ntf"),
      userId: userId,
      title: "Property Listing Registered",
      content: `Your listing '${newProperty.title}' has been successfully created. ${newProperty.status === "pending" ? "It is currently undergoing review by administrators." : "It is now live on our platform."}`,
      read: false,
      type: "success",
      timestamp: new Date().toISOString(),
    });
    db.save();

    res.status(201).json(newProperty);
  });

  app.put("/api/properties/:id", (req: Request, res: Response) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ message: "Unauthorized" });
    const token = authHeader.split(" ")[1];
    const userId = token.split("-")[1];

    const store = db.get();
    const user = store.users.find((u) => u.id === userId);
    if (!user) return res.status(403).json({ message: "Forbidden" });

    const propIndex = store.properties.findIndex((p) => p.id === req.params.id);
    if (propIndex === -1) return res.status(404).json({ message: "Property not found" });

    const property = store.properties[propIndex];
    // Security check: Only Admins or the listing's own Agent can edit
    if (user.role !== "super_admin" && user.role !== "admin" && property.agentId !== user.id) {
      return res.status(403).json({ message: "Forbidden: You do not own this listing" });
    }

    const updates = req.body;
    store.properties[propIndex] = {
      ...property,
      ...updates,
      // Keep immutable fields unless super admin
      id: property.id,
      agentId: property.agentId,
      createdAt: property.createdAt,
    };

    db.save();
    res.json(store.properties[propIndex]);
  });

  app.delete("/api/properties/:id", (req: Request, res: Response) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ message: "Unauthorized" });
    const token = authHeader.split(" ")[1];
    const userId = token.split("-")[1];

    const store = db.get();
    const user = store.users.find((u) => u.id === userId);
    if (!user) return res.status(403).json({ message: "Forbidden" });

    const propIndex = store.properties.findIndex((p) => p.id === req.params.id);
    if (propIndex === -1) return res.status(404).json({ message: "Property not found" });

    const property = store.properties[propIndex];
    if (user.role !== "super_admin" && user.role !== "admin" && property.agentId !== user.id) {
      return res.status(403).json({ message: "Forbidden" });
    }

    store.properties.splice(propIndex, 1);
    db.save();
    res.json({ message: "Property listing successfully archived/deleted." });
  });

  app.post("/api/properties/:id/reviews", (req: Request, res: Response) => {
    const { userId, userName, userAvatar, rating, comment } = req.body;
    const store = db.get();

    const newReview: Review = {
      id: generateId("rev"),
      propertyId: req.params.id,
      userId: userId || "usr-customer-1",
      userName: userName || "Guest Collector",
      userAvatar: userAvatar || "https://api.dicebear.com/7.x/adventurer/svg?seed=Guest",
      rating: Number(rating) || 5,
      comment: comment || "",
      status: "approved", // Auto approved for demo simplicity
      createdAt: new Date().toISOString(),
    };

    store.reviews.push(newReview);
    db.save();
    res.status(201).json(newReview);
  });

  // Admin listing moderation
  app.post("/api/admin/properties/:id/approve", (req: Request, res: Response) => {
    const store = db.get();
    const property = store.properties.find((p) => p.id === req.params.id);
    if (!property) return res.status(404).json({ message: "Property not found" });

    property.status = "active";
    db.save();

    // Notify agent
    store.notifications.push({
      id: generateId("ntf"),
      userId: property.agentId,
      title: "Listing Approved",
      content: `Your property listing '${property.title}' has been reviewed and approved by administrators. It is now live.`,
      read: false,
      type: "success",
      timestamp: new Date().toISOString(),
    });
    db.save();

    res.json(property);
  });

  app.post("/api/admin/properties/:id/reject", (req: Request, res: Response) => {
    const store = db.get();
    const property = store.properties.find((p) => p.id === req.params.id);
    if (!property) return res.status(404).json({ message: "Property not found" });

    property.status = "rejected";
    db.save();

    res.json(property);
  });

  // ==========================================
  // API ROUTE: BLOGS
  // ==========================================

  app.get("/api/blogs", (req: Request, res: Response) => {
    const store = db.get();
    res.json(store.blogs);
  });

  app.get("/api/blogs/:id", (req: Request, res: Response) => {
    const store = db.get();
    const blog = store.blogs.find((b) => b.id === req.params.id);
    if (!blog) return res.status(404).json({ message: "Article not found" });

    const comments = store.blogComments.filter((c) => c.blogId === blog.id);
    res.json({ ...blog, comments });
  });

  app.post("/api/blogs/:id/comments", (req: Request, res: Response) => {
    const { authorName, authorAvatar, content } = req.body;
    const store = db.get();

    const blog = store.blogs.find((b) => b.id === req.params.id);
    if (!blog) return res.status(404).json({ message: "Blog not found" });

    const newComment: BlogComment = {
      id: generateId("cmt"),
      blogId: blog.id,
      authorName: authorName || "Anonymous Insider",
      authorAvatar: authorAvatar || "https://api.dicebear.com/7.x/adventurer/svg?seed=Anonymous",
      content: content || "",
      createdAt: new Date().toISOString(),
    };

    store.blogComments.push(newComment);
    blog.commentsCount += 1;
    db.save();

    res.status(201).json(newComment);
  });

  app.post("/api/blogs/:id/like", (req: Request, res: Response) => {
    const store = db.get();
    const blog = store.blogs.find((b) => b.id === req.params.id);
    if (!blog) return res.status(404).json({ message: "Blog not found" });

    blog.likes += 1;
    db.save();
    res.json({ likes: blog.likes });
  });

  app.post("/api/blogs", (req: Request, res: Response) => {
    const { title, content, category, tags, image, authorId, authorName, authorAvatar } = req.body;
    const store = db.get();

    const newBlog: Blog = {
      id: generateId("blog"),
      title: title || "Untitled Insight",
      content: content || "Contents pending publication.",
      category: category || "Acquisitions",
      tags: tags || ["luxury"],
      image: image || "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&h=800&fit=crop",
      authorId: authorId || "usr-admin",
      authorName: authorName || "Alexander Mercer",
      authorAvatar: authorAvatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop",
      likes: 0,
      commentsCount: 0,
      createdAt: new Date().toISOString(),
    };

    store.blogs.push(newBlog);
    db.save();
    res.status(201).json(newBlog);
  });

  // ==========================================
  // API ROUTE: CHAT
  // ==========================================

  app.get("/api/chat/messages", (req: Request, res: Response) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ message: "Unauthorized" });
    const token = authHeader.split(" ")[1];
    const currentUserId = token.split("-")[1];
    const { chatWithUserId } = req.query;

    if (!chatWithUserId) {
      return res.status(400).json({ message: "chatWithUserId query required" });
    }

    const store = db.get();
    // Filter messages between current user and counterparty
    const chatMessages = store.messages.filter(
      (m) =>
        (m.senderId === currentUserId && m.receiverId === chatWithUserId) ||
        (m.senderId === chatWithUserId && m.receiverId === currentUserId)
    ).sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

    res.json(chatMessages);
  });

  app.post("/api/chat/messages", (req: Request, res: Response) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ message: "Unauthorized" });
    const token = authHeader.split(" ")[1];
    const currentUserId = token.split("-")[1];
    const { receiverId, content, image } = req.body;

    const store = db.get();
    const newMessage: Message = {
      id: generateId("msg"),
      senderId: currentUserId,
      receiverId,
      content,
      image,
      read: false,
      timestamp: new Date().toISOString(),
    };

    store.messages.push(newMessage);
    db.save();

    // MOCK RESPONSE SIMULATION FROM AGENT
    // If client sends message to an agent, trigger an automated AI response after 1.5 seconds
    const counterparty = store.users.find((u) => u.id === receiverId);
    if (counterparty && (counterparty.role === "agent" || counterparty.role === "super_admin")) {
      setTimeout(() => {
        const replyMessage: Message = {
          id: generateId("msg"),
          senderId: receiverId,
          receiverId: currentUserId,
          content: `Thank you for your message regarding EliteEstates portfolio. I'm currently reviewing your query and will reply with full property brief sheets shortly. Feel free to use our virtual property assistant for immediate specific calculations.`,
          read: false,
          timestamp: new Date().toISOString(),
        };
        store.messages.push(replyMessage);
        
        // Push notification of new message
        store.notifications.push({
          id: generateId("ntf"),
          userId: currentUserId,
          title: `New Message from ${counterparty.name}`,
          content: "I am currently reviewing your query and will reply with brief sheets...",
          read: false,
          type: "info",
          timestamp: new Date().toISOString(),
        });
        db.save();
      }, 2000);
    }

    res.status(201).json(newMessage);
  });

  app.post("/api/chat/read", (req: Request, res: Response) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ message: "Unauthorized" });
    const token = authHeader.split(" ")[1];
    const currentUserId = token.split("-")[1];
    const { chatWithUserId } = req.body;

    const store = db.get();
    let updatedCount = 0;
    store.messages.forEach((m) => {
      if (m.senderId === chatWithUserId && m.receiverId === currentUserId && !m.read) {
        m.read = true;
        updatedCount++;
      }
    });

    if (updatedCount > 0) {
      db.save();
    }
    res.json({ success: true, updatedCount });
  });

  // ==========================================
  // API ROUTE: SUBSCRIPTIONS & STRIPE MOCK
  // ==========================================

  app.post("/api/subscriptions/checkout", (req: Request, res: Response) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ message: "Unauthorized" });
    const token = authHeader.split(" ")[1];
    const userId = token.split("-")[1];

    const { plan, billingCycle, couponCode } = req.body;
    const store = db.get();
    const user = store.users.find((u) => u.id === userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    // Calculate base price
    let basePrice = 0;
    if (plan === "starter") basePrice = billingCycle === "monthly" ? 49 : 39 * 12;
    else if (plan === "professional") basePrice = billingCycle === "monthly" ? 99 : 79 * 12;
    else if (plan === "enterprise") basePrice = billingCycle === "monthly" ? 299 : 239 * 12;

    // Apply Coupon if valid
    let finalPrice = basePrice;
    if (couponCode) {
      const activeCoupon = store.coupons.find((c) => c.code.toUpperCase() === couponCode.toUpperCase() && c.active);
      if (activeCoupon) {
        if (activeCoupon.discountType === "percentage") {
          finalPrice = Math.round(basePrice * (1 - activeCoupon.value / 100));
        } else {
          finalPrice = Math.max(0, basePrice - activeCoupon.value);
        }
      }
    }

    // Process subscription upgrade
    user.subscription = {
      plan,
      billingCycle,
      status: "active",
      expiresAt: new Date(Date.now() + (billingCycle === "monthly" ? 30 : 365) * 24 * 60 * 60 * 1000).toISOString(),
    };

    // Generate Invoice
    const newInvoice: Invoice = {
      id: `inv-${Math.floor(10000 + Math.random() * 90000)}`,
      userId: user.id,
      userName: user.name,
      planName: `${plan.toUpperCase()} Plan (${billingCycle.toUpperCase()})`,
      amount: finalPrice,
      billingCycle,
      status: "paid",
      date: new Date().toISOString(),
      transactionId: `ch_stripe_${Math.random().toString(36).substr(2, 12).toUpperCase()}`,
    };

    store.invoices.push(newInvoice);
    
    // Add success notification
    store.notifications.push({
      id: generateId("ntf"),
      userId: user.id,
      title: "Subscription Activated",
      content: `Congratulations! Your subscription to the ${plan.toUpperCase()} tier has been processed successfully. Your premium features are active immediately.`,
      read: false,
      type: "success",
      timestamp: new Date().toISOString(),
    });

    db.save();
    res.json({ success: true, subscription: user.subscription, invoice: newInvoice });
  });

  app.post("/api/subscriptions/cancel", (req: Request, res: Response) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ message: "Unauthorized" });
    const token = authHeader.split(" ")[1];
    const userId = token.split("-")[1];

    const store = db.get();
    const user = store.users.find((u) => u.id === userId);
    if (!user || !user.subscription) return res.status(404).json({ message: "Subscription not found" });

    user.subscription.status = "cancelled";
    db.save();

    res.json({ success: true, subscription: user.subscription });
  });

  app.get("/api/subscriptions/invoices", (req: Request, res: Response) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ message: "Unauthorized" });
    const token = authHeader.split(" ")[1];
    const userId = token.split("-")[1];

    const store = db.get();
    const userInvoices = store.invoices.filter((inv) => inv.userId === userId);
    res.json(userInvoices);
  });

  // ==========================================
  // API ROUTE: GENERAL UTILITIES
  // ==========================================

  app.get("/api/users/agents", (req: Request, res: Response) => {
    const store = db.get();
    const agents = store.users
      .filter((u) => u.role === "agent" || u.role === "super_admin")
      .map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        avatar: u.avatar,
        phone: u.phone,
        bio: u.bio,
        role: u.role,
      }));
    res.json(agents);
  });

  app.get("/api/notifications", (req: Request, res: Response) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ message: "Unauthorized" });
    const token = authHeader.split(" ")[1];
    const userId = token.split("-")[1];

    const store = db.get();
    const userNotifications = store.notifications.filter((n) => n.userId === userId);
    res.json(userNotifications);
  });

  app.post("/api/notifications/:id/read", (req: Request, res: Response) => {
    const store = db.get();
    const notification = store.notifications.find((n) => n.id === req.params.id);
    if (notification) {
      notification.read = true;
      db.save();
    }
    res.json({ success: true });
  });

  // ==========================================
  // API ROUTE: ADMIN PORTAL METRICS
  // ==========================================

  app.get("/api/admin/analytics", (req: Request, res: Response) => {
    const store = db.get();
    
    // Revenue calculations
    const totalRevenue = store.invoices.reduce((acc, inv) => acc + inv.amount, 0);
    const activeSubscriptionCount = store.users.filter((u) => u.subscription?.status === "active").length;
    
    const activeProperties = store.properties.filter((p) => p.status === "active").length;
    const pendingProperties = store.properties.filter((p) => p.status === "pending").length;
    const soldProperties = store.properties.filter((p) => p.status === "sold").length;
    const rentedProperties = store.properties.filter((p) => p.status === "rented").length;

    // Monthly invoices breakdown
    const recentActivities = [
      ...store.invoices.map((inv) => ({
        type: "invoice",
        title: "Subscription Payment Processed",
        desc: `${inv.userName} bought ${inv.planName} - $${inv.amount}`,
        time: inv.date,
        id: inv.id,
      })),
      ...store.properties.map((prop) => ({
        type: "property",
        title: "New Property Registered",
        desc: `'${prop.title}' created in ${prop.city}`,
        time: prop.createdAt,
        id: prop.id,
      })),
    ].sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime()).slice(0, 10);

    res.json({
      metrics: {
        totalRevenue,
        activeSubscriptions: activeSubscriptionCount,
        totalProperties: store.properties.length,
        totalUsers: store.users.length,
        activeProperties,
        pendingProperties,
        soldProperties,
        rentedProperties,
      },
      recentActivities,
      visitorStats: store.visitorCount,
    });
  });

  // ==========================================
  // API ROUTE: AI CO-PILOT / PORTFOLIO GENERATOR (GEMINI SDK)
  // ==========================================

  // Assistant for direct client queries (General grounding, advisor role)
  app.post("/api/gemini/assistant", async (req: Request, res: Response) => {
    const { prompt } = req.body;
    if (!prompt) {
      return res.status(400).json({ message: "Prompt is required." });
    }

    try {
      const client = getGeminiClient();
      const response = await client.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: "You are the EliteEstates AI Portfolio Copilot, an ultra-luxury real estate broker, investment specialist, and architectural curator. Speak elegantly, precisely, and with deep professional knowledge of property values, structural modernism, minimal architecture (e.g., Kengo Kuma, Tadao Ando, Mies van der Rohe), and long-term property acquisitions. Give sophisticated recommendations and help with mortgage/yield insights.",
          temperature: 0.7,
        },
      });

      res.json({ text: response.text });
    } catch (error: any) {
      console.error("Gemini Assistant error:", error);
      res.status(500).json({ message: "Failed to query Gemini AI", error: error.message });
    }
  });

  // Generates property descriptions from specific specifications
  app.post("/api/gemini/generate-description", async (req: Request, res: Response) => {
    const { title, city, area, bedrooms, bathrooms, amenities, customDirectives } = req.body;

    try {
      const client = getGeminiClient();
      const promptText = `Generate a gorgeous, high-end post-minimalist real estate description for the following property specs:
Title: "${title}"
City: "${city}"
Area: ${area} sqft
Bedrooms: ${bedrooms}, Bathrooms: ${bathrooms}
Key Amenities: ${amenities ? amenities.join(", ") : ""}
Custom Design Vibe: ${customDirectives || "Sophisticated luxury, concrete and glass"}

The description must be professional, artistic, and evoke a sense of expensive high-design craftsmanship. Write 2 structured paragraphs. Avoid cheesy sales cliches.`;

      const response = await client.models.generateContent({
        model: "gemini-3.5-flash",
        contents: promptText,
        config: {
          systemInstruction: "You are an elite architectural writer and luxury curator. You craft poetic yet structurally detailed copy for high-end properties.",
          temperature: 0.8,
        },
      });

      res.json({ description: response.text });
    } catch (error: any) {
      console.error("Gemini description generator error:", error);
      res.status(500).json({ message: "Failed to generate description with Gemini AI", error: error.message });
    }
  });

  // ==========================================
  // VITE DEVELOPMENT MIDDLEWARE OR STATIC SERVING
  // ==========================================

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
