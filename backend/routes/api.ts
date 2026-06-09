import { Router, Request, Response } from 'express';
import { dbConnection, Campaign, AdCreative, ContentPost, Lead, AgentTask } from '../services/db.ts';
import {
  generateContentIdea,
  writePlatformPost,
  generateAdCopy,
  generateMarketingCampaign,
  rephraseContentText,
  executeAuditOrReportingTask
} from '../services/geminiService.ts';

const router = Router();

// Helper to send errors uniformly
const handleError = (res: Response, message: string, error: any) => {
  console.error(`API Error: ${message}`, error);
  res.status(500).json({ error: message, details: error?.message || error });
};

// ==========================================
// 1. DASHBOARD ANALYTICS ENDPOINT
// ==========================================
router.get('/analytics', (req: Request, res: Response) => {
  try {
    const db = dbConnection.getDb();
    const campaignsCount = db.campaigns.length;
    const activeCampaignsCount = db.campaigns.filter(c => c.status === 'active').length;
    const totalSpent = db.campaigns.reduce((sum, c) => sum + c.spent, 0);
    const totalClicks = db.campaigns.reduce((sum, c) => sum + c.clicks, 0);
    const totalConversions = db.campaigns.reduce((sum, c) => sum + c.conversions, 0);
    const averageCpa = totalConversions > 0 ? (totalSpent / totalConversions).toFixed(2) : '0';
    const totalLeads = db.leads.length;

    res.json({
      summary: {
        campaignsCount,
        activeCampaignsCount,
        totalSpent,
        totalClicks,
        totalConversions,
        averageCpa,
        totalLeads
      },
      dailyPerformance: db.analytics.dailyPerformance,
      platformBreakdown: db.analytics.platformBreakdown
    });
  } catch (error) {
    handleError(res, 'Failed to fetch analytics metrics.', error);
  }
});

// ==========================================
// 2. CONNECTED ACCOUNTS ENDPOINTS
// ==========================================
router.get('/accounts', (req: Request, res: Response) => {
  try {
    const list = dbConnection.collection('social_accounts');
    res.json(list);
  } catch (error) {
    handleError(res, 'Failed to fetch social accounts.', error);
  }
});

router.post('/accounts/toggle', (req: Request, res: Response) => {
  const { id } = req.body;
  try {
    dbConnection.updateDb(db => {
      const idx = db.social_accounts.findIndex(acc => acc.id === id);
      if (idx !== -1) {
        db.social_accounts[idx].status = 
          db.social_accounts[idx].status === 'connected' ? 'disconnected' : 'connected';
      }
    });
    res.json({ success: true, accounts: dbConnection.collection('social_accounts') });
  } catch (error) {
    handleError(res, 'Failed to toggle account connection.', error);
  }
});

router.post('/accounts/connect', (req: Request, res: Response) => {
  const { platform, username } = req.body;
  if (!platform || !username) {
    res.status(400).json({ error: 'Platform and Username are required.' });
    return;
  }
  try {
    const newAcc = {
      id: `acc_${Date.now()}`,
      platform,
      username,
      avatarUrl: `https://images.unsplash.com/photo-${1500000000000 + Math.floor(Math.random() * 999999)}?w=100&h=100&fit=crop`,
      status: 'connected' as const,
      metrics: platform === 'google_ads' ? { ctr: 1.5 } : { followers: 500, reach: 2500 },
      connectedAt: new Date().toISOString()
    };
    
    dbConnection.updateDb(db => {
      db.social_accounts.push(newAcc);
    });
    res.json({ success: true, account: newAcc });
  } catch (error) {
    handleError(res, 'Failed to connect new account.', error);
  }
});

// ==========================================
// 3. CAMPAIGNS ENDPOINTS
// ==========================================
router.get('/campaigns', (req: Request, res: Response) => {
  try {
    res.json(dbConnection.collection('campaigns'));
  } catch (error) {
    handleError(res, 'Failed to fetch campaign parameters.', error);
  }
});

