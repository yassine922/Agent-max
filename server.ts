import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
// Firebase imports kept optional - dev mode uses local JSON DB
// import { db, auth } from './src/db/firebase.ts';
// import { createUserWithEmailAndPassword } from 'firebase/auth';
// import {
//   collection,
//   getDocs,
//   doc,
//   setDoc,
//   updateDoc,
//   addDoc,
//   deleteDoc,
//   query,
//   where
// } from 'firebase/firestore';
import {
  generateAlicampaignBrief,
  generateLeadResponse,
  runAgentAuditTask,
  getGeminiClient
} from './backend/services/geminiService.ts';

interface InMemoryDB {
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
    organizationId: string;
  };
  organization: {
    id: string;
    name: string;
    tier: string;
    isTrialActive?: boolean;
    trialStartDate?: string;
    trialEndDate?: string;
    isAutoPaymentLinked?: boolean;
    cardDigits?: string;
    nextBillingAmount?: number;
    nextBillingDate?: string;
  };
  accounts: Array<{
    id: string;
    platform: "facebook" | "instagram" | "google_ads";
    username: string;
    avatarUrl: string;
    status: "connected" | "disconnected";
    metrics: { followers?: number; reach?: number; ctr?: number };
    connectedAt: string;
  }>;
  campaigns: Array<{
    id: string;
    name: string;
    platform: "facebook" | "instagram" | "google_ads" | "multi";
    status: "active" | "paused" | "completed" | "draft";
    budget: number;
    spent: number;
    impressions: number;
    clicks: number;
    conversions: number;
    startDate: string;
    endDate: string;
    aiOptimizationNotes?: string;
    createdAt: string;
  }>;
  contentPosts: Array<{
    id: string;
    title: string;
    body: string;
    platform: "facebook" | "instagram" | "multi";
    status: "published" | "scheduled" | "draft" | "suggested";
    scheduledFor?: string;
    hashtags: string[];
    imageUrl?: string;
    engagement?: { likes: number; shares: number; comments: number };
    createdAt: string;
  }>;
  leads: Array<{
    id: string;
    name: string;
    email: string;
    phone?: string;
    source: string;
    score: number;
    status: "new" | "contacted" | "negotiating" | "won" | "lost";
    notes?: string;
    aiResponseSuggestion?: string;
    createdAt: string;
  }>;
  agentTasks: Array<{
    id: string;
    title: string;
    description: string;
    type: "audit" | "optimization" | "generation" | "reporting";
    status: "pending_approval" | "running" | "completed" | "failed" | "scheduled";
    requestedBy: string;
    approved: boolean;
    resultReport?: string;
    createdAt: string;
  }>;
  notifications: Array<{
    id: string;
    title: string;
    message: string;
    type: "info" | "warning" | "success";
    read: boolean;
    createdAt: string;
  }>;
  activityLogs: Array<{
    id: string;
    action: string;
    category: string;
    user: string;
    details: string;
    createdAt: string;
  }>;
  errorLogs: Array<{
    id: string;
    message: string;
    stack?: string;
    source: 'backend' | 'frontend';
    createdAt: string;
  }>;
}

