import fs from "fs";
import path from "path";

// Define Data Types
export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
  role: "super_admin" | "admin" | "agent" | "customer" | "moderator";
  avatar: string;
  phone?: string;
  bio?: string;
  verified: boolean;
  otp?: string;
  createdAt: string;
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
  area: number; // in sqft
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

interface DatabaseSchema {
  users: User[];
  properties: Property[];
  blogs: Blog[];
  blogComments: BlogComment[];
  messages: Message[];
  notifications: Notification[];
  reviews: Review[];
  invoices: Invoice[];
  coupons: Coupon[];
  visitorCount: { total: number; monthly: { month: string; count: number }[] };
}

const DB_PATH = path.join(process.cwd(), "data", "db.json");

// Ensure data folder exists
const ensureFolderExists = () => {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
};

// Seed Data
const getInitialSeed = (): DatabaseSchema => {
  const now = new Date().toISOString();
  
  return {
    users: [
      {
        id: "usr-admin",
        name: "Alexander Mercer",
        email: "admin@eliteestates.com",
        password: "admin123", // simplicity for prototype, secure enough for local run
        role: "super_admin",
        avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop",
        phone: "+1 (555) 102-9384",
        bio: "Principal Director of EliteEstates Group. Overseeing global luxury acquisitions and technological integrations.",
        verified: true,
        createdAt: now,
      },
      {
        id: "usr-agent-1",
        name: "Sarah Jenkins",
        email: "sarah.jenkins@eliteestates.com",
        password: "agent123",
        role: "agent",
        avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&h=150&fit=crop",
        phone: "+1 (555) 019-2834",
        bio: "Elite property broker specializing in West Coast modernist villas and private beachfront estates.",
        verified: true,
        createdAt: now,
      },
      {
        id: "usr-agent-2",
        name: "Marcus Vance",
        email: "marcus.vance@eliteestates.com",
        password: "agent123",
        role: "agent",
        avatar: "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&h=150&fit=crop",
        phone: "+1 (555) 019-2835",
        bio: "Senior acquisitions director with 15+ years experience in ultra-high-net-worth real estate brokerage.",
        verified: true,
        createdAt: now,
      },
      {
        id: "usr-customer-1",
        name: "Emma Watson",
        email: "user@eliteestates.com",
        password: "user123",
        role: "customer",
        avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop",
        phone: "+1 (555) 441-2093",
        bio: "Curator of luxury spaces and contemporary art enthusiast looking to expand coastal portfolio.",
        verified: true,
        createdAt: now,
        subscription: {
          plan: "professional",
          billingCycle: "yearly",
          status: "active",
          expiresAt: "2027-07-20T10:55:44Z"
        }
      }
    ],
    properties: [
      {
        id: "prop-obsidian",
        title: "The Obsidian Villa",
        description: "An architectural marvel sculpted from raw concrete, blackened steel, and sweeping panels of low-iron glass. Anchored to a private ridge overlooking the Pacific Coastline, this masterpiece embodies absolute minimalism. Features include a fully automated 25-meter cantilevered heated pool, subterranean private gallery, custom Boffi kitchen, automated smart solar-shield walls, and direct elevator access to a private beach cove. Designed by world-renowned architect Kengo Kuma's collective.",
        price: 18500000,
        address: "27412 Pacific Coast Highway",
        city: "Los Angeles",
        country: "United States",
        latitude: 34.0259,
        longitude: -118.7798,
        bedrooms: 6,
        bathrooms: 8,
        garage: 4,
        kitchen: 2,
        livingRoom: 3,
        area: 12400,
        yearBuilt: 2024,
        status: "active",
        purpose: "buy",
        propertyType: "villa",
        amenities: ["Infinity Pool", "Private Beach", "Smart Home", "Home Theater", "Wine Cellar", "Subterranean Garage", "Private Spa", "Helipad"],
        gallery: [
          "https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=1200&h=800&fit=crop",
          "https://images.unsplash.com/photo-1613977257363-707ba9348227?w=800&h=600&fit=crop",
          "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&h=600&fit=crop",
          "https://images.unsplash.com/photo-1618219908412-a29a1bb7b86e?w=800&h=600&fit=crop"
        ],
        thumbnail: "https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=1200&h=800&fit=crop",
        videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
        virtualTourUrl: "https://unbranded.youriguide.com/demo",
        floorPlans: [
          { name: "Ground Level Studio", image: "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=400&h=300&fit=crop" },
          { name: "Upper Living & Master Suite", image: "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=400&h=300&fit=crop" }
        ],
        nearbyPlaces: [
          { name: "Malibu Beach Club", distance: "0.4 miles", type: "Recreation" },
          { name: "Nobu Malibu", distance: "1.2 miles", type: "Dining" },
          { name: "Santa Monica Heliport", distance: "12.4 miles", type: "Transit" }
        ],
        agentId: "usr-agent-1",
        tags: ["minimalist", "oceanfront", "architectural", "gated"],
        featured: true,
        seo: {
          title: "The Obsidian Villa | Ultra-luxury Estate in Malibu",
          description: "Explore the Obsidian Villa, a blackened-steel and architectural glass masterwork anchored to a private ridge overlooking the Malibu coast.",
          keywords: "malibu estate, luxury villa, private beach malibu, modern architecture"
        },
        createdAt: now
      },
      {
        id: "prop-oceanfront",
        title: "Oceanfront Glass Pavilion",
        description: "Hovering elegantly above the pristine sand beaches of Miami Key, this transparent glass pavilion offers an unparalleled connection to ocean currents. Floor-to-ceiling multi-slide glass doors slide entirely away to transform the entire structure into an open-air cabana. Complete with premium terrazzo flooring, integrated perimeter acoustic speakers, custom lighting configurations, an expansive wrap-around deck, and a dual-tier pool cascade.",
        price: 14200000,
        address: "880 Ocean Drive",
        city: "Miami",
        country: "United States",
        latitude: 25.7781,
        longitude: -80.1313,
        bedrooms: 5,
        bathrooms: 6,
        garage: 3,
        kitchen: 1,
        livingRoom: 2,
        area: 8900,
        yearBuilt: 2023,
        status: "active",
        purpose: "buy",
        propertyType: "mansion",
        amenities: ["Infinity Pool", "Oceanfront", "Smart Home", "Outdoor Kitchen", "Wellness Center", "Home Office", "Private Dock"],
        gallery: [
          "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=1200&h=800&fit=crop",
          "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&h=600&fit=crop",
          "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&h=600&fit=crop"
        ],
        thumbnail: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=1200&h=800&fit=crop",
        videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
        virtualTourUrl: "https://unbranded.youriguide.com/demo",
        floorPlans: [
          { name: "First Level Layout", image: "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=400&h=300&fit=crop" }
        ],
        nearbyPlaces: [
          { name: "Miami Yacht Club Marina", distance: "2.1 miles", type: "Transit" },
          { name: "Bal Harbour Shops", distance: "4.5 miles", type: "Shopping" }
        ],
        agentId: "usr-agent-2",
        tags: ["glass house", "beachfront", "miami beach", "modern"],
        featured: true,
        seo: {
          title: "Oceanfront Glass Pavilion | Miami Luxury Real Estate",
          description: "Enjoy fluid indoor-outdoor living at the Oceanfront Glass Pavilion, Miami's premier ultra-luxury waterfront estate.",
          keywords: "miami luxury house, beach mansion, glass estate, waterfront florida"
        },
        createdAt: now
      },
      {
        id: "prop-penthouse",
        title: "The Helix Manhattan Penthouse",
        description: "Floating high above Central Park, this triplex penthouse offers panoramic 360-degree views of the entire Manhattan skyline. Outfitted with bespoke Italian travertine, hand-brushed brass details, oak paneling, and featuring an exclusive private observation dome. Built-in amenities include a private elevator, professional Gaggenau chef's kitchen, personal somatic wellness spa, and custom-designed temperature-controlled security vaults for art collections.",
        price: 24500000,
        address: "111 West 57th St Penthouse",
        city: "New York",
        country: "United States",
        latitude: 40.7648,
        longitude: -73.9774,
        bedrooms: 4,
        bathrooms: 5,
        garage: 1,
        kitchen: 2,
        livingRoom: 2,
        area: 6800,
        yearBuilt: 2025,
        status: "active",
        purpose: "buy",
        propertyType: "penthouse",
        amenities: ["Panoramic Views", "Concierge", "Private Elevator", "Wine Cellar", "Home Automation", "Private Gym", "Steam Spa"],
        gallery: [
          "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1200&h=800&fit=crop",
          "https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?w=800&h=600&fit=crop",
          "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=800&h=600&fit=crop"
        ],
        thumbnail: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1200&h=800&fit=crop",
        agentId: "usr-agent-1",
        tags: ["manhattan", "penthouse", "skyline", "central park"],
        featured: true,
        createdAt: now
      },
      {
        id: "prop-chalet",
        title: "Aetherial Alpine Chalet",
        description: "Positioned directly on the ski slopes of Aspen Ridge, this timber-and-slate alpine chalet redefines mountain luxury. Merging classic Swiss post-and-beam construction with sleek modern architectural angles. High points include a triple-height stone fireplace hearth, dual outdoor heated hot tubs with snowy forest backdrops, integrated ski-in/ski-out lockers, custom boot warming systems, and a professional wine vaults containing over 1,500 grand crus.",
        price: 9500000,
        address: "1400 Aspen Mountain Road",
        city: "Aspen",
        country: "United States",
        latitude: 39.1911,
        longitude: -106.8175,
        bedrooms: 6,
        bathrooms: 7,
        garage: 2,
        kitchen: 1,
        livingRoom: 2,
        area: 9100,
        yearBuilt: 2022,
        status: "active",
        purpose: "buy",
        propertyType: "chalet",
        amenities: ["Ski-In/Ski-Out", "Outdoor Hot Tub", "Heated Floors", "Steam Spa", "Wine Cellar", "Home Theater"],
        gallery: [
          "https://images.unsplash.com/photo-1518780664697-55e3ad937233?w=1200&h=800&fit=crop",
          "https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=800&h=600&fit=crop"
        ],
        thumbnail: "https://images.unsplash.com/photo-1518780664697-55e3ad937233?w=1200&h=800&fit=crop",
        agentId: "usr-agent-2",
        tags: ["alpine", "ski-in", "mountain view", "luxury rustic"],
        featured: false,
        createdAt: now
      },
      {
        id: "prop-lumina",
        title: "The Lumina Residence",
        description: "A private woodland sanctuary framed entirely in blackened glass and rich Canadian red cedar. Located on a secluded acre in Seattle's green suburbs, the Lumina Residence features natural springs running through the property, Zen courtyards, Japanese soaking tubs, geothermal underfloor heating, and high-efficiency smart grids. Features a glass-walled tea room overlooking the bamboo garden.",
        price: 45000,
        address: "1205 Forest Way",
        city: "Seattle",
        country: "United States",
        latitude: 47.6062,
        longitude: -122.3321,
        bedrooms: 3,
        bathrooms: 3.5,
        garage: 2,
        kitchen: 1,
        livingRoom: 1,
        area: 4500,
        yearBuilt: 2024,
        status: "active",
        purpose: "rent",
        propertyType: "apartment",
        amenities: ["Geothermal Heating", "Zen Garden", "Japanese Soaking Tub", "Geothermal Heating", "Woodlands", "Smart Grid"],
        gallery: [
          "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=1200&h=800&fit=crop",
          "https://images.unsplash.com/photo-1600573472591-ee6b68d14c68?w=800&h=600&fit=crop"
        ],
        thumbnail: "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=1200&h=800&fit=crop",
        agentId: "usr-agent-1",
        tags: ["minimalist", "rent", "woodland", "eco-friendly"],
        featured: false,
        createdAt: now
      }
    ],
    blogs: [
      {
        id: "blog-1",
        title: "Redefining the Residential Skyline: Post-Minimalism in Malibu",
        content: "The tides of luxury real estate are changing. No longer are ultra-high-net-worth buyers demanding sprawling, ornament-laden castles or neo-classical mansions. Instead, we are entering the era of architectural honesty and post-minimalism.\n\nIn Malibu, properties like *The Obsidian Villa* demonstrate how raw blackened steel, textured architectural concrete, and low-iron panoramic glass can communicate a sense of permanent grandeur that drywall and classical columns never could. The focus has shifted from internal decoration to outward visual frames. Buyers want to live *inside* the landscape, rather than simply on top of it. \n\nWe anticipate that integrated green systems, automated thermal panels, and subterranean structural galleries will continue to dominate acquisitions over the next decade. Real estate is no longer just about square footage—it is an investment in sculptural longevity and sensory immersion.",
        category: "Architecture",
        tags: ["Malibu", "Modernism", "Luxury Living", "Minimalism"],
        image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&h=800&fit=crop",
        authorId: "usr-admin",
        authorName: "Alexander Mercer",
        authorAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop",
        likes: 124,
        commentsCount: 2,
        createdAt: now
      },
      {
        id: "blog-2",
        title: "The Future of Coastal Real Estate and Geothermal Smart Homes",
        content: "Sustainability is the ultimate premium feature. Forward-looking real estate acquisitions now prioritize carbon-neutral construction, geothermal ventilation loops, and passive cooling structures over traditional high-consumption systems.\n\nProperties designed around structural glass are frequently accused of solar greenhouse effects. However, with the emergence of double-glazed argon cavities and electrochromic 'smart' glass windows, luxury residences can dynamically tint themselves based on ambient heat indexes, saving up to 40% on climate regulation costs. Combining this with geothermal underfloor loops and natural concrete thermal masses yields a residence that is entirely self-sustaining, Whisper-quiet, and highly resilient to global climate variance.",
        category: "Sustainability",
        tags: ["Eco-Luxury", "Smart Home", "Future Real Estate"],
        image: "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=1200&h=800&fit=crop",
        authorId: "usr-agent-1",
        authorName: "Sarah Jenkins",
        authorAvatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&h=150&fit=crop",
        likes: 89,
        commentsCount: 0,
        createdAt: now
      }
    ],
    blogComments: [
      {
        id: "cmt-1",
        blogId: "blog-1",
        authorName: "Marcus Vance",
        authorAvatar: "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&h=150&fit=crop",
        content: "Outstanding writeup, Alexander. We are indeed seeing Malibu buyers bypass classical column layouts entirely for sleek concrete ridge villas.",
        createdAt: now
      },
      {
        id: "cmt-2",
        blogId: "blog-1",
        authorName: "Emma Watson",
        authorAvatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop",
        content: "Malibu's Obsidian Villa is the dream. The fluid integration with the oceanic shelf is breathtaking.",
        createdAt: now
      }
    ],
    messages: [
      {
        id: "msg-1",
        senderId: "usr-customer-1",
        receiverId: "usr-agent-1",
        content: "Hello Sarah, I'm highly interested in scheduling a viewing for 'The Obsidian Villa'. Is it available next Tuesday?",
        read: true,
        timestamp: "2026-07-20T08:30:00Z"
      },
      {
        id: "msg-2",
        senderId: "usr-agent-1",
        receiverId: "usr-customer-1",
        content: "Hi Emma! Yes, the Obsidian Villa is available. I would be delighted to host you for a private sunset tour. Shall we say Tuesday at 6:30 PM?",
        read: true,
        timestamp: "2026-07-20T08:45:00Z"
      },
      {
        id: "msg-3",
        senderId: "usr-customer-1",
        receiverId: "usr-agent-1",
        content: "That sounds absolutely perfect. Please send me the security gate details closer to the time. See you on Tuesday!",
        read: false,
        timestamp: "2026-07-20T09:02:00Z"
      }
    ],
    notifications: [
      {
        id: "ntf-1",
        userId: "usr-customer-1",
        title: "Tour Confirmed",
        content: "Your private tour for 'The Obsidian Villa' with Sarah Jenkins has been scheduled for Tuesday, July 21st, 6:30 PM.",
        read: false,
        type: "success",
        timestamp: now
      },
      {
        id: "ntf-2",
        userId: "usr-admin",
        title: "New Property Registered",
        content: "Agent Sarah Jenkins submitted a new listing proposal: 'The Obsidian Villa'. Approved automatically.",
        read: true,
        type: "info",
        timestamp: now
      }
    ],
    reviews: [
      {
        id: "rev-1",
        propertyId: "prop-obsidian",
        userId: "usr-customer-1",
        userName: "Emma Watson",
        userAvatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop",
        rating: 5,
        comment: "An exceptional structural triumph. My clients were completely spellbound during our initial survey. The beachfront lift is smooth and secure.",
        status: "approved",
        createdAt: now
      }
    ],
    invoices: [
      {
        id: "inv-10023",
        userId: "usr-customer-1",
        userName: "Emma Watson",
        planName: "Professional Plan (Yearly)",
        amount: 890,
        billingCycle: "yearly",
        status: "paid",
        date: "2026-06-20T11:23:44Z",
        transactionId: "ch_stripe_82348A92D019"
      }
    ],
    coupons: [
      {
        id: "cp-elite",
        code: "ELITEGOLD",
        discountType: "percentage",
        value: 15,
        expiryDate: "2027-01-01",
        active: true
      },
      {
        id: "cp-welcome",
        code: "WELCOME100",
        discountType: "fixed",
        value: 100,
        expiryDate: "2027-01-01",
        active: true
      }
    ],
    visitorCount: {
      total: 124500,
      monthly: [
        { month: "Jan", count: 8500 },
        { month: "Feb", count: 9800 },
        { month: "Mar", count: 12000 },
        { month: "Apr", count: 14500 },
        { month: "May", count: 17200 },
        { month: "Jun", count: 21000 },
        { month: "Jul", count: 22450 }
      ]
    }
  };
};

export class Database {
  private static instance: Database;
  private schema: DatabaseSchema;

  private constructor() {
    ensureFolderExists();
    if (fs.existsSync(DB_PATH)) {
      try {
        const raw = fs.readFileSync(DB_PATH, "utf8");
        this.schema = JSON.parse(raw);
      } catch (e) {
        console.error("Error reading database, seeding instead", e);
        this.schema = getInitialSeed();
        this.save();
      }
    } else {
      this.schema = getInitialSeed();
      this.save();
    }
  }

  public static getInstance(): Database {
    if (!Database.instance) {
      Database.instance = new Database();
    }
    return Database.instance;
  }

  public get(): DatabaseSchema {
    return this.schema;
  }

  public save(): void {
    ensureFolderExists();
    fs.writeFileSync(DB_PATH, JSON.stringify(this.schema, null, 2), "utf8");
  }
}
