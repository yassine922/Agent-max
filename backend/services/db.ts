import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_FILE_PATH = path.join(__dirname, '..', 'db_local.json');

// Types for our collections
export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'marketer' | 'viewer';
  organizationId: string;
  createdAt: string;
}

export interface Organization {
  id: string;
  name: string;
  tier: 'free' | 'starter' | 'pro' | 'enterprise';
  createdAt: string;
}

export interface SocialAccount {
  id: string;
  platform: 'facebook' | 'instagram' | 'google_ads';
  username: string;
  avatarUrl: string;
  status: 'connected' | 'disconnected';
  metrics: {
    followers?: number;
    reach?: number;
    ctr?: number;
  };
  connectedAt: string;
}

export interface AdCreative {
  id: string;
  headline: string;
  description: string;
  imageUrl?: string;
  callToAction: string; // e.g. "SHOP_NOW", "LEARN_MORE"
  ctr: number;
  status: 'active' | 'pending_approval' | 'paused';
}

export interface Campaign {
  id: string;
  name: string;
  platform: 'facebook' | 'instagram' | 'google_ads' | 'multi';
  status: 'active' | 'paused' | 'completed' | 'draft' | 'pending_approval';
  budget: number;
  spent: number;
  impressions: number;
  clicks: number;
  conversions: number;
  startDate: string;
  endDate: string;
  aiOptimizationNotes?: string;
  createdAt: string;
  autopilot?: boolean;
  adCreatives?: AdCreative[];
}

export interface ContentPost {
  id: string;
  title: string;
  body: string;
  platform: 'facebook' | 'instagram' | 'multi';
  scheduledFor?: string;
  status: 'published' | 'scheduled' | 'draft' | 'suggested';
  hashtags: string[];
  imageUrl?: string;
  engagement?: {
    likes: number;
    shares: number;
    comments: number;
  };
  createdAt: string;
}

export interface Lead {
  id: string;
  name: string;
  email: string;
  phone?: string;
  source: string; // e.g. Facebook campaign, Google Form
  score: number; // Lead score 1-100 (AI calculated)
  status: 'new' | 'contacted' | 'negotiating' | 'won' | 'lost';
  notes?: string;
  aiResponseSuggestion?: string;
  createdAt: string;
}

export interface AgentTask {
  id: string;
  title: string;
  description: string;
  type: 'audit' | 'optimization' | 'generation' | 'reporting';
  status: 'pending_approval' | 'running' | 'completed' | 'failed' | 'scheduled';
  requestedBy: string;
  approved: boolean;
  resultReport?: string;
  actionItems?: string[];
  createdAt: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'success';
  read: boolean;
  createdAt: string;
}

export interface AnalyticsData {
  dailyPerformance: {
    date: string;
    reach: number;
    clicks: number;
    conversions: number;
    spend: number;
  }[];
  platformBreakdown: {
    platform: string;
    reach: number;
    clicks: number;
    conversions: number;
    spend: number;
  }[];
}

interface DatabaseSchema {
  users: User[];
  organizations: Organization[];
  social_accounts: SocialAccount[];
  campaigns: Campaign[];
  content_posts: ContentPost[];
  leads: Lead[];
  agent_tasks: AgentTask[];
  notifications: Notification[];
  analytics: AnalyticsData;
  subscriptions: any[];
}