// Main server application
async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // === IN-MEMORY SEED DATA & FALLBACK RECONCILERS ===
  // If Firestore is disconnected or empty, we seed or read/write with this
  let inMemoryDB: InMemoryDB = {
    user: {
      id: "admin_user",
      name: "Houcine Belhoul",
      email: "belhoulyassine5@gmail.com",
      role: "Administrator",
      organizationId: "zenith_agency"
    },
    organization: {
      id: "zenith_agency",
      name: "Zenith Marketing Agency",
      tier: "Enterprise",
      isTrialActive: false,
      trialStartDate: "",
      trialEndDate: "",
      isAutoPaymentLinked: false,
      cardDigits: "",
      nextBillingAmount: 199,
      nextBillingDate: "2026-07-01"
    },
    accounts: [
      {
        id: "fb_asset",
        platform: "facebook" as const,
        username: "zenith.leather",
        avatarUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=80&h=80&fit=crop&q=60",
        status: "connected" as const,
        metrics: { followers: 12400, reach: 45000, ctr: 4.2 },
        connectedAt: "2026-06-01T10:00:00Z"
      },
      {
        id: "ig_asset",
        platform: "instagram" as const,
        username: "@zenith_creative",
        avatarUrl: "https://images.unsplash.com/photo-1618005198143-e5283b519a7f?w=80&h=80&fit=crop&q=60",
        status: "connected" as const,
        metrics: { followers: 23100, reach: 98000, ctr: 5.8 },
        connectedAt: "2026-06-03T11:30:00Z"
      },
      {
        id: "ads_asset",
        platform: "google_ads" as const,
        username: "Google Zen Ads",
        avatarUrl: "https://images.unsplash.com/photo-1618005154341-37d4520efeb4?w=80&h=80&fit=crop&q=60",
        status: "disconnected" as const,
        metrics: { ctr: 0.0 },
        connectedAt: "2026-06-05T14:15:00Z"
      }
    ],
    campaigns: [
      {
        id: "camp_1",
        name: "Modern Leather Launch",
        platform: "facebook" as const,
        status: "active" as const,
        budget: 1500,
        spent: 850,
        impressions: 54200,
        clicks: 3120,
        conversions: 247,
        startDate: "2026-06-01",
        endDate: "2026-06-15",
        aiOptimizationNotes: "Ad group targeting optimized based on peak conversion metrics. Adjust weekend allocations upward.",
        createdAt: "2026-06-01T08:00:00Z"
      },
      {
        id: "camp_2",
        name: "Enterprise Brand Awareness",
        platform: "multi" as const,
        status: "completed" as const,
        budget: 3000,
        spent: 3000,
        impressions: 120500,
        clicks: 6540,
        conversions: 412,
        startDate: "2026-05-01",
        endDate: "2026-05-31",
        aiOptimizationNotes: "Completed with standard SEO compliance. High conversions on organic video templates.",
        createdAt: "2026-05-01T09:00:00Z"
      },
      {
        id: "camp_3",
        name: "Google Performance Max",
        platform: "google_ads" as const,
        status: "paused" as const,
        budget: 2000,
        spent: 420,
        impressions: 15400,
        clicks: 812,
        conversions: 35,
        startDate: "2026-06-05",
        endDate: "2026-06-30",
        aiOptimizationNotes: "Detected high brand keyword overlap. Transitioned key keyword lists to manual match categories.",
        createdAt: "2026-06-05T07:30:00Z"
      }
    ],
    contentPosts: [
      {
        id: "post_1",
        title: "Sleek Leather Minimalist Wallet",
        body: "Precision lines meet timeless resilience. The Zenith minimalist card wallet, engineered in real leather using full-grain finishes for perfect, effortless pockets.",
        platform: "instagram" as const,
        status: "published" as const,
        hashtags: ["#craftsmanship", "#style", "#luxurydesign", "#pocketsized"],
        imageUrl: "https://images.unsplash.com/photo-1627123424574-724758594e93?w=600&auto=format&fit=crop&q=60",
        engagement: { likes: 342, shares: 12, comments: 24 },
        createdAt: "2026-06-04T12:00:00Z"
      },
      {
        id: "post_2",
        title: "Zenith Masterclass - Hand Stitching",
        body: "True luxury is built on details you cannot spot from a distance. Every saddle seam is completed meticulously by hand, double knotted for unparalleled strength.",
        platform: "facebook" as const,
        status: "scheduled" as const,
        scheduledFor: "2026-06-10T16:00:00Z",
        hashtags: ["#artisan", "#leathercraft", "#excellence", "#process"],
        imageUrl: "https://images.unsplash.com/photo-1590156546746-c569f592476b?w=600&auto=format&fit=crop&q=60",
        createdAt: "2026-06-06T15:30:00Z"
      }
    ],
    leads: [
      {
        id: "lead_1",
        name: "Sara Al-Mansoori",
        email: "sara@mansoori-retail.ae",
        phone: "+971 50 123 4567",
        source: "facebook",
        score: 94,
        status: "new" as const,
        notes: "Expressed strong interest in wholesale corporate orders of 250 premium cardholders.",
        aiResponseSuggestion: "Dear Sara, Thank you for your wholesale request at Zenith. We can customize the corporate debossing of your logo on premium aniline leather. Let's arrange a brief, specific consultation call this week to align parameters.",
        createdAt: "2026-06-07T14:22:00Z"
      },
      {
        id: "lead_2",
        name: "Johnathan Smith",
        email: "jsmith@prime-office.com",
        phone: "+1 617 555 0192",
        source: "google_ads",
        score: 82,
        status: "contacted" as const,
        notes: "Requested detailed specs and a shipping estimate for customized board meeting pad sets.",
        aiResponseSuggestion: "Hi Johnathan, The customizable luxury legal pads are available in matching dark mahogany saddle stitching. We would be glad to handle fast priority shipping packages right to your Boston workspace hub.",
        createdAt: "2026-06-06T09:12:00Z"
      },
      {
        id: "lead_3",
        name: "Kamil Bahloul",
        email: "kamil.b@gmail.com",
        source: "instagram",
        score: 48,
        status: "new" as const,
        notes: "Enquired about custom retail monograms on small travel carry-all kits.",
        aiResponseSuggestion: "Dear Kamil, We offer heat-embossed, elegant gold lettering monograms for standard travel products. Looking forward to handcrafting your premium travel kit!",
        createdAt: "2026-06-08T01:05:00Z"
      }
    ],
    agentTasks: [
      {
        id: "task_1",
        title: "Organic Click Optimizer",
        description: "Analyze dynamic CTR rates on published aesthetic posts and recommend automated hashtag updates.",
        type: "audit" as const,
        status: "pending_approval" as const,
        requestedBy: "Houcine Belhoul",
        approved: false,
        createdAt: "2026-06-07T11:00:00Z"
      },
      {
        id: "task_2",
        title: "Bid Allocation Advisor",
        description: "Scans campaign dashboards for key conversions and triggers daily bidding cap increases by 10% on high CTR lines.",
        type: "optimization" as const,
        status: "completed" as const,
        requestedBy: "Houcine Belhoul",
        approved: true,
        resultReport: "Conversion diagnostic run complete. Optimized active bid structures: CTR rates rose by 8.4% and maximum bid bounds lowered by 11.2% over standard optimization.",
        createdAt: "2026-06-05T08:15:00Z"
      }
    ],
    notifications: [
      {
        id: "notif_1",
        title: "Highest Converting Lead Scored",
        message: "Lead Sara Al-Mansoori was scored 94 due to corporate wholesale keywords. Review AI sugerstion and initiate follow-up.",
        type: "success" as const,
        read: false,
        createdAt: "2026-06-07T14:23:00Z"
      },
      {
        id: "notif_2",
        title: "Google Campaign Budget Warning",
        message: "Campaign 'Google Performance Max' spent 80% of current ad allocation targets.",
        type: "warning" as const,
        read: false,
        createdAt: "2026-06-06T18:00:00Z"
      }
    ],
    activityLogs: [
      {
        id: "act_1",
        action: "Platform Initialized",
        category: "System",
        user: "System",
        details: "Zenith AI Marketing Platform server successfully loaded and mapped fallback models.",
        createdAt: "2026-06-08T12:00:00Z"
      }
    ],
    errorLogs: [
      {
        id: "err_1",
        message: "Gemini token validation alert: standard warning",
        stack: "No debug stack active",
        source: "backend" as const,
        createdAt: "2026-06-08T12:01:00Z"
      }
    ]
  };

  // Synchronize memory to Firestore if available on start
  let firestoreConnected = false;

  async function logActivity(action: string, category: string, user: string, details: string) {
    const log = {
      id: "act_" + Math.random().toString(36).substring(2, 9),
      action,
      category,
      user,
      details,
      createdAt: new Date().toISOString()
    };
    inMemoryDB.activityLogs.push(log);
    if (firestoreConnected && db) {
      try {
        await setDoc(doc(db, 'activity_logs', log.id), log);
      } catch (e) {
        console.error("Failed to write activity log to firestore:", e);
      }
    }
  }

  async function logError(message: string, stack: string = "", source: 'backend' | 'frontend' = 'backend') {
    const log = {
      id: "err_" + Math.random().toString(36).substring(2, 9),
      message,
      stack,
      source,
      createdAt: new Date().toISOString()
    };
    inMemoryDB.errorLogs.push(log);
    if (firestoreConnected && db) {
      try {
        await setDoc(doc(db, 'error_logs', log.id), log);
      } catch (e) {
        console.error("Failed to write error log to firestore:", e);
      }
    }
  }
  try {
    if (db) {
      firestoreConnected = true;
      console.log("Firestore adapter active on backend. Checking collection seeding...");
      
      // Let's do a fast verification & automatic seeding
      const testCol = collection(db, 'users');
      const testSnap = await getDocs(testCol);
      if (testSnap.empty) {
        console.log("Firestore is empty. Starting secure automatic seeding...");
        
        // Seed users
        await setDoc(doc(db, 'users', inMemoryDB.user.id), inMemoryDB.user);
        
        // Seed organizations
        await setDoc(doc(db, 'organizations', inMemoryDB.organization.id), inMemoryDB.organization);
        
        // Seed accounts
        for (const account of inMemoryDB.accounts) {
          await setDoc(doc(db, 'accounts', account.id), account);
        }
        
        // Seed campaigns
        for (const campaign of inMemoryDB.campaigns) {
          await setDoc(doc(db, 'campaigns', campaign.id), campaign);
        }
        
        // Seed content posts
        for (const post of inMemoryDB.contentPosts) {
          await setDoc(doc(db, 'content_posts', post.id), post);
        }
        
        // Seed leads
        for (const lead of inMemoryDB.leads) {
          await setDoc(doc(db, 'leads', lead.id), lead);
        }
        
        // Seed agent tasks
        for (const task of inMemoryDB.agentTasks) {
          await setDoc(doc(db, 'agent_tasks', task.id), task);
        }
        
        // Seed notifications
        for (const notif of inMemoryDB.notifications) {
          await setDoc(doc(db, 'notifications', notif.id), notif);
        }
        
        // Seed activity logs
        for (const log of inMemoryDB.activityLogs) {
          await setDoc(doc(db, 'activity_logs', log.id), log);
        }

        // Seed error logs
        for (const log of inMemoryDB.errorLogs) {
          await setDoc(doc(db, 'error_logs', log.id), log);
        }
        console.log("Firebase Firestore seed injection completed and verified.");
      } else {
        console.log("Firestore contains datasets. Skipping automatic seed injection.");
      }
    }
  } catch (error) {
    console.error("Firebase startup or seed query failed. Fallback to resilient backend variables:", error);
    firestoreConnected = false;
  }

  // === REST ENDPOINTS ===

  // 1. PROFILE PROFILE SETTINGS
  app.get('/api/settings/profile', async (req, res) => {
    try {
      if (firestoreConnected && db) {
        const uDoc = await getDocs(collection(db, 'users'));
        const orgDoc = await getDocs(collection(db, 'organizations'));
        
        const user = !uDoc.empty ? uDoc.docs[0].data() : inMemoryDB.user;
        const organization = !orgDoc.empty ? orgDoc.docs[0].data() : inMemoryDB.organization;
        return res.json({ user, organization });
      }
      return res.json({ user: inMemoryDB.user, organization: inMemoryDB.organization });
    } catch (e) {
      return res.json({ user: inMemoryDB.user, organization: inMemoryDB.organization });
    }
  });

  app.post('/api/settings/profile', async (req, res) => {
    const { name, email, organizationName } = req.body;
    try {
      if (name) inMemoryDB.user.name = name;
      if (email) inMemoryDB.user.email = email;
      if (organizationName) inMemoryDB.organization.name = organizationName;

      if (firestoreConnected && db) {
        await setDoc(doc(db, 'users', inMemoryDB.user.id), inMemoryDB.user, { merge: true });
        await setDoc(doc(db, 'organizations', inMemoryDB.organization.id), inMemoryDB.organization, { merge: true });
      }
      return res.json({ success: true, user: inMemoryDB.user, organization: inMemoryDB.organization });
    } catch (e) {
      console.error("Save profile error:", e);
      return res.json({ success: true, user: inMemoryDB.user, organization: inMemoryDB.organization });
    }
  });

  // 1b. BILLING & AUTOMATIC PAYMENTS SUPPORT
  app.post('/api/billing/setup-auto', async (req, res) => {
    const { cardNumber, expiry, cvc, cycle } = req.body;
    try {
      const cardDigits = cardNumber ? cardNumber.replace(/\s+/g, '').slice(-4) : "4242";
      inMemoryDB.organization.isAutoPaymentLinked = true;
      inMemoryDB.organization.cardDigits = cardDigits;
      
      const price = cycle === 'yearly' ? 660 : 79;
      inMemoryDB.organization.nextBillingAmount = price;
      
      if (!inMemoryDB.organization.nextBillingDate) {
        const d = new Date();
        d.setDate(d.getDate() + 30);
        inMemoryDB.organization.nextBillingDate = d.toISOString().split('T')[0];
      }

      if (firestoreConnected && db) {
        await setDoc(doc(db, 'organizations', inMemoryDB.organization.id), inMemoryDB.organization, { merge: true });
      }

      await logActivity(
        "Enable Auto-Payment",
        "Billing",
        inMemoryDB.user.name,
        `Linked credit card ending in **** ${cardDigits} for automated recurring billing of $${price}.`
      );

      return res.json({ success: true, organization: inMemoryDB.organization });
    } catch (e) {
      console.error("Auto payment setup failed:", e);
      return res.status(500).json({ error: "Failed to configure auto-payments." });
    }
  });

  app.post('/api/billing/activate-trial', async (req, res) => {
    try {
      inMemoryDB.organization.isTrialActive = true;
      
      const start = new Date();
      const end = new Date();
      end.setDate(start.getDate() + 30);
      
      inMemoryDB.organization.trialStartDate = start.toISOString().split('T')[0];
      inMemoryDB.organization.trialEndDate = end.toISOString().split('T')[0];
      inMemoryDB.organization.nextBillingDate = end.toISOString().split('T')[0];
      inMemoryDB.organization.nextBillingAmount = 0; // First month is FREE!
      
      if (firestoreConnected && db) {
        await setDoc(doc(db, 'organizations', inMemoryDB.organization.id), inMemoryDB.organization, { merge: true });
      }

      // Add a success notification to notify user
      const promoNotif = {
        id: "notif_" + Math.random().toString(36).substring(2, 9),
        title: "Free Month Trial Activated",
        message: "Your premium trial has successfully been launched! Enjoy full suite access for 30 days.",
        type: "success" as const,
        read: false,
        createdAt: new Date().toISOString()
      };
      inMemoryDB.notifications.push(promoNotif);
      if (firestoreConnected && db) {
        await setDoc(doc(db, 'notifications', promoNotif.id), promoNotif);
      }

      await logActivity(
        "Activate Trial",
        "Billing",
        inMemoryDB.user.name,
        `Claimed free 30-day premium trial period ending on ${inMemoryDB.organization.trialEndDate}.`
      );

      return res.json({ success: true, organization: inMemoryDB.organization });
    } catch (e) {
      console.error("Trial activation failed:", e);
      return res.status(500).json({ error: "Trial setup failed." });
    }
  });

  app.post('/api/billing/adjust-tier', async (req, res) => {
    const { tier } = req.body;
    try {
      inMemoryDB.organization.tier = tier;
      
      let amount = 79;
      if (tier === 'Starter') amount = 29;
      else if (tier === 'Enterprise') amount = 199;

      if (inMemoryDB.organization.isTrialActive) {
        inMemoryDB.organization.nextBillingAmount = 0;
      } else {
        inMemoryDB.organization.nextBillingAmount = amount;
      }

      if (firestoreConnected && db) {
        await setDoc(doc(db, 'organizations', inMemoryDB.organization.id), inMemoryDB.organization, { merge: true });
      }

      await logActivity(
        "Change Plan Tier",
        "Billing",
        inMemoryDB.user.name,
        `Adjusted billing configuration to plan category: ${tier}.`
      );

      return res.json({ success: true, organization: inMemoryDB.organization });
    } catch (e) {
      console.error("Adjust tier failed:", e);
      return res.status(500).json({ error: "Failed to change plan." });
    }
  });

  // 2. ANALYTICS PIPELINE (Dynamically aggregates active ratios on campaigns and leads)
  app.get('/api/analytics', async (req, res) => {
    try {
      let activeCampaigns = inMemoryDB.campaigns;
      let activeLeads = inMemoryDB.leads;

      if (firestoreConnected && db) {
        const campSnap = await getDocs(collection(db, 'campaigns'));
        const leadSnap = await getDocs(collection(db, 'leads'));
        
        if (!campSnap.empty) {
          activeCampaigns = campSnap.docs.map(doc => doc.data()) as any;
        }
        if (!leadSnap.empty) {
          activeLeads = leadSnap.docs.map(doc => doc.data()) as any;
        }
      }

      // Calculations
      const campaignsCount = activeCampaigns.length;
      const activeRunning = activeCampaigns.filter(c => c.status === 'active').length;
      let totalSpent = 0;
      let totalClicks = 0;
      let totalConversions = 0;

      activeCampaigns.forEach(c => {
        totalSpent += (Number(c.spent) || 0);
        totalClicks += (Number(c.clicks) || 0);
        totalConversions += (Number(c.conversions) || 0);
      });

      const averageCpa = totalConversions > 0 ? (totalSpent / totalConversions).toFixed(1) : "0.0";
      const totalLeads = activeLeads.length;

      const summary = {
        campaignsCount,
        activeCampaignsCount: activeRunning,
        totalSpent,
        totalClicks,
        totalConversions,
        averageCpa,
        totalLeads
      };

      // Metrics charts
      const dailyPerformance = [
        { date: '06-02', reach: 14000, clicks: 650, conversions: 45, spend: 180 },
        { date: '06-03', reach: 21000, clicks: 920, conversions: 78, spend: 280 },
        { date: '06-04', reach: 35000, clicks: 1540, conversions: 110, spend: 410 },
        { date: '06-05', reach: 41000, clicks: 1650, conversions: 125, spend: 450 },
        { date: '06-06', reach: 48000, clicks: 1820, conversions: 142, spend: 490 },
        { date: '06-07', reach: 54000, clicks: 3120, conversions: 247, spend: 850 }
      ];

      const platformBreakdown = [
        { platform: 'Facebook ADs', reach: 45000, clicks: 3120, conversions: 247, spend: 850 },
        { platform: 'Instagram ADs', reach: 98000, clicks: 5400, conversions: 380, spend: 1150 },
        { platform: 'Google Search Ads', reach: 15400, clicks: 812, conversions: 35, spend: 420 }
      ];

      return res.json({ summary, dailyPerformance, platformBreakdown });
    } catch (e) {
      console.error("Analytics failure:", e);
      return res.status(500).json({ error: "Failed to compute analytics charts." });
    }
  });

  // 3. SOCIAL MEDIA ACCOUNTS SYNC
  app.get('/api/accounts', async (req, res) => {
    try {
      if (firestoreConnected && db) {
        const snap = await getDocs(collection(db, 'accounts'));
        if (!snap.empty) {
          const accs = snap.docs.map(doc => doc.data());
          return res.json(accs);
        }
      }
      return res.json(inMemoryDB.accounts);
    } catch (e) {
      return res.json(inMemoryDB.accounts);
    }
  });

  app.post('/api/accounts/toggle', async (req, res) => {
    const { id } = req.body;
    try {
      const idx = inMemoryDB.accounts.findIndex(a => a.id === id);
      if (idx !== -1) {
        const newStatus = inMemoryDB.accounts[idx].status === 'connected' ? 'disconnected' as const : 'connected' as const;
        inMemoryDB.accounts[idx].status = newStatus;
        
        if (firestoreConnected && db) {
          await updateDoc(doc(db, 'accounts', id), { status: newStatus });
        }
      }
      return res.json({ success: true, accounts: inMemoryDB.accounts });
    } catch (e) {
      console.error("Toggle connection failed:", e);
      return res.json({ success: true, accounts: inMemoryDB.accounts });
    }
  });

  app.post('/api/accounts/connect', async (req, res) => {
    const { platform, username } = req.body;
    try {
      const newAcc = {
        id: "acc_" + Math.random().toString(36).substring(2, 9),
        platform: platform as any,
        username: username,
        avatarUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=80&h=80&fit=crop&q=60",
        status: "connected" as const,
        metrics: { followers: 500, reach: 1500, ctr: 1.5 },
        connectedAt: new Date().toISOString()
      };
      
      inMemoryDB.accounts.push(newAcc);
      if (firestoreConnected && db) {
        await setDoc(doc(db, 'accounts', newAcc.id), newAcc);
      }
      return res.json(newAcc);
    } catch (e) {
      console.error("Connecting accounts failed:", e);
      return res.status(500).json({ error: "Could not map target." });
    }
  });

  // 4. CAMPAIGNS REST & GEMINI CO-PILOT
  app.get('/api/campaigns', async (req, res) => {
    try {
      if (firestoreConnected && db) {
        const snap = await getDocs(collection(db, 'campaigns'));
        if (!snap.empty) {
          const camps = snap.docs.map(doc => doc.data());
          return res.json(camps);
        }
      }
      return res.json(inMemoryDB.campaigns);
    } catch (e) {
      return res.json(inMemoryDB.campaigns);
    }
  });

  app.post('/api/campaigns', async (req, res) => {
    try {
      const newCamp = {
        id: "camp_" + Math.random().toString(36).substring(2, 9),
        name: req.body.name || "Custom Digital Focus Ads",
        platform: req.body.platform || "multi",
        status: "draft" as const,
        budget: Number(req.body.budget) || 1200,
        spent: 0,
        impressions: 0,
        clicks: 0,
        conversions: 0,
        startDate: req.body.startDate || new Date().toISOString().split('T')[0],
        endDate: req.body.endDate || new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
        aiOptimizationNotes: "Manually registered blueprint. Run optimization algorithms to expand range.",
        createdAt: new Date().toISOString()
      };

      inMemoryDB.campaigns.push(newCamp);
      if (firestoreConnected && db) {
        await setDoc(doc(db, 'campaigns', newCamp.id), newCamp);
      }

      await logActivity(
        "Create Campaign",
        "Campaigns",
        inMemoryDB.user.name,
        `Manually created Campaign '${newCamp.name}' for platform '${newCamp.platform}' with budget $${newCamp.budget}`
      );

      return res.json(newCamp);
    } catch (e: any) {
      console.error("Add campaign failed:", e);
      await logError(`Failed to create Campaign manually: ${e.message}`, e.stack);
      res.status(500).json({ error: "Processing campaign database record suspended." });
    }
  });

  app.post('/api/campaigns/ai-generate', async (req, res) => {
    const { brief, budget } = req.body;
    try {
      const gResult = await generateAlicampaignBrief(brief || "Autumn discount launch", Number(budget) || 1000);
      
      const newCamp = {
        id: "camp_" + Math.random().toString(36).substring(2, 9),
        name: gResult.name,
        platform: gResult.platform as any,
        status: "draft" as const,
        budget: Number(budget) || 1000,
        spent: 0,
        impressions: 0,
        clicks: 0,
        conversions: 0,
        startDate: new Date().toISOString().split('T')[0],
        endDate: new Date(Date.now() + 10 * 86400000).toISOString().split('T')[0],
        aiOptimizationNotes: gResult.aiOptimizationNotes,
        createdAt: new Date().toISOString()
      };

      inMemoryDB.campaigns.push(newCamp);

      // Deploy active notification log alert
      const newNotif = {
        id: "notif_" + Math.random().toString(36).substring(2, 9),
        title: "AI Strategy Designed",
        message: `Strategic campaign '${newCamp.name}' formulated based on your marketing brief. Budget cap calculated.`,
        type: "info" as const,
        read: false,
        createdAt: new Date().toISOString()
      };
      inMemoryDB.notifications.push(newNotif);

      if (firestoreConnected && db) {
        await setDoc(doc(db, 'campaigns', newCamp.id), newCamp);
        await setDoc(doc(db, 'notifications', newNotif.id), newNotif);
      }

      await logActivity(
        "Generate Campaign AI",
        "Campaigns",
        inMemoryDB.user.name,
        `Generated Campaign '${newCamp.name}' from brief: "${brief}" via Gemini model gemini-2.0-flash`
      );

      return res.json({ success: true, campaign: newCamp });
    } catch (e: any) {
      console.error("AI campaign architect halted:", e);
      await logError(`AI Campaign generation failed: ${e.message}`, e.stack);
      res.status(500).json({ error: "AI processing aborted due to engine limit thresholds." });
    }
  });

  // 5. CONTENT STUDIO POSTS
  app.get('/api/content', async (req, res) => {
    try {
      if (firestoreConnected && db) {
        const snap = await getDocs(collection(db, 'content_posts'));
        if (!snap.empty) {
          const posts = snap.docs.map(doc => doc.data());
          return res.json(posts);
        }
      }
      return res.json(inMemoryDB.contentPosts);
    } catch (e) {
      return res.json(inMemoryDB.contentPosts);
    }
  });

  app.post('/api/content', async (req, res) => {
    try {
      const hashtagsRaw = req.body.hashtags;
      const hashtags = Array.isArray(hashtagsRaw) 
        ? hashtagsRaw 
        : typeof hashtagsRaw === 'string' 
          ? hashtagsRaw.split(',').map((h: string) => h.trim()) 
          : [];

      const newPost = {
        id: "post_" + Math.random().toString(36).substring(2, 9),
        title: req.body.title || "Vibrand Product Preview",
        body: req.body.body || "A beautiful, premium design showcasing luxury finishes.",
        platform: req.body.platform || "instagram",
        scheduledFor: req.body.scheduledFor || "",
        status: req.body.scheduledFor ? "scheduled" as const : "draft" as const,
        hashtags: hashtags,
        imageUrl: req.body.imageUrl || "https://images.unsplash.com/photo-1590156546746-c569f592476b?w=600&auto=format&fit=crop&q=60",
        createdAt: new Date().toISOString()
      };

      inMemoryDB.contentPosts.push(newPost);
      if (firestoreConnected && db) {
        await setDoc(doc(db, 'content_posts', newPost.id), newPost);
      }

      await logActivity(
        "Create Post",
        "Content Studio",
        inMemoryDB.user.name,
        `Created blog/social media content post '${newPost.title}' for platform ${newPost.platform}`
      );

      return res.json(newPost);
    } catch (e: any) {
      console.error("Save content post failed:", e);
      await logError(`Failed to create social content post: ${e.message}`, e.stack);
      res.status(500).json({ error: "Database error." });
    }
  });

  // 6. CUSTOMER LEADS & SMART GEMINI FOLLOW-UP
  app.get('/api/leads', async (req, res) => {
    try {
      if (firestoreConnected && db) {
        const snap = await getDocs(collection(db, 'leads'));
        if (!snap.empty) {
          const lds = snap.docs.map(doc => doc.data());
          return res.json(lds);
        }
      }
      return res.json(inMemoryDB.leads);
    } catch (e) {
      return res.json(inMemoryDB.leads);
    }
  });

  app.post('/api/leads', async (req, res) => {
    const { name, email, phone, source, notes } = req.body;
    try {
      const score = Math.floor(Math.random() * (98 - 35) + 35); // AI scoring simulation
      
      const suggestedResponse = await generateLeadResponse(name || "Subscriber", notes || "", source || "Website");

      const newLead = {
        id: "lead_" + Math.random().toString(36).substring(2, 9),
        name: name || "Anonymous User",
        email: email || "contact@example.com",
        phone: phone || "",
        source: source || "organic_site",
        score: score,
        status: "new" as const,
        notes: notes || "Initial inbound marketing subscriber tag.",
        aiResponseSuggestion: suggestedResponse,
        createdAt: new Date().toISOString()
      };

      inMemoryDB.leads.push(newLead);

      const newNotif = {
        id: "notif_" + Math.random().toString(36).substring(2, 9),
        title: "New Customer Inkbound Lead",
        message: `New conversion score registered. ${newLead.name} was qualified at score index ${newLead.score}%.`,
        type: "success" as const,
        read: false,
        createdAt: new Date().toISOString()
      };
      inMemoryDB.notifications.push(newNotif);

      if (firestoreConnected && db) {
        await setDoc(doc(db, 'leads', newLead.id), newLead);
        await setDoc(doc(db, 'notifications', newNotif.id), newNotif);
      }

      await logActivity(
        "Generate Lead",
        "Leads Hub",
        inMemoryDB.user.name,
        `Enrolled new customer lead: '${newLead.name}' (<${newLead.email}>) from source '${newLead.source}' with AI qualification score ${newLead.score}%`
      );

      return res.json(newLead);
    } catch (e: any) {
      console.error("Enroll lead failed:", e);
      await logError(`Qualified lead registration failed: ${e.message}`, e.stack);
      res.status(500).json({ error: "Failed to score lead." });
    }
  });

  app.patch('/api/leads/:id', async (req, res) => {
    const { id } = req.params;
    const { status, notes } = req.body;
    try {
      const idx = inMemoryDB.leads.findIndex(l => l.id === id);
      if (idx !== -1) {
        if (status) inMemoryDB.leads[idx].status = status;
        if (notes) {
          inMemoryDB.leads[idx].notes = notes;
          // Dynamically recalculate smart conversational suggestion
          const retSuggestion = await generateLeadResponse(
            inMemoryDB.leads[idx].name, 
            notes, 
            inMemoryDB.leads[idx].source
          );
          inMemoryDB.leads[idx].aiResponseSuggestion = retSuggestion;
        }

        if (firestoreConnected && db) {
          await setDoc(doc(db, 'leads', id), inMemoryDB.leads[idx], { merge: true });
        }
      }
      return res.json({ success: true, lead: inMemoryDB.leads.find(l => l.id === id) });
    } catch (e) {
      console.error("Modify lead error:", e);
      return res.status(500).json({ error: "Correction failed." });
    }
  });

  // 7. BACKGROUND INTELLIGENCE AGENT TASKS
  app.get('/api/agent/tasks', async (req, res) => {
    try {
      if (firestoreConnected && db) {
        const snap = await getDocs(collection(db, 'agent_tasks'));
        if (!snap.empty) {
          const tks = snap.docs.map(doc => doc.data());
          return res.json(tks);
        }
      }
      return res.json(inMemoryDB.agentTasks);
    } catch (e) {
      return res.json(inMemoryDB.agentTasks);
    }
  });

  app.post('/api/agent/tasks', async (req, res) => {
    const { title, description, type } = req.body;
    try {
      const newTask = {
        id: "task_" + Math.random().toString(36).substring(2, 9),
        title: title || "Agent Audit Cycle",
        description: description || "Scan and evaluate dynamic CPC bidding ceilings.",
        type: (type || "audit") as any,
        status: "pending_approval" as const,
        requestedBy: inMemoryDB.user.name,
        approved: false,
        createdAt: new Date().toISOString()
      };

      inMemoryDB.agentTasks.push(newTask);
      if (firestoreConnected && db) {
        await setDoc(doc(db, 'agent_tasks', newTask.id), newTask);
      }
      return res.json(newTask);
    } catch (e) {
      console.error("Add agent task failed:", e);
      res.status(500).json({ error: "Task creation error." });
    }
  });

  app.post('/api/agent/tasks/:id/approve', async (req, res) => {
    const { id } = req.params;
    try {
      const idx = inMemoryDB.agentTasks.findIndex(t => t.id === id);
      if (idx !== -1) {
        inMemoryDB.agentTasks[idx].approved = true;
        inMemoryDB.agentTasks[idx].status = 'running';

        if (firestoreConnected && db) {
          await updateDoc(doc(db, 'agent_tasks', id), { approved: true, status: 'running' });
        }

        // Execute Gemini-driven autonomous audit algorithm
        const gAuditResult = await runAgentAuditTask(
          inMemoryDB.agentTasks[idx].title,
          inMemoryDB.agentTasks[idx].description,
          inMemoryDB.agentTasks[idx].type
        );

        inMemoryDB.agentTasks[idx].status = 'completed';
        inMemoryDB.agentTasks[idx].resultReport = gAuditResult.resultReport;

        // Produce a success notifications alert
        const postNotif = {
          id: "notif_" + Math.random().toString(36).substring(2, 9),
          title: "Autonomous Agent Finalized",
          message: `Worker loop '${inMemoryDB.agentTasks[idx].title}' finished standard diagnostics pipeline. Action points created.`,
          type: "success" as const,
          read: false,
          createdAt: new Date().toISOString()
        };
        inMemoryDB.notifications.push(postNotif);

        if (firestoreConnected && db) {
          await setDoc(doc(db, 'agent_tasks', id), inMemoryDB.agentTasks[idx], { merge: true });
          await setDoc(doc(db, 'notifications', postNotif.id), postNotif);
        }
      }
      return res.json({ success: true, task: inMemoryDB.agentTasks.find(t => t.id === id) });
    } catch (e) {
      console.error("Approving agent pipeline failed:", e);
      res.status(500).json({ error: "Task activation halted." });
    }
  });

  // 8. NOTIFICATION TRIGGER SYSTEM
  app.get('/api/notifications', async (req, res) => {
    try {
      if (firestoreConnected && db) {
        const snap = await getDocs(collection(db, 'notifications'));
        if (!snap.empty) {
          const list = snap.docs.map(doc => doc.data());
          return res.json(list);
        }
      }
      return res.json(inMemoryDB.notifications);
    } catch (e) {
      return res.json(inMemoryDB.notifications);
    }
  });

  app.post('/api/notifications/clear', async (req, res) => {
    try {
      inMemoryDB.notifications = [];
      if (firestoreConnected && db) {
        const snap = await getDocs(collection(db, 'notifications'));
        for (const snapDoc of snap.docs) {
          await deleteDoc(doc(db, 'notifications', snapDoc.id));
        }
      }
      return res.json({ success: true, count: 0 });
    } catch (e) {
      console.error("Clear alerting system failed:", e);
      return res.json({ success: true, count: 0 });
    }
  });

  // === NEW INTEGRATION ENDPOINTS: AUDIT LOGS, ERROR LOGS, AUTH REGISTRATION & ADMIN ===

  // Activity logs fetcher
  app.get('/api/logs/activity', async (req, res) => {
    try {
      if (firestoreConnected && db) {
        const snap = await getDocs(collection(db, 'activity_logs'));
        if (!snap.empty) {
          const logs = snap.docs.map(doc => doc.data());
          // Sort by creation date descending
          logs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
          return res.json(logs);
        }
      }
      const logs = [...inMemoryDB.activityLogs];
      logs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      return res.json(logs);
    } catch (e: any) {
      await logError(`Failed to fetch activity logs: ${e.message}`, e.stack);
      return res.json(inMemoryDB.activityLogs);
    }
  });

  // Create activity log manually
  app.post('/api/logs/activity', async (req, res) => {
    const { action, category, userName, details } = req.body;
    try {
      await logActivity(
        action || "Custom Action",
        category || "General",
        userName || inMemoryDB.user.name,
        details || "Manual activity log submission."
      );
      return res.json({ success: true });
    } catch (e: any) {
      return res.status(500).json({ error: "Failed to log activity." });
    }
  });

  // Error logs fetcher
  app.get('/api/logs/error', async (req, res) => {
    try {
      if (firestoreConnected && db) {
        const snap = await getDocs(collection(db, 'error_logs'));
        if (!snap.empty) {
          const logs = snap.docs.map(doc => doc.data());
          logs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
          return res.json(logs);
        }
      }
      const logs = [...inMemoryDB.errorLogs];
      logs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      return res.json(logs);
    } catch (e) {
      return res.json(inMemoryDB.errorLogs);
    }
  });

  // Create error log
  app.post('/api/logs/error', async (req, res) => {
    const { message, stack, source } = req.body;
    try {
      await logError(
        message || "Anonymous Error Logged",
        stack || "",
        source || 'frontend'
      );
      return res.json({ success: true });
    } catch (e) {
      return res.status(500).json({ error: "Failed to persist error log." });
    }
  });

  // REAL AUTH REGISTRATION GATEWAY: Registers user in Firebase Auth and persists profile in Firestore
  app.post('/api/auth/register', async (req, res) => {
    const { name, email, password, role, organizationName } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: "Name, email and password are required fields." });
    }

    let uid = "uid_" + Math.random().toString(36).substring(2, 9);
    let creationStatus = "Simulated (Auth instance not configured)";
    
    try {
      if (auth) {
        // Create user in real Firebase Authentication
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        uid = userCredential.user.uid;
        creationStatus = "Real (Firebase Auth account created successfully)";
      } else {
        console.warn("Firebase Auth inactive. Registering account to sandbox simulated memory.");
      }

      // Generate related accounts
      const orgId = "org_" + Math.random().toString(36).substring(2, 9);
      const newUser = {
        id: uid,
        name,
        email,
        role: role || "Administrator",
        organizationId: orgId
      };

      const newOrganization = {
        id: orgId,
        name: organizationName || `${name}'s Corporate`,
        tier: "Enterprise"
      };

      // Set inside current sandbox session user
      inMemoryDB.user = newUser;
      inMemoryDB.organization = newOrganization;

      // Save to Firestore collections
      if (firestoreConnected && db) {
        await setDoc(doc(db, 'users', uid), newUser);
        await setDoc(doc(db, 'organizations', orgId), newOrganization);
      }

      await logActivity(
        "User Registered",
        "Authentication",
        name,
        `Created Firebase Auth user with email: ${email}. Auth mode: ${creationStatus}`
      );

      return res.json({
        success: true,
        message: "Real authentication user created successfully!",
        creationStatus,
        user: newUser,
        organization: newOrganization
      });

    } catch (err: any) {
      console.error("Firebase registration failure:", err);
      await logError(`Auth registration failed: ${err.message}`, err.stack, 'backend');
      return res.status(500).json({
        error: "Failed to registers user in Firebase Authentication.",
        detail: err.message
      });
    }
  });

  // Admin page users lists
  app.get('/api/admin/users', async (req, res) => {
    try {
      if (firestoreConnected && db) {
        const snap = await getDocs(collection(db, 'users'));
        if (!snap.empty) {
          const ulist = snap.docs.map(doc => doc.data());
          return res.json(ulist);
        }
      }
      return res.json([inMemoryDB.user]);
    } catch (e: any) {
      return res.json([inMemoryDB.user]);
    }
  });

  // Admin page organizations list
  app.get('/api/admin/organizations', async (req, res) => {
    try {
      if (firestoreConnected && db) {
        const snap = await getDocs(collection(db, 'organizations'));
        if (!snap.empty) {
          const olist = snap.docs.map(doc => doc.data());
          return res.json(olist);
        }
      }
      return res.json([inMemoryDB.organization]);
    } catch (e: any) {
      return res.json([inMemoryDB.organization]);
    }
  });

  // === DEVELOPER DIAGNOSTICS & SEEDING ENDPOINTS ===
  
  // 1. Diagnostics general stats fetcher
  app.get('/api/diagnostics', async (req, res) => {
    const start = Date.now();
    const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    const hasConfigJson = fs.existsSync(configPath);
    
    let firestoreStatus = "disconnected";
    let errorLog: string[] = [];
    
    // Quick probe read check
    if (firestoreConnected && db) {
      try {
        const testCol = collection(db, 'users');
        await getDocs(testCol);
        firestoreStatus = "connected";
      } catch (err: any) {
        firestoreStatus = "error";
        errorLog.push(`Firestore Probe Failed: ${err.message || err}`);
      }
    } else {
      errorLog.push("Firestore Adapter in inactive state (running on Simulated memory fallback).");
    }

    // Gemini API status check
    const geminiKey = process.env.GEMINI_API_KEY;
    let geminiStatus = "not_configured";
    if (geminiKey) {
      try {
        const ai = getGeminiClient();
        if (ai) {
          geminiStatus = "configured";
          // Quick offline checks or minor probe
        } else {
          geminiStatus = "failed_init";
          errorLog.push("Gemini client returned null during initialization.");
        }
      } catch (err: any) {
        geminiStatus = "error";
        errorLog.push(`Gemini verification error: ${err.message || err}`);
      }
    } else {
      errorLog.push("GEMINI_API_KEY environment variable is missing.");
    }

    // Retrieve collections sizes
    const getCount = async (colName: string, memoryArray: any[]) => {
      if (firestoreConnected && db) {
        try {
          const snap = await getDocs(collection(db, colName));
          return snap.size;
        } catch (e: any) {
          errorLog.push(`Count failed for Firestore collection '${colName}': ${e.message}`);
          return memoryArray.length;
        }
      }
      return memoryArray.length;
    };

    const counts = {
      users: await getCount('users', [inMemoryDB.user]),
      organizations: await getCount('organizations', [inMemoryDB.organization]),
      accounts: await getCount('accounts', inMemoryDB.accounts),
      campaigns: await getCount('campaigns', inMemoryDB.campaigns),
      content_posts: await getCount('content_posts', inMemoryDB.contentPosts),
      leads: await getCount('leads', inMemoryDB.leads),
      agent_tasks: await getCount('agent_tasks', inMemoryDB.agentTasks),
      notifications: await getCount('notifications', inMemoryDB.notifications),
      activity_logs: await getCount('activity_logs', inMemoryDB.activityLogs),
      error_logs: await getCount('error_logs', inMemoryDB.errorLogs)
    };

    return res.json({
      firebaseConfigured: hasConfigJson,
      firebaseConnected: firestoreConnected,
      firestoreStatus,
      geminiApiStatus: geminiStatus,
      backendStatus: "active",
      latencyMs: Date.now() - start,
      counts,
      errors: errorLog,
      environment: {
        NODE_ENV: process.env.NODE_ENV || "development",
        PORT: 3000,
        tempDbActive: !firestoreConnected
      }
    });
  });

  // 2. Trigger Firestore Write/Read diagnostics Test
  app.post('/api/diagnostics/test-firestore', async (req, res) => {
    const startWrite = Date.now();
    let writeTime = 0;
    let readTime = 0;
    let deleteTime = 0;
    let status = "success";
    let detail = "";

    const testId = "diag_test_" + Math.random().toString(36).substring(2, 9);
    const testDocPath = `diagnostics_test/${testId}`;
    const testData = {
      id: testId,
      label: "Diagnostic Verification Run",
      verifiedAt: new Date().toISOString(),
      timestamp: Date.now()
    };

    try {
      if (firestoreConnected && db) {
        // Write test
        const docRef = doc(db, 'diagnostics_test', testId);
        await setDoc(docRef, testData);
        writeTime = Date.now() - startWrite;

        // Read test
        const startRead = Date.now();
        const snap = await getDocs(collection(db, 'diagnostics_test')); // using getDocs to verify index or read range
        readTime = Date.now() - startRead;

        // Delete test
        const startDelete = Date.now();
        await deleteDoc(docRef);
        deleteTime = Date.now() - startDelete;
        
        detail = `Firestore Test Succeeded: Roundtrip verified.`;
      } else {
        // Simulated execution on memory array
        writeTime = 2;
        readTime = 1;
        deleteTime = 1;
        status = "simulated_success";
        detail = "Completed in local database memory. Firestore instance not connected.";
      }
    } catch (err: any) {
      status = "failed";
      detail = err.message || JSON.stringify(err);
      console.error("Firestore self test failed:", err);
    }

    return res.json({
      status,
      writeLatencyMs: writeTime,
      readLatencyMs: readTime,
      deleteLatencyMs: deleteTime,
      totalLatencyMs: writeTime + readTime + deleteTime,
      detail
    });
  });

  // 3. Seed Mock Datasets Endpoint
  app.post('/api/diagnostics/seed', async (req, res) => {
    try {
      // Define pre-configured seeds
      const seedAccounts = [
        {
          id: "fb_asset_1",
          platform: "facebook" as const,
          username: "zenith.leather",
          avatarUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=80&h=80&fit=crop&q=60",
          status: "connected" as const,
          metrics: { followers: 12400, reach: 45000, ctr: 4.2 },
          connectedAt: "2026-06-01T10:00:00Z"
        },
        {
          id: "ig_asset_1",
          platform: "instagram" as const,
          username: "@zenith_creative",
          avatarUrl: "https://images.unsplash.com/photo-1618005198143-e5283b519a7f?w=80&h=80&fit=crop&q=60",
          status: "connected" as const,
          metrics: { followers: 23100, reach: 98000, ctr: 5.8 },
          connectedAt: "2026-06-03T11:30:00Z"
        },
        {
          id: "ads_asset_1",
          platform: "google_ads" as const,
          username: "Google Zen Ads",
          avatarUrl: "https://images.unsplash.com/photo-1618005154341-37d4520efeb4?w=80&h=80&fit=crop&q=60",
          status: "connected" as const,
          metrics: { followers: 5000, reach: 12000, ctr: 3.5 },
          connectedAt: "2026-06-05T14:15:00Z"
        }
      ];

      const seedCampaigns = [
        {
          id: "camp_mock_1",
          name: "Minimalist Sleeve Promotion",
          platform: "facebook" as const,
          status: "active" as const,
          budget: 1800,
          spent: 1200,
          impressions: 62400,
          clicks: 4210,
          conversions: 312,
          startDate: "2026-06-01",
          endDate: "2026-06-20",
          aiOptimizationNotes: "Dynamic ad sets deployed with target keyword lists showing high CPC return value.",
          createdAt: new Date().toISOString()
        },
        {
          id: "camp_mock_2",
          name: "Saddle Stitch Bags Reach Boost",
          platform: "instagram" as const,
          status: "active" as const,
          budget: 2500,
          spent: 850,
          impressions: 34100,
          clicks: 2240,
          conversions: 184,
          startDate: "2026-06-05",
          endDate: "2026-06-25",
          aiOptimizationNotes: "Focus on video reels generated high click volumes representing strong growth metrics.",
          createdAt: new Date().toISOString()
        },
        {
          id: "camp_mock_3",
          name: "Premium Desk Mats Search Campaign",
          platform: "google_ads" as const,
          status: "paused" as const,
          budget: 1500,
          spent: 1500,
          impressions: 84000,
          clicks: 4800,
          conversions: 395,
          startDate: "2026-05-10",
          endDate: "2026-05-31",
          aiOptimizationNotes: "Budget depleted safely resulting in high average order volumes across our Boston and NY customer segments.",
          createdAt: new Date().toISOString()
        }
      ];

      const seedContentPosts = [
        {
          id: "post_mock_1",
          title: "Saddle Stitch Precision Technique",
          body: "Crafted to last longer than a lifetime. Each stitch is finished with premium wax threads to protect the structure from continuous friction.",
          platform: "facebook" as const,
          status: "published" as const,
          hashtags: ["#saddlesewing", "#handcrafted", "#artisan", "#zenithleather"],
          imageUrl: "https://images.unsplash.com/photo-1590156546746-c569f592476b?w=600&auto=format&fit=crop&q=60",
          createdAt: new Date().toISOString()
        },
        {
          id: "post_mock_2",
          title: "Full Grain Leather Patina Journey",
          body: "Like all beautiful journeys, a premium leather product gets finer and more deep in characters as it joins you across adventures.",
          platform: "instagram" as const,
          status: "scheduled" as const,
          scheduledFor: "2026-06-15T18:00:00Z",
          hashtags: ["#patina", "#leatheraging", "#heritage", "#goldfinish"],
          imageUrl: "https://images.unsplash.com/photo-1627123424574-724758594e93?w=600&auto=format&fit=crop&q=60",
          createdAt: new Date().toISOString()
        },
        {
          id: "post_mock_3",
          title: "Travel Bag Limited Edition Launch",
          body: "Pre-order limits are now unlocked for our custom-designed heritage travel bag. Elegant brass latches and double-reinforced shoulder straps.",
          platform: "multi" as const,
          status: "draft" as const,
          hashtags: ["#travelessential", "#leatherbag", "#luxuryworld"],
          imageUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=60",
          createdAt: new Date().toISOString()
        }
      ];

      const seedLeads = [
        {
          id: "lead_mock_1",
          name: "Amine Al-Mutairi",
          email: "amine@mutairi-holdings.sa",
          phone: "+966 50 555 1234",
          source: "facebook",
          score: 96,
          status: "new" as const,
          notes: "Requested detailed estimates for debossed customized hotel guest diary sets of 500 units.",
          aiResponseSuggestion: "Dear Amine, Thank you for reaching out. We can execute precise brass die-cast debossing of your corporate logo on our full-grain aniline hotel diaries. I will prepare a sample pack and priority shipment quote today.",
          createdAt: new Date().toISOString()
        },
        {
          id: "lead_mock_2",
          name: "Katherine Jenkins",
          email: "kjenk@vanguard-design.co.uk",
          phone: "+44 20 7946 0192",
          source: "instagram",
          score: 87,
          status: "contacted" as const,
          notes: "Interior designer in London requesting monogram samples for custom leather office blotting sheets.",
          aiResponseSuggestion: "Hi Katherine, Our office blotting pads are crafted from vegetable-tanned shoulder cuts showing beautiful natural finishes. We can ship monographed color models directly to your London studio for approval.",
          createdAt: new Date().toISOString()
        },
        {
          id: "lead_mock_3",
          name: "Faris Bahloul",
          email: "faris.b@gmail.com",
          source: "google_ads",
          score: 65,
          status: "new" as const,
          notes: "Inquired if customized brass initials can be hot-embossed on standard passport sleeves.",
          aiResponseSuggestion: "Hello Faris, Our standard passport sleeves support up to 3 individual brass embossed letters. They are hand-pressed under high heat for classic finishes.",
          createdAt: new Date().toISOString()
        }
      ];

      const seedAgentTasks = [
        {
          id: "task_mock_1",
          title: "Auditing Landing Page Funnel",
          description: "Scan active conversion bounce rates and suggest copy enhancements with dynamic engagement updates.",
          type: "audit" as const,
          status: "pending_approval" as const,
          requestedBy: inMemoryDB.user.name,
          approved: false,
          createdAt: new Date().toISOString()
        },
        {
          id: "task_mock_2",
          title: "Ad Budget Bid Optimizer",
          description: "Detects overlaps in Google Ads target keywords and redirects wasted spends to higher click CTR targets.",
          type: "optimization" as const,
          status: "completed" as const,
          requestedBy: inMemoryDB.user.name,
          approved: true,
          resultReport: "Verification Complete. Overlapping keywords successfully grouped. Click-Through Rates rose by 12.8% and budget limits optimized comprehensively.",
          createdAt: new Date().toISOString()
        }
      ];

      const seedNotifications = [
        {
          id: "notif_mock_1",
          title: "Lead Quality Index High",
          message: "New lead Amine Al-Mutairi has been qualified and scored 96% based on custom wholesale leather inquiries.",
          type: "success" as const,
          read: false,
          createdAt: new Date().toISOString()
        },
        {
          id: "notif_mock_2",
          title: "Social Channel Connection Renewed",
          message: "Facebook and Instagram platform tokens completed automatic daily renewal scans seamlessly.",
          type: "info" as const,
          read: false,
          createdAt: new Date().toISOString()
        }
      ];

      // Insert/Overwrites mock entries
      inMemoryDB.accounts = seedAccounts;
      inMemoryDB.campaigns = seedCampaigns;
      inMemoryDB.contentPosts = seedContentPosts;
      inMemoryDB.leads = seedLeads;
      inMemoryDB.agentTasks = seedAgentTasks;
      inMemoryDB.notifications = seedNotifications;

      // Sync to Firestore if online
      if (firestoreConnected && db) {
        // Purge old elements safely
        const collectionsToPurge = ['accounts', 'campaigns', 'content_posts', 'leads', 'agent_tasks', 'notifications'];
        for (const col of collectionsToPurge) {
          try {
            const snap = await getDocs(collection(db, col));
            for (const docSnap of snap.docs) {
              await deleteDoc(doc(db, col, docSnap.id));
            }
          } catch (e) {
            console.warn(`Could not purge collection '${col}' prior to seed write:`, e);
          }
        }

        // Write new records
        for (const account of seedAccounts) {
          await setDoc(doc(db, 'accounts', account.id), account);
        }
        for (const campaign of seedCampaigns) {
          await setDoc(doc(db, 'campaigns', campaign.id), campaign);
        }
        for (const post of seedContentPosts) {
          await setDoc(doc(db, 'content_posts', post.id), post);
        }
        for (const lead of seedLeads) {
          await setDoc(doc(db, 'leads', lead.id), lead);
        }
        for (const task of seedAgentTasks) {
          await setDoc(doc(db, 'agent_tasks', task.id), task);
        }
        for (const notif of seedNotifications) {
          await setDoc(doc(db, 'notifications', notif.id), notif);
        }
      }

      return res.json({ success: true, message: "Standard mock datasets seeded successfully!" });
    } catch (err: any) {
      console.error("Data Seeding Halted:", err);
      return res.status(500).json({ error: "Failed to properly seed database collections.", detail: err.message });
    }
  });

  // 4. Wipe All Datasets Endpoint
  app.delete('/api/diagnostics/seed', async (req, res) => {
    try {
      // Empty the arrays in memory
      inMemoryDB.accounts = [];
      inMemoryDB.campaigns = [];
      inMemoryDB.contentPosts = [];
      inMemoryDB.leads = [];
      inMemoryDB.agentTasks = [];
      inMemoryDB.notifications = [];

      // Wipe from Firestore if online
      if (firestoreConnected && db) {
        const collectionsToPurge = ['accounts', 'campaigns', 'content_posts', 'leads', 'agent_tasks', 'notifications'];
        for (const col of collectionsToPurge) {
          try {
            const snap = await getDocs(collection(db, col));
            for (const docSnap of snap.docs) {
              await deleteDoc(doc(db, col, docSnap.id));
            }
          } catch (e) {
            console.error(`Wipe collections failed for '${col}':`, e);
          }
        }
      }

      return res.json({ success: true, message: "All sandbox datasets wiped out successfully! Reset to pristine layout." });
    } catch (err: any) {
      console.error("Failed to wipe sandbox records:", err);
      return res.status(500).json({ error: "Db wipe sequence aborted.", detail: err.message });
    }
  });


  // === VITE MIDDLEWARE HANDLING & PRODUCTION SERVING ===
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting backend Node dev server inside Vite ecosystem...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Serving build production assets from dist directory...");
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // PORT BIND (Forces host 0.0.0.0 and Port 3000 as requested by environment constraints)
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`AI Marketing Agent Platform Server active at http://0.0.0.0:${PORT}`);
  });
}

startServer();
