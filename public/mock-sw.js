// Service Worker that intercepts /api/* requests and returns mock data
// This lets the static demo run in the browser without a backend.

const MOCK_NOTIFICATIONS = [
  { id: 'not_1', title: 'Lead Acquisition Spike', message: 'AI Campaign Zenith Apparel Summer Launch collected +14 high-intent leads in the last 6 hours.', type: 'success', read: false, createdAt: new Date().toISOString() },
  { id: 'not_2', title: 'Google Ads Budget Advisory', message: 'Your Search campaign is approaching 95% budget utilisation. Approve agent rebalancing suggestions to sustain target reach.', type: 'warning', read: false, createdAt: new Date(Date.now() - 3600*1000).toISOString() }
];

const MOCK_ANALYTICS = {
  summary: {
    campaignsCount: 3,
    activeCampaignsCount: 2,
    totalSpent: 5230,
    totalClicks: 9200,
    totalConversions: 600,
    averageCpa: '8.72',
    totalLeads: 3
  },
  dailyPerformance: [
    { date: '06-01', reach: 12000, clicks: 450, conversions: 22, spend: 180 },
    { date: '06-02', reach: 13500, clicks: 520, conversions: 31, spend: 190 },
    { date: '06-03', reach: 15100, clicks: 610, conversions: 38, spend: 200 },
    { date: '06-04', reach: 16800, clicks: 690, conversions: 45, spend: 220 },
    { date: '06-05', reach: 18200, clicks: 750, conversions: 51, spend: 240 },
    { date: '06-06', reach: 19500, clicks: 820, conversions: 58, spend: 260 },
    { date: '06-07', reach: 21000, clicks: 900, conversions: 65, spend: 280 },
    { date: '06-08', reach: 23200, clicks: 1020, conversions: 78, spend: 310 }
  ],
  platformBreakdown: [
    { platform: 'Facebook', reach: 45000, clicks: 1920, conversions: 122, spend: 420 },
    { platform: 'Instagram', reach: 98000, clicks: 4100, conversions: 295, spend: 680 },
    { platform: 'Google Ads', reach: 46000, clicks: 3180, conversions: 193, spend: 1100 }
  ]
};