router.post('/campaigns', (req: Request, res: Response) => {
  const { name, platform, budget, startDate, endDate, aiOptimizationNotes } = req.body;
  if (!name || !platform || !budget) {
    res.status(400).json({ error: 'Name, platform, and budget are required.' });
    return;
  }
  try {
    const newCamp: Campaign = {
      id: `camp_${Date.now()}`,
      name,
      platform,
      status: 'pending_approval',
      budget: Number(budget),
      spent: 0,
      impressions: 0,
      clicks: 0,
      conversions: 0,
      startDate: startDate || new Date().toISOString().split('T')[0],
      endDate: endDate || new Date(Date.now() + 14*24*60*60*1000).toISOString().split('T')[0],
      aiOptimizationNotes: aiOptimizationNotes || "Optimizing bidding strategy using standard AI parameters.",
      createdAt: new Date().toISOString()
    };
    dbConnection.updateDb(db => {
      db.campaigns.unshift(newCamp);
    });
    res.json({ success: true, campaign: newCamp });
  } catch (error) {
    handleError(res, 'Failed to deploy marketing campaign.', error);
  }
});

router.post('/campaigns/ai-generate', async (req: Request, res: Response) => {
  const { brief, budget } = req.body;
  if (!brief || !budget) {
    res.status(400).json({ error: 'Campaign brief and overall budget are required.' });
    return;
  }
  try {
    const aiReport = await generateMarketingCampaign(brief, Number(budget));
    
    // Auto-create a pending approval campaign from result
    const newCamp: Campaign = {
      id: `camp_${Date.now()}`,
      name: aiReport.campaignName,
      platform: 'multi',
      status: 'pending_approval',
      budget: Number(budget),
      spent: 0,
      impressions: 0,
      clicks: 0,
      conversions: 0,
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date(Date.now() + 30*24*60*60*1000).toISOString().split('T')[0],
      aiOptimizationNotes: `Strategic plan proposed: ${aiReport.strategicTimeline.join(' | ')}. AdSets proposed: ${aiReport.suggestedAdSets.map(ad => `${ad.name} ($${ad.dailyBudget.toFixed(1)}/day)`).join('. ')}`,
      createdAt: new Date().toISOString()
    };

    dbConnection.updateDb(db => {
      db.campaigns.unshift(newCamp);
    });

    res.json({ success: true, campaign: newCamp, aiDetails: aiReport });
  } catch (error) {
    handleError(res, 'AI Engine failed to outline standard campaign targeting schemas.', error);
  }
});

router.post('/campaigns/:id/approve', (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    let targetCampaign: Campaign | undefined;
    dbConnection.updateDb(db => {
      const idx = db.campaigns.findIndex(c => c.id === id);
      if (idx !== -1) {
        db.campaigns[idx].status = 'active';
        targetCampaign = db.campaigns[idx];
      }
    });

    if (!targetCampaign) {
      res.status(404).json({ error: 'Campaign not found' });
      return;
    }

    // Push notification of execution approval
    const newNotif = {
      id: `not_${Date.now()}`,
      title: `Campaign Go Live Approved! 🚀`,
      message: `The client approved the marketing campaign "${targetCampaign.name}". Bids successfully submitted to advertising networks.`,
      type: 'success' as const,
      read: false,
      createdAt: new Date().toISOString()
    };

    dbConnection.updateDb(db => {
      db.notifications.unshift(newNotif);
    });

    res.json({ success: true, campaign: targetCampaign });
  } catch (error) {
    handleError(res, 'Failed to approve and launch marketing campaign.', error);
  }
});

router.post('/campaigns/:id/toggle-autopilot', (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    let targetCampaign: Campaign | undefined;
    dbConnection.updateDb(db => {
      const idx = db.campaigns.findIndex(c => c.id === id);
      if (idx !== -1) {
        db.campaigns[idx].autopilot = !db.campaigns[idx].autopilot;
        targetCampaign = db.campaigns[idx];
      }
    });

    if (!targetCampaign) {
      res.status(404).json({ error: 'Campaign not found' });
      return;
    }

    const stateStr = targetCampaign.autopilot ? 'ENABLED (تلقائي)' : 'DISABLED (يدوي)';
    const newNotif = {
      id: `not_${Date.now()}`,
      title: `Autopilot Mode Update 🤖`,
      message: `Campaign Autopilot optimization has been ${stateStr} for "${targetCampaign.name}".`,
      type: 'info' as const,
      read: false,
      createdAt: new Date().toISOString()
    };

    dbConnection.updateDb(db => {
      db.notifications.unshift(newNotif);
    });

    res.json({ success: true, campaign: targetCampaign });
  } catch (error) {
    handleError(res, 'Failed to toggle autopilot.', error);
  }
});

