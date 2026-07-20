export interface User {
  id: string;
  name: string;
  email: string;
  role: "super_admin" | "admin" | "agent" | "customer" | "moderator";
  avatar: string;
  phone?: string;
  bio?: string;
  verified: boolean;
  subscription?: {
    plan: "free" | "starter" | "professional" | "enterprise";
    billingCycle: "monthly" | "yearly";
    status: "active" | "cancelled" | "expired";
    expiresAt: string;
  };
}

export interface Property {
  id: string;
  title: string;
  description: string;
  price: number;
  discountPrice?: number;
  address: string;
  city: string;
  country: string;
  latitude: number;
  longitude: number;
  bedrooms: number;
  bathrooms: number;
  garage: number;
  kitchen: number;
  livingRoom: number;
  area: number;
  yearBuilt: number;
  status: "active" | "pending" | "rejected" | "sold" | "rented" | "archived";
  purpose: "buy" | "rent";
  propertyType: "villa" | "penthouse" | "apartment" | "mansion" | "chalet" | "townhouse";
  amenities: string[];
  gallery: string[];
  thumbnail: string;
  videoUrl?: string;
  virtualTourUrl?: string;
  floorPlans?: { name: string; image: string }[];
  nearbyPlaces?: { name: string; distance: string; type: string }[];
  agentId: string;
  tags: string[];
  featured: boolean;
  seo?: { title: string; description: string; keywords: string };
  createdAt: string;
  // Joined client-side fields
  agent?: {
    id: string;
    name: string;
    email: string;
    avatar: string;
    phone?: string;
    bio?: string;
  } | null;
  reviews?: Review[];
}

export interface Blog {
  id: string;
  title: string;
  content: string;
  category: string;
  tags: string[];
  image: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  likes: number;
  commentsCount: number;
  createdAt: string;
  seo?: { title: string; description: string; keywords: string };
  comments?: BlogComment[];
}

export interface BlogComment {
  id: string;
  blogId: string;
  authorName: string;
  authorAvatar: string;
  content: string;
  createdAt: string;
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  image?: string;
  read: boolean;
  timestamp: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  content: string;
  read: boolean;
  type: "info" | "success" | "warning" | "error";
  timestamp: string;
}

export interface Review {
  id: string;
  propertyId: string;
  userId: string;
  userName: string;
  userAvatar: string;
  rating: number;
  comment: string;
  status: "approved" | "pending" | "rejected";
  createdAt: string;
}

export interface Invoice {
  id: string;
  userId: string;
  userName: string;
  planName: string;
  amount: number;
  billingCycle: "monthly" | "yearly";
  status: "paid" | "unpaid" | "refunded";
  date: string;
  transactionId: string;
}

export interface Coupon {
  id: string;
  code: string;
  discountType: "percentage" | "fixed";
  value: number;
  expiryDate: string;
  active: boolean;
}

export interface AnalyticsData {
  metrics: {
    totalRevenue: number;
    activeSubscriptions: number;
    totalProperties: number;
    totalUsers: number;
    activeProperties: number;
    pendingProperties: number;
    soldProperties: number;
    rentedProperties: number;
  };
  recentActivities: {
    type: "invoice" | "property";
    title: string;
    desc: string;
    time: string;
    id: string;
  }[];
  visitorStats: {
    total: number;
    monthly: { month: string; count: number }[];
  };
}