const MOCK_ACCOUNTS = [
  { id: 'soc_fb_1', platform: 'facebook', username: 'Zenith Apparel Shop', avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop', status: 'connected', metrics: { followers: 15400, reach: 45000 }, connectedAt: '2026-05-10T12:00:00Z' },
  { id: 'soc_ig_1', platform: 'instagram', username: '@zenith_apparel', avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop', status: 'connected', metrics: { followers: 28900, reach: 98000 }, connectedAt: '2026-05-11T14:30:00Z' },
  { id: 'soc_ga_1', platform: 'google_ads', username: 'Zenith Google Ads Network', avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop', status: 'connected', metrics: { ctr: 3.4 }, connectedAt: '2026-05-12T09:15:00Z' }
];

const MOCK_CAMPAIGNS = [
  { id: 'camp_1', name: 'AI-Targeted Summer Product Launch', platform: 'multi', status: 'active', budget: 5000, spent: 2450, impressions: 112000, clicks: 4500, conversions: 320, startDate: '2026-06-01', endDate: '2026-06-30', aiOptimizationNotes: 'AI model suggested raising bidding on mobile channels by 12% between 6 PM to 10 PM. This yielded a 15% increase in conversion rate during peak traffic hours.', createdAt: '2026-05-25T10:00:00Z', autopilot: true, adCreatives: [
    { id: 'ad_1_1', headline: 'Sustainable Summer Knits Arrive ☀️', description: 'Elevate your summer wardrobe with premium Italian eco-cotton knits that breathe beautifully.', imageUrl: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=600&h=400&fit=crop', callToAction: 'SHOP_NOW', ctr: 4.8, status: 'active' },
    { id: 'ad_1_2', headline: 'Breathable Eco-Craft Luxury 🌿', description: 'Handcrafted knits ethically manufactured with zero waste. Free delivery worldwide this weekend only.', imageUrl: 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=600&h=400&fit=crop', callToAction: 'SHOP_NOW', ctr: 5.6, status: 'active' }
  ]},
  { id: 'camp_2', name: 'Google Search Leads - Retargeting', platform: 'google_ads', status: 'active', budget: 3000, spent: 1800, impressions: 78000, clicks: 2900, conversions: 185, startDate: '2026-05-15', endDate: '2026-06-15', aiOptimizationNotes: 'Adwords headlines optimized with high emotional triggers. Conversion costs dropped by 8%.', createdAt: '2026-05-10T11:00:00Z', autopilot: false, adCreatives: []},
  { id: 'camp_3', name: 'Organic Re-engagement Drive', platform: 'instagram', status: 'paused', budget: 1000, spent: 980, impressions: 43000, clicks: 1800, conversions: 95, startDate: '2026-05-01', endDate: '2026-05-31', aiOptimizationNotes: 'Video stories out-converted static carousel posts by 4x.', createdAt: '2026-04-20T08:00:00Z', autopilot: false, adCreatives: []}
];

const MOCK_POSTS = [
  { id: 'post_1', title: 'Sustainable Fashion Highlights', body: 'Discover the craftsmanship that goes into our new eco-knit collection. Each thread tells a story of renewability and timeless style. 🌱🧥', platform: 'instagram', status: 'published', hashtags: ['EcoDesign', 'SustainableLuxury'], engagement: { likes: 1420, shares: 340, comments: 85 }, createdAt: '2026-06-05T09:00:00Z' },
  { id: 'post_2', title: 'Marketing Strategy Essentials', body: 'Struggling to scale your small business digital presence? All-inclusive toolkit to optimize conversion rates on social channels.', platform: 'facebook', status: 'scheduled', scheduledFor: '2026-06-10T15:00:00Z', hashtags: ['ModernMarketer', 'RetailOps'], createdAt: '2026-06-07T14:00:00Z' }
];

const MOCK_LEADS = [
  { id: 'lead_1', name: 'Alex Johnson', email: 'alex.johnson@techcorp.com', phone: '+1 (555) 234-5678', source: 'FB Summer Apparel', score: 87, status: 'new', notes: 'Engaged heavily with pricing.', aiResponseSuggestion: 'Hey Alex! Glad you liked the Eco-knit summer collection! I can offer you a special first-time premium retail partner discount of 15%.', createdAt: '2026-06-08T03:15:00Z' },
  { id: 'lead_2', name: 'Samantha Miller', email: 'samantha@millemedia.org', phone: '+1 (555) 987-1234', source: 'Google Retargeting Ads', score: 94, status: 'contacted', notes: 'Inquired about enterprise agency rates.', aiResponseSuggestion: 'Hi Samantha, thank you for checking out our enterprise suite.', createdAt: '2026-06-07T11:22:00Z' },
  { id: 'lead_3', name: 'Omar Farooq', email: 'omar.farooq@digitallabs.ae', source: 'IG Direct Lead Form', score: 62, status: 'negotiating', notes: 'Testing dashboard outputs.', aiResponseSuggestion: 'Marhaban Omar! I have pre-analyzed your Instagram growth coordinates.', createdAt: '2026-06-06T15:45:00Z' }
];

const MOCK_TASKS = [
  { id: 'task_1', title: 'Adwords Bid Optimization Audit', description: 'Analyze budget allocations on Google Search campaigns against performance markers.', type: 'optimization', status: 'pending_approval', requestedBy: 'demo@user.com', approved: false, createdAt: '2026-06-08T12:00:00Z', actionItems: ['Decrease late-night click bidding cost limits by 20%', 'Redistribute $450 saved to highly-performing conversion targets'] },
  { id: 'task_2', title: 'Weekly Analytics Review Generator', description: 'Gather multimanager account reach and write a consolidated report.', type: 'reporting', status: 'completed', requestedBy: 'System Schedule', approved: true, resultReport: '### Performance Update Overview\n- Reach Expansion: +8.4%\n- CAC reduced from $12.30 to $11.15', createdAt: '2026-06-07T23:59:59Z' }
];

const MOCK_PROFILE = {
  user: { id: 'usr_1', email: 'demo@agent-ads.com', name: 'Houcine Belhoul', role: 'admin', organizationId: 'org_1' },
  organization: { id: 'org_1', name: 'Zenith Marketing Group', tier: 'pro' }
};

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' }
  });

// AI simulation helpers
function aiContentIdeas(topic, platform) {
  return { ideas: [
    { title: `Behind the Scenes: Exploring ${topic}`, explanation: 'Take your audience behind the curtain of your production line. People relate highly to humanized, transparent team loops.', suggestedHashtags: [topic.replace(/\s+/g, ''), 'BehindTheScenes', 'BrandGrowth'] },
    { title: `How ${topic} Solves Common Bottlenecks`, explanation: 'Focus on a specific problem your typical customer faces, and visually map out the three-step resolution pathway.', suggestedHashtags: [topic.replace(/\s+/g, ''), 'SolveProblems', 'EfficiencyTips'] },
    { title: `Debunking Common Myths About ${topic}`, explanation: 'Write an interactive carousel debunking three popular misconceptions. Triggers conversation in the comments.', suggestedHashtags: [topic.replace(/\s+/g, ''), 'IndustryTruths', 'FactsOnly'] }
  ]};
}

function aiWriteCaption(theme, platform, tone) {
  return {
    postText: `🌟 Looking to excel in ${theme}? Here is a comprehensive guide to doing it right!\n\nWhether you are scaling or just starting, consistency is the key to mastering your platform footprint. Tap the link in our bio for real-time optimizations, or drop a comment with your biggest challenge below!`,
    suggestedHashtags: [theme.replace(/\s+/g, ''), 'ModernCreator', 'ScaleTips']
  };
}

function aiAdCopy(productName, productDescription, platform) {
  return {
    headLine: `Supercharge results with ${productName}!`,
    primaryText: `💡 Tired of inefficient processes? ${productDescription || 'Our specialized AI solutions bridge the gap directly.'} Click below to secure your workspace demo today!`,
    ctaText: 'Get Started Now'
  };
}

function aiCampaign(brief, budget) {
  return {
    campaignName: 'Zenith OmniAI Conversion Campaign',
    suggestedAdSets: [
      { name: 'Digital Innovators & Agencies', targeting: 'Ages 24-45, Interests: SaaS, Growth Marketing', dailyBudget: budget * 0.4 / 14 },
      { name: 'Small Retail Business Owners', targeting: 'Ages 30-55, Interests: Shopify, Local Business', dailyBudget: budget * 0.6 / 14 }
    ],
    strategicTimeline: [
      'Week 1: Establish high-impact awareness using short portrait reels.',
      'Week 2: Retarget website visitors with direct social proof and case studies.',
      'Week 3: Analyze lead qualities and rebalance budget to high-converting audiences.'
    ]
  };
}

function aiRephrase(text, style) {
  if (style === 'bold') return `💥 Stop wasting time. Here's exactly how we rewrite the rulebook: ${text.slice(0, 80)}... Join the movement.`;
  if (style === 'educational') return `💡 Research shows that clarity and efficiency are paramount: ${text} This structured shift improves overall organic metrics.`;
  return `✨ Discover a refined, strategic way forward. ${text} Speak to a consultant today.`;
}

function aiAudit(taskTitle) {
  return {
    reportText: `### 📊 ${taskTitle} - Audit Summary\n- **Audited Metrics**: Platform CTR, User Engagement Distribution, Retargeting CPA.\n- **Critical Diagnostics**: Instagram and Google Search metrics are performing in healthy corridors. Facebook conversions are currently suffering from **Ad Fatigue** (high CPR over the last 5 days).\n- **Growth Multipliers**: Shifting creatives on Facebook to high-contrast user testimonials will revitalize reach and decrease conversion costs.`,
    actionItems: [
      'Rotate Facebook ad creatives with responsive customer testimonials.',
      'Raise AdWords keyword bidding limits on long-tail queries.',
      'Enable scheduled delivery for Instagram Reels on Wednesday afternoon peak windows.'
    ]
  };
}

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  if (!url.pathname.startsWith('/api/')) return;

  event.respondWith(handleApi(event.request));
});

async function handleApi(request) {
  const url = new URL(request.url);
  const path = url.pathname;
  const method = request.method;

  // GET routes
  if (method === 'GET') {
    if (path === '/api/analytics') return json(MOCK_ANALYTICS);
    if (path === '/api/accounts') return json(MOCK_ACCOUNTS);
    if (path === '/api/campaigns') return json(MOCK_CAMPAIGNS);
    if (path === '/api/content') return json(MOCK_POSTS);
    if (path === '/api/leads') return json(MOCK_LEADS);
    if (path === '/api/agent/tasks') return json(MOCK_TASKS);
    if (path === '/api/notifications') return json(MOCK_NOTIFICATIONS);
    if (path === '/api/settings/profile') return json(MOCK_PROFILE);
  }

  // POST routes
  if (method === 'POST') {
    const body = await request.json().catch(() => ({}));

    if (path === '/api/ai/ideas') return json(aiContentIdeas(body.topic || 'Marketing', body.platform || 'instagram'));
    if (path === '/api/ai/write-caption') return json(aiWriteCaption(body.theme || 'Growth', body.platform || 'instagram', body.tone || 'professional'));
    if (path === '/api/ai/ad-copy') return json(aiAdCopy(body.productName || 'Our Product', body.productDescription || '', body.platform || 'facebook'));
    if (path === '/api/ai/rephrase') return json({ rephrased: aiRephrase(body.text || '', body.style || 'professional') });

    if (path === '/api/campaigns/ai-generate') {
      const aiDetails = aiCampaign(body.brief || 'Launch campaign', body.budget || 1000);
      const newCamp = {
        id: 'camp_' + Date.now(), name: aiDetails.campaignName, platform: 'multi', status: 'pending_approval',
        budget: body.budget || 1000, spent: 0, impressions: 0, clicks: 0, conversions: 0,
        startDate: new Date().toISOString().split('T')[0],
        endDate: new Date(Date.now() + 30*86400000).toISOString().split('T')[0],
        aiOptimizationNotes: 'AI generated from brief', createdAt: new Date().toISOString()
      };
      return json({ success: true, campaign: newCamp, aiDetails });
    }

    if (path.endsWith('/approve')) return json({ success: true, status: 'approved' });
    if (path.endsWith('/toggle-autopilot')) return json({ success: true, autopilot: true });

    if (path === '/api/accounts/connect') return json({ success: true, account: { id: 'acc_' + Date.now(), platform: body.platform, username: body.username, status: 'connected' } });
    if (path === '/api/accounts/toggle') return json({ success: true });

    if (path === '/api/agent/tasks') return json({ success: true, task: { id: 'task_' + Date.now(), ...body, status: 'pending_approval', approved: false, createdAt: new Date().toISOString() } });

    if (path.startsWith('/api/agent/tasks/') && path.endsWith('/approve')) {
      return json({ success: true, task: { id: path.split('/')[3], ...body, status: 'completed', approved: true, resultReport: aiAudit(body.title || 'Audit').reportText, actionItems: aiAudit(body.title || 'Audit').actionItems } });
    }

    if (path === '/api/notifications/clear') return json({ success: true, notifications: [] });
    if (path === '/api/settings/profile') return json({ success: true, user: { ...MOCK_PROFILE.user, ...body }, organization: { ...MOCK_PROFILE.organization, name: body.organizationName || MOCK_PROFILE.organization.name } });

    if (path === '/api/campaigns') return json({ success: true, campaign: { id: 'camp_' + Date.now(), ...body, status: 'pending_approval', spent: 0, impressions: 0, clicks: 0, conversions: 0, createdAt: new Date().toISOString() } });
    if (path === '/api/content') return json({ success: true, post: { id: 'post_' + Date.now(), ...body, engagement: { likes: 0, shares: 0, comments: 0 }, createdAt: new Date().toISOString() } });
    if (path === '/api/leads') return json({ success: true, lead: { id: 'lead_' + Date.now(), ...body, score: body.score || 75, status: body.status || 'new', createdAt: new Date().toISOString() } });
  }

  // PATCH
  if (method === 'PATCH' && path.startsWith('/api/leads/')) {
    return json({ success: true, lead: { id: path.split('/').pop(), ...body, createdAt: new Date().toISOString() } });
  }

  // Default OK
  return json({ success: true });
}