// Initial high-fidelity mock data to seed the platform
const SEED_DATA: DatabaseSchema = {
  users: [
    {
      id: "usr_1",
      email: "houcinebelhoul5@gmail.com",
      name: "Houcine Belhoul",
      role: "admin",
      organizationId: "org_1",
      createdAt: new Date().toISOString()
    }
  ],
  organizations: [
    {
      id: "org_1",
      name: "Zenith Marketing Group",
      tier: "pro",
      createdAt: new Date().toISOString()
    }
  ],
  social_accounts: [
    {
      id: "soc_fb_1",
      platform: "facebook",
      username: "Zenith Apparel Shop",
      avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop",
      status: "connected",
      metrics: { followers: 15400, reach: 45000 },
      connectedAt: "2026-05-10T12:00:00Z"
    },
    {
      id: "soc_ig_1",
      platform: "instagram",
      username: "@zenith_apparel",
      avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop",
      status: "connected",
      metrics: { followers: 28900, reach: 98000 },
      connectedAt: "2026-05-11T14:30:00Z"
    },
    {
      id: "soc_ga_1",
      platform: "google_ads",
      username: "Zenith Google Ads Network",
      avatarUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop",
      status: "connected",
      metrics: { ctr: 3.4 },
      connectedAt: "2026-05-12T09:15:00Z"
    }
  ],
  campaigns: [
    {
      id: "camp_1",
      name: "AI-Targeted Summer Product Launch",
      platform: "multi",
      status: "active",
      budget: 5000,
      spent: 2450,
      impressions: 112000,
      clicks: 4500,
      conversions: 320,
      startDate: "2026-06-01",
      endDate: "2026-06-30",
      aiOptimizationNotes: "AI model suggested raising bidding on mobile channels by 12% between 6 PM to 10 PM. This yielded a 15% increase in conversion rate during peak traffic hours.",
      createdAt: "2026-05-25T10:00:00Z",
      autopilot: true,
      adCreatives: [
        {
          id: "ad_1_1",
          headline: "Sustainable Summer Knits Arrive ☀️",
          description: "Elevate your summer wardrobe with premium Italian eco-cotton knits that breathe beautifully.",
          imageUrl: "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=600&h=400&fit=crop",
          callToAction: "SHOP_NOW",
          ctr: 4.8,
          status: "active"
        },
        {
          id: "ad_1_2",
          headline: "Breathable Eco-Craft Luxury 🌿",
          description: "Handcrafted knits ethically manufactured with zero waste. Free delivery worldwide this weekend only.",
          imageUrl: "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=600&h=400&fit=crop",
          callToAction: "SHOP_NOW",
          ctr: 5.6,
          status: "active"
        },
        {
          id: "ad_1_3",
          headline: "Up to 30% Off Sustainable Staples 🎁",
          description: "Join the slow-fashion movement in comfort. Crafted from pure organic materials. Shop our exclusive seasonal deals.",
          imageUrl: "https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=600&h=400&fit=crop",
          callToAction: "SHOP_NOW",
          ctr: 3.2,
          status: "pending_approval"
        }
      ]
    },
    {
      id: "camp_2",
      name: "Google Search Leads - Retargeting",
      platform: "google_ads",
      status: "active",
      budget: 3000,
      spent: 1800,
      impressions: 78000,
      clicks: 2900,
      conversions: 185,
      startDate: "2026-05-15",
      endDate: "2026-06-15",
      aiOptimizationNotes: "Adwords headlines optimized with high emotional triggers (e.g., 'Save hours weekly using Zenith AI'). Conversion costs dropped by 8% overall.",
      createdAt: "2026-05-10T11:00:00Z",
      autopilot: false,
      adCreatives: [
        {
          id: "ad_2_1",
          headline: "Struggling to Scale Your Brand? 📈",
          description: "Zenith combines autonomous agents and high-CTR automated funnels to double your retail reach securely.",
          imageUrl: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&h=400&fit=crop",
          callToAction: "LEARN_MORE",
          ctr: 3.1,
          status: "active"
        },
        {
          id: "ad_2_2",
          headline: "Meet Zenith AI Specialist 🤖",
          description: "Stop spending thousands on silent campaigns. Let our robot optimization suite negotiate optimal keywords and placements.",
          imageUrl: "https://images.unsplash.com/photo-1551434678-e076c223a692?w=600&h=400&fit=crop",
          callToAction: "SIGN_UP",
          ctr: 3.8,
          status: "active"
        }
      ]
    },
    {
      id: "camp_3",
      name: "Organic Re-engagement Drive",
      platform: "instagram",
      status: "paused",
      budget: 1000,
      spent: 980,
      impressions: 43000,
      clicks: 1800,
      conversions: 95,
      startDate: "2026-05-01",
      endDate: "2026-05-31",
      aiOptimizationNotes: "Video stories out-converted static carousel posts by 4x. Recommend structuring next budget to heavily prioritize portrait stories.",
      createdAt: "2026-04-20T08:00:00Z",
      autopilot: false,
      adCreatives: [
        {
          id: "ad_3_1",
          headline: "Bespoke Fashion Storyteller 🌸",
          description: "See the behind-the-scenes premium sewing process that defines the Zenith Apparel line.",
          imageUrl: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=600&h=400&fit=crop",
          callToAction: "LEARN_MORE",
          ctr: 4.1,
          status: "active"
        }
      ]
    }
  ],
  content_posts: [
    {
      id: "post_1",
      title: "Sustainable Fashion Highlights",
      body: "Discover the craftsmanship that goes into our new eco-knit collection. Each thread tells a story of renewability and timeless style. 🌱🧥 #EcoDesign #SustainableLuxury #SummerApparel",
      platform: "instagram",
      status: "published",
      hashtags: ["EcoDesign", "SustainableLuxury", "SummerApparel"],
      engagement: { likes: 1420, shares: 340, comments: 85 },
      createdAt: "2026-06-05T09:00:00Z"
    },
    {
      id: "post_2",
      title: "Marketing Strategy Essentials",
      body: "Struggling to scale your small business's digital presence? We've teamed up with industry specialists to provide an all-inclusive toolkit to optimize conversion rates on social channels.",
      platform: "facebook",
      status: "scheduled",
      scheduledFor: "2026-06-10T15:00:00Z",
      hashtags: ["ModernMarketer", "RetailOps", "BizTips"],
      createdAt: "2026-06-07T14:00:00Z"
    },
    {
      id: "post_3",
      title: "AI Automation Breakthroughs",
      body: "AI is reshaping how modern creators generate daily calendars. Automate drafting, research, and distribution with one workspace.",
      platform: "multi",
      status: "suggested",
      hashtags: ["AITech", "Workflow", "CreatorEconomy"],
      createdAt: "2026-06-08T10:00:00Z"
    }
  ],
  leads: [
    {
      id: "lead_1",
      name: "Alex Johnson",
      email: "alex.johnson@techcorp.com",
      phone: "+1 (555) 234-5678",
      source: "FB Summer Apparel",
      score: 87,
      status: "new",
      notes: "Engaged heavily with pricing. Viewed products 3 times.",
      aiResponseSuggestion: "Hey Alex! Glad you liked the Eco-knit summer collection! I can offer you a special first-time premium retail partner discount of 15% if you have 5 minutes to connect this week.",
      createdAt: "2026-06-08T03:15:00Z"
    },
    {
      id: "lead_2",
      name: "Samantha Miller",
      email: "samantha@millemedia.org",
      phone: "+1 (555) 987-1234",
      source: "Google Retargeting Ads",
      score: 94,
      status: "contacted",
      notes: "Inquired about enterprise agency rates.",
      aiResponseSuggestion: "Hi Samantha, thank you for checking out our enterprise suite. Let's schedule a dedicated demo workspace for Miller Media, focusing on campaign automation audits and customized KPI integrations.",
      createdAt: "2026-06-07T11:22:00Z"
    },
    {
      id: "lead_3",
      name: "Omar Farooq",
      email: "omar.farooq@digitallabs.ae",
      source: "IG Direct Lead Form",
      score: 62,
      status: "negotiating",
      notes: "Testing dashboard outputs.",
      aiResponseSuggestion: "Marhaban Omar! I've pre-analyzed your Instagram growth coordinates and see immense visual branding opportunity. Let's design an optimized launch plan tailor-made for DigitalLabs.",
      createdAt: "2026-06-06T15:45:00Z"
    }
  ],
  agent_tasks: [
    {
      id: "task_1",
      title: "Adwords Bid Optimization Audit",
      description: "Analyze budget allocations on Google Search campaigns against performance markers to propose a smart rebalance.",
      type: "optimization",
      status: "pending_approval",
      requestedBy: "houcinebelhoul5@gmail.com",
      approved: false,
      createdAt: "2026-06-08T12:00:00Z",
      actionItems: [
        "Decrease late-night click bidding cost limits by 20%",
        "Redistribute $450 saved to highly-performing conversion targets during afternoon zones",
        "Configure automated alerts for CPA fluctuations greater than 15%"
      ]
    },
    {
      id: "task_2",
      title: "Weekly Analytics Review Generator",
      description: "Gather multimanager account reach and write a consolidated report detailing weekly ROI and conversion trends.",
      type: "reporting",
      status: "completed",
      requestedBy: "System Schedule",
      approved: true,
      createdAt: "2026-06-07T23:59:59Z",
      resultReport: "### Performance Update Overview\n- **Slight Reach Expansion**: Across all channels combined, our audience interaction expanded by +8.4%.\n- **Optimized Spending**: Customer Acquisition Cost (CAC) was reduced from $12.30 to $11.15 due to active AI visual selection.\n- **Standouts**: Instagram stories had highly active commentary trends, yielding 110 of current leads."
    }
  ],
  notifications: [
    {
      id: "not_1",
      title: "Lead Acquisition Spike",
      message: "AI Campaign Zenith Apparel Summer Launch has collected +14 high-intent leads in the last 6 hours.",
      type: "success",
      read: false,
      createdAt: "2026-06-08T11:30:00Z"
    },
    {
      id: "not_2",
      title: "Google Ads Budget Advisory",
      message: "Your Search campaign is approaching 95% budget utilisation. Approve agent rebalancing suggestions to sustain target reach.",
      type: "warning",
      read: false,
      createdAt: "2026-06-08T09:00:00Z"
    }
  ],
  analytics: {
    dailyPerformance: [
      { date: "06-01", reach: 12000, clicks: 450, conversions: 22, spend: 180 },
      { date: "06-02", reach: 13500, clicks: 520, conversions: 31, spend: 190 },
      { date: "06-03", reach: 15100, clicks: 610, conversions: 38, spend: 200 },
      { date: "06-04", reach: 16800, clicks: 690, conversions: 45, spend: 220 },
      { date: "06-05", reach: 18200, clicks: 750, conversions: 51, spend: 240 },
      { date: "06-06", reach: 19500, clicks: 820, conversions: 58, spend: 260 },
      { date: "06-07", reach: 21000, clicks: 900, conversions: 65, spend: 280 },
      { date: "06-08", reach: 23200, clicks: 1020, conversions: 78, spend: 310 }
    ],
    platformBreakdown: [
      { platform: "Facebook", reach: 45000, clicks: 1920, conversions: 122, spend: 420 },
      { platform: "Instagram", reach: 98000, clicks: 4100, conversions: 295, spend: 680 },
      { platform: "Google Ads", reach: 46000, clicks: 3180, conversions: 193, spend: 1100 }
    ]
  },
  subscriptions: []
};