router.post('/campaigns/:id/creatives', (req: Request, res: Response) => {
  const { id } = req.params;
  const { headline, description, imageUrl, callToAction } = req.body;
  
  if (!headline || !description) {
    res.status(400).json({ error: 'Headline and description are required.' });
    return;
  }

  try {
    let targetCampaign: Campaign | undefined;
    const newCreative: AdCreative = {
      id: `ad_${Date.now()}`,
      headline,
      description,
      imageUrl: imageUrl || 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=600&h=400&fit=crop',
      callToAction: callToAction || 'SHOP_NOW',
      ctr: 0.0,
      status: 'pending_approval'
    };

    dbConnection.updateDb(db => {
      const idx = db.campaigns.findIndex(c => c.id === id);
      if (idx !== -1) {
        if (!db.campaigns[idx].adCreatives) {
          db.campaigns[idx].adCreatives = [];
        }
        db.campaigns[idx].adCreatives!.push(newCreative);
        targetCampaign = db.campaigns[idx];
      }
    });

    if (!targetCampaign) {
      res.status(404).json({ error: 'Campaign not found' });
      return;
    }

    const newNotif = {
      id: `not_${Date.now()}`,
      title: `New Advanced Ad Proposed! 🎨`,
      message: `A new advanced A/B variant "${headline}" has been designed and is pending final client approval.`,
      type: 'info' as const,
      read: false,
      createdAt: new Date().toISOString()
    };

    dbConnection.updateDb(db => {
      db.notifications.unshift(newNotif);
    });

    res.json({ success: true, campaign: targetCampaign, creative: newCreative });
  } catch (error) {
    handleError(res, 'Failed to create advanced ad creative.', error);
  }
});

router.post('/campaigns/:id/creatives/:adId/approve', (req: Request, res: Response) => {
  const { id, adId } = req.params;
  try {
    let targetCampaign: Campaign | undefined;
    let approvedCreative: any;
    
    dbConnection.updateDb(db => {
      const idx = db.campaigns.findIndex(c => c.id === id);
      if (idx !== -1) {
        const creatives = db.campaigns[idx].adCreatives || [];
        const adIdx = creatives.findIndex(a => a.id === adId);
        if (adIdx !== -1) {
          creatives[adIdx].status = 'active';
          approvedCreative = creatives[adIdx];
          targetCampaign = db.campaigns[idx];
        }
      }
    });

    if (!targetCampaign || !approvedCreative) {
      res.status(404).json({ error: 'Campaign or creative variant not found.' });
      return;
    }

    const newNotif = {
      id: `not_${Date.now()}`,
      title: `Ad Creative Approved! 🚀`,
      message: `The advanced ad variant "${approvedCreative.headline}" for campaign "${targetCampaign.name}" has been approved for live delivery.`,
      type: 'success' as const,
      read: false,
      createdAt: new Date().toISOString()
    };

    dbConnection.updateDb(db => {
      db.notifications.unshift(newNotif);
    });

    res.json({ success: true, campaign: targetCampaign, creative: approvedCreative });
  } catch (error) {
    handleError(res, 'Failed to approve advanced ad creative.', error);
  }
});

// ==========================================
// 4. CONTENT CREATOR / AI STUDIO ENDPOINTS
// ==========================================
router.get('/content', (req: Request, res: Response) => {
  try {
    res.json(dbConnection.collection('content_posts'));
  } catch (error) {
    handleError(res, 'Failed to load social posts list.', error);
  }
});

router.post('/content', (req: Request, res: Response) => {
  const { title, body, platform, status, hashtags, imageUrl } = req.body;
  if (!title || !body || !platform) {
    res.status(400).json({ error: 'Title, post content body, and target platform are required.' });
    return;
  }
  try {
    const newPost: ContentPost = {
      id: `post_${Date.now()}`,
      title,
      body,
      platform,
      status: status || 'draft',
      hashtags: hashtags || [],
      imageUrl: imageUrl || undefined,
      engagement: { likes: 0, shares: 0, comments: 0 },
      createdAt: new Date().toISOString()
    };
    dbConnection.updateDb(db => {
      db.content_posts.unshift(newPost);
    });
    res.json({ success: true, post: newPost });
  } catch (error) {
    handleError(res, 'Failed to save blog/post parameters.', error);
  }
});