// Database utility manager
class DatabaseConnection {
  private cache: DatabaseSchema | null = null;

  constructor() {
    this.init();
  }

  private init() {
    try {
      if (!fs.existsSync(DB_FILE_PATH)) {
        fs.mkdirSync(path.dirname(DB_FILE_PATH), { recursive: true });
        this.saveData(SEED_DATA);
        this.cache = SEED_DATA;
      } else {
        const content = fs.readFileSync(DB_FILE_PATH, 'utf-8');
        this.cache = JSON.parse(content);
      }
    } catch (e) {
      console.error("Failed to initialize file-backed database:", e);
      this.cache = SEED_DATA;
    }
  }

  private saveData(data: DatabaseSchema) {
    try {
      fs.writeFileSync(DB_FILE_PATH, JSON.stringify(data, null, 2), 'utf-8');
    } catch (e) {
      console.error("Failed to write to local DB:", e);
    }
  }

  getDb(): DatabaseSchema {
    if (!this.cache) {
      this.init();
    }
    return this.cache || SEED_DATA;
  }

  // Model update helper
  updateDb(updater: (db: DatabaseSchema) => void) {
    const db = this.getDb();
    updater(db);
    this.saveData(db);
  }

  // Collection simulation
  collection<T extends keyof DatabaseSchema>(name: T): DatabaseSchema[T] {
    return this.getDb()[name];
  }
}

export const dbConnection = new DatabaseConnection();