// AI endpoints proxies
router.post('/ai/ideas', async (req: Request, res: Response) => {
  const { topic, platform } = req.body;
  if (!topic || !platform) {
    res.status(400).json({ error: 'Topic and Platform parameters are required.' });
    return;
  }
  try {
    const output = await generateContentIdea(topic, platform);
    res.json(output);
  } catch (error) {
    handleError(res, 'Gemini failed to generate content guidelines.', error);
  }
});

router.post('/ai/write-caption', async (req: Request, res: Response) => {
  const { theme, platform, tone } = req.body;
  if (!theme || !platform || !tone) {
    res.status(400).json({ error: 'Theme, platform, and emotional Tone are required.' });
    return;
  }
  try {
    const output = await writePlatformPost(theme, platform, tone);
    res.json(output);
  } catch (error) {
    handleError(res, 'Gemini failed to draft post content.', error);
  }
});

router.post('/ai/ad-copy', async (req: Request, res: Response) => {
  const { productName, productDescription, platform } = req.body;
  if (!productName || !productDescription || !platform) {
    res.status(400).json({ error: 'Product name, value summary, and social channel is required.' });
    return;
  }
  try {
    const output = await generateAdCopy(productName, productDescription, platform);
    res.json(output);
  } catch (error) {
    handleError(res, 'Gemini failed to structure targeted creative ad copy.', error);
  }
});

router.post('/ai/rephrase', async (req: Request, res: Response) => {
  const { text, style } = req.body;
  if (!text || !style) {
    res.status(400).json({ error: 'Target Text and Rephrase tone/style are required.' });
    return;
  }
  try {
    const updatedText = await rephraseContentText(text, style);
    res.json({ rephrased: updatedText });
  } catch (error) {
    handleError(res, 'Gemini failed to align rephrased context style.', error);
  }
});

// ==========================================
// 5. LEADS MANAGEMENT ENDPOINTS
// ==========================================
router.get('/leads', (req: Request, res: Response) => {
  try {
    res.json(dbConnection.collection('leads'));
  } catch (error) {
    handleError(res, 'Failed to fetch customer leads databases.', error);
  }
});

router.post('/leads', (req: Request, res: Response) => {
  const { name, email, phone, source, score, status, notes, aiResponseSuggestion } = req.body;
  if (!name || !email) {
    res.status(400).json({ error: 'Lead name and email address are required.' });
    return;
  }
  try {
    const newLead: Lead = {
      id: `lead_${Date.now()}`,
      name,
      email,
      phone: phone || undefined,
      source: source || 'Direct Webform Connection',
      score: score ? Number(score) : Math.floor(Math.random() * 40) + 55, // 55-95 range default
      status: status || 'new',
      notes: notes || '',
      aiResponseSuggestion: aiResponseSuggestion || "Analyzing lead indicators to prepare custom follow-up text...",
      createdAt: new Date().toISOString()
    };
    dbConnection.updateDb(db => {
      db.leads.unshift(newLead);
    });
    res.json({ success: true, lead: newLead });
  } catch (error) {
    handleError(res, 'Failed to initialize lead entry.', error);
  }
});

router.patch('/leads/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const updates = req.body;
  try {
    let target: Lead | undefined;
    dbConnection.updateDb(db => {
      const idx = db.leads.findIndex(l => l.id === id);
      if (idx !== -1) {
        db.leads[idx] = { ...db.leads[idx], ...updates };
        target = db.leads[idx];
      }
    });
    if (!target) {
      res.status(404).json({ error: 'Lead entry matching parameters was not found.' });
      return;
    }
    res.json({ success: true, lead: target });
  } catch (error) {
    handleError(res, 'Failed to write lead updates.', error);
  }
});

// ==========================================
// 6. AI AGENT CENTRE / TASKS ENDPOINTS
// ==========================================
router.get('/agent/tasks', (req: Request, res: Response) => {
  try {
    res.json(dbConnection.collection('agent_tasks'));
  } catch (error) {
    handleError(res, 'Failed to lookup autonomous agent tasks.', error);
  }
});

router.post('/agent/tasks', (req: Request, res: Response) => {
  const { title, description, type } = req.body;
  if (!title || !description || !type) {
    res.status(400).json({ error: 'Task Title, target description prompt, and type are required.' });
    return;
  }
  try {
    const newTask: AgentTask = {
      id: `task_${Date.now()}`,
      title,
      description,
      type,
      status: 'pending_approval',
      requestedBy: 'houcinebelhoul5@gmail.com',
      approved: false,
      createdAt: new Date().toISOString()
    };
    dbConnection.updateDb(db => {
      db.agent_tasks.unshift(newTask);
    });
    res.json({ success: true, task: newTask });
  } catch (error) {
    handleError(res, 'Failed to compile and queue autonomous agent task.', error);
  }
});

router.post('/agent/tasks/:id/approve', async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    let taskToExecute: AgentTask | undefined;
    const db = dbConnection.getDb();
    const taskFound = db.agent_tasks.find(t => t.id === id);
    
    if (!taskFound) {
      res.status(404).json({ error: 'Autonomous task not found.' });
      return;
    }

    // Update status to 'running' and approved = true
    dbConnection.updateDb(db => {
      const idx = db.agent_tasks.findIndex(t => t.id === id);
      if (idx !== -1) {
        db.agent_tasks[idx].status = 'running';
        db.agent_tasks[idx].approved = true;
      }
    });

    // Execute background AI audit/report using Gemini
    const aiExecutionResult = await executeAuditOrReportingTask(
      taskFound.type,
      taskFound.title,
      taskFound.description
    );

    // Write completion results
    dbConnection.updateDb(db => {
      const idx = db.agent_tasks.findIndex(t => t.id === id);
      if (idx !== -1) {
        db.agent_tasks[idx].status = 'completed';
        db.agent_tasks[idx].resultReport = aiExecutionResult.reportText;
        db.agent_tasks[idx].actionItems = aiExecutionResult.actionItems;
      }
    });

    const refreshedTask = dbConnection.getDb().agent_tasks.find(t => t.id === id);
    
    // Push notification of execution completion
    const newNotif = {
      id: `not_${Date.now()}`,
      title: `Agent Task Accomplished!`,
      message: `Your requested task "${taskFound.title}" was approved and executed successfully. Proposing ${aiExecutionResult.actionItems?.length || 0} optimization keys.`,
      type: 'success' as const,
      read: false,
      createdAt: new Date().toISOString()
    };
    
    dbConnection.updateDb(db => {
      db.notifications.unshift(newNotif);
    });

    res.json({ success: true, task: refreshedTask });
  } catch (error) {
    // Write failure state back to task list to prevent freezing
    dbConnection.updateDb(db => {
      const idx = db.agent_tasks.findIndex(t => t.id === id);
      if (idx !== -1) {
        db.agent_tasks[idx].status = 'failed';
        db.agent_tasks[idx].resultReport = `Execution suspended. Internal diagnostic: ${error?.message || error}`;
      }
    });
    handleError(res, 'AI Agent struggled to execute background task routine.', error);
  }
});

// ==========================================
// 7. NOTIFICATIONS ENDPOINTS
// ==========================================
router.get('/notifications', (req: Request, res: Response) => {
  try {
    res.json(dbConnection.collection('notifications'));
  } catch (error) {
    handleError(res, 'Failed to reload warning and alert list.', error);
  }
});

router.post('/notifications/clear', (req: Request, res: Response) => {
  try {
    dbConnection.updateDb(db => {
      db.notifications.forEach(n => { n.read = true; });
    });
    res.json({ success: true, notifications: dbConnection.collection('notifications') });
  } catch (error) {
    handleError(res, 'Failed to clear alarms.', error);
  }
});

// ==========================================
// 8. SUBSCRIPTIONS & SETTINGS
// ==========================================
router.get('/settings/profile', (req: Request, res: Response) => {
  try {
    const primaryUser = dbConnection.collection('users')[0];
    const organization = dbConnection.collection('organizations')[0];
    res.json({ user: primaryUser, organization });
  } catch (error) {
    handleError(res, 'Failed to fetch active organization settings.', error);
  }
});

router.post('/settings/profile', (req: Request, res: Response) => {
  const { name, email, organizationName } = req.body;
  try {
    dbConnection.updateDb(db => {
      if (db.users[0]) {
        if (name) db.users[0].name = name;
        if (email) db.users[0].email = email;
      }
      if (db.organizations[0] && organizationName) {
        db.organizations[0].name = organizationName;
      }
    });
    res.json({
      success: true,
      user: dbConnection.collection('users')[0],
      organization: dbConnection.collection('organizations')[0]
    });
  } catch (error) {
    handleError(res, 'Failed to customize organization setup parameters.', error);
  }
});

export default router;
