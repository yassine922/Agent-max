import { GoogleGenAI, Type } from "@google/genai";

// Lazy-loaded Gemini AI client helper to keep compilation and app execution secure
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI | null {
  if (aiClient) return aiClient;
  
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey.trim() === "") {
    console.warn("⚠️ GEMINI_API_KEY not configured. Running in structural simulation fallback mode.");
    return null;
  }

  try {
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    return aiClient;
  } catch (error) {
    console.error("❌ Failed to initialize GoogleGenAI client:", error);
    return null;
  }
}

/**
 * AI Content Creator agent methods
 */
export async function generateContentIdea(topic: string, platform: string): Promise<{
  ideas: { title: string; explanation: string; suggestedHashtags: string[] }[];
}> {
  const client = getGeminiClient();
  const prompt = `Give me 3 viral, high-quality, smart, and interactive content ideas for ${platform} about: "${topic}". Response must be strictly formatted in JSON adhering to this schema:
  {
    "ideas": [
      {
        "title": "Short catchy title",
        "explanation": "Extremely detailed description of why this captures interest and instructions for visuals.",
        "suggestedHashtags": ["tag1", "tag2"]
      }
    ]
  }`;

  if (!client) {
    // Elegant fallback simulation
    return {
      ideas: [
        {
          title: `Behind the Scenes: Exploring ${topic}`,
          explanation: "Take your audience behind the curtain of your production or strategy line. People relate highly to humanized, transparent team loops. Showcase a quick raw video on mobile.",
          suggestedHashtags: [topic.replace(/\s+/g, ""), "BehindTheScenes", "BrandGrowth"]
        },
        {
          title: `How ${topic} Solves Common Bottlenecks`,
          explanation: "Focus on a specific problem your typical customer faces, and visually map out the three-step resolution pathway with an aesthetic graphic, using warm typography.",
          suggestedHashtags: [topic.replace(/\s+/g, ""), "SolveProblems", "EfficiencyTips"]
        },
        {
          title: `Debunking Common Myths About ${topic}`,
          explanation: "Write an interactive carousel debunking three popular misconceptions. It educates, triggers conversation in the comments, and establishes authoritative industry expertise.",
          suggestedHashtags: [topic.replace(/\s+/g, ""), "IndustryTruths", "FactsOnly"]
        }
      ]
    };
  }

  try {
    const response = await client.models.generateContent({
      model: "gemini-2.0-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            ideas: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  explanation: { type: Type.STRING },
                  suggestedHashtags: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                  }
                },
                required: ["title", "explanation", "suggestedHashtags"]
              }
            }
          },
          required: ["ideas"]
        }
      }
    });

    const parsedJson = JSON.parse(response.text || "{}");
    return parsedJson;
  } catch (error) {
    console.error("Gemini API call error in generateContentIdea:", error);
    throw new Error("Unable to contact AI Content Creator agent. Please check your network or key.");
  }
}

export async function writePlatformPost(theme: string, platform: string, tone: string): Promise<{
  postText: string;
  suggestedHashtags: string[];
}> {
  const client = getGeminiClient();
  const prompt = `Write a high-converting, deeply engaging and professionally polished social post for ${platform} based on: "${theme}". 
  The tone of writing must be "${tone}". Ensure it includes visual placement markers and call to action triggers.
  Response must be strictly formatted in JSON adhering to this schema:
  {
    "postText": "The actual written caption body text",
    "suggestedHashtags": ["tag1", "tag2", "tag3"]
  }`;

  if (!client) {
    return {
      postText: `🌟 Looking to excel in ${theme}? Here is a comprehensive guide to doing it right!\n\nWhether you are scaling or just starting, consistency is the key to mastering your platform footprint. Tap the link in our bio for real-time optimizations, or drop a comment with your biggest challenge below!\n\n[Visual recommendation: High-resolution image of a modern team dashboard showcasing high-contrast graphics.]`,
      suggestedHashtags: [theme.replace(/\s+/g, ""), "ModernCreator", "ScaleTips"]
    };
  }

  try {
    const response = await client.models.generateContent({
      model: "gemini-2.0-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            postText: { type: Type.STRING },
            suggestedHashtags: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["postText", "suggestedHashtags"]
        }
      }
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Gemini writePlatformPost error:", error);
    throw new Error("AI Text Generator failed to compile the caption.");
  }
}

export async function generateAdCopy(productName: string, productDescription: string, platform: string): Promise<{
  headLine: string;
  primaryText: string;
  ctaText: string;
}> {
  const client = getGeminiClient();
  const prompt = `Generate a high-converting digital advertising copy (Ad Copy) for ${platform} promoting: 
  Product: "${productName}"
  Description: "${productDescription}"
  Response must be strictly formatted in JSON adhering to this schema:
  {
    "headLine": "Short hook headline (max 40 chars)",
    "primaryText": "Primary caption hook, outlining value propositions, social proof, and pain point solvers.",
    "ctaText": "CTA Label e.g. Shop Now, Sign Up, Book Demo"
  }`;

  if (!client) {
    return {
      headLine: `Supercharge results with ${productName}!`,
      primaryText: `💡 Tired of inefficient processes? ${productDescription || "Our specialized AI solutions bridge the gap directly."} Join thousands of businesses scaling organically without the headache. Click below to secure your workspace demo today!`,
      ctaText: "Get Started Now"
    };
  }

  try {
    const response = await client.models.generateContent({
      model: "gemini-2.0-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            headLine: { type: Type.STRING },
            primaryText: { type: Type.STRING },
            ctaText: { type: Type.STRING }
          },
          required: ["headLine", "primaryText", "ctaText"]
        }
      }
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Gemini generateAdCopy error:", error);
    throw new Error("AI Ad Builder struggled to align ad copy specifications.");
  }
}

export async function generateMarketingCampaign(brief: string, budget: number): Promise<{
  campaignName: string;
  suggestedAdSets: { name: string; targeting: string; dailyBudget: number }[];
  strategicTimeline: string[];
}> {
  const client = getGeminiClient();
  const prompt = `Generate a full multi-channel digital marketing campaign structure based on this user brief:
  "${brief}" 
  Total Budget: $${budget}
  Provide targeted demographic segments, channel rebalancing recommendations, and a weekly strategy.
  Response must be strictly formatted in JSON adhering to this schema:
  {
    "campaignName": "Catchy professional campaign name",
    "suggestedAdSets": [
      { "name": "Ad Set Segment Label", "targeting": "Targeting demography, age, interests, behavior", "dailyBudget": 45 }
    ],
    "strategicTimeline": ["Week 1: Focus description", "Week 2: Focus description"]
  }`;

  if (!client) {
    return {
      campaignName: "Zenith OmniAI Conversion Campaign",
      suggestedAdSets: [
        { name: "Digital Innovators & Agencies", targeting: "Ages 24-45, Interests: SaaS, Growth Marketing, Lead Gen, Hubspot; Exclude: students", dailyBudget: budget * 0.4 / 14 },
        { name: "Small Retail Business Owners", targeting: "Ages 30-55, Interests: Shopify, Local Business, Digital Ads, Instagram Shops", dailyBudget: budget * 0.6 / 14 }
      ],
      strategicTimeline: [
        "Week 1: Establish high-impact awareness using short portrait reels showing direct product utility.",
        "Week 2: Retarget website visitors with direct social proof, case studies, and a limited-time 15% discount code.",
        "Week 3: Analyze lead qualities and narrow down lower-performing adsets, moving the budget to highly-converting audiences."
      ]
    };
  }

  try {
    const response = await client.models.generateContent({
      model: "gemini-2.0-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            campaignName: { type: Type.STRING },
            suggestedAdSets: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  targeting: { type: Type.STRING },
                  dailyBudget: { type: Type.NUMBER }
                },
                required: ["name", "targeting", "dailyBudget"]
              }
            },
            strategicTimeline: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
}
          },
          required: ["campaignName", "suggestedAdSets", "strategicTimeline"]
        }
      }
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Gemini generateMarketingCampaign error:", error);
    throw new Error("AI Campaign Structurer failed to calculate optimal campaign timelines.");
  }
}

/**
 * Rephrasing agent
 */
export async function rephraseContentText(originalText: string, targetStyle: string): Promise<string> {
  const client = getGeminiClient();
  const prompt = `Rephrase the following marketing text to make it sound intensely "${targetStyle}". Keep the core value proposition but deliver it in style:
  Original: "${originalText}"
  Response must be the rephrased text ONLY without any explanations or additional quotes.`;

  if (!client) {
    if (targetStyle === 'bold') {
      return `💥 Stop wasting time. Here's exactly how we rewrite the rulebook: ${originalText.slice(0, 80)}... Join the movement.`;
    } else if (targetStyle === 'educational') {
      return `💡 Research shows that clarity and efficiency are paramount. Let's explore the science behind this concept: ${originalText} This structured shift improves overall organic metrics.`;
    } else {
      return `✨ Discover a refined, strategic way forward. ${originalText} Speak to a consultant today to evaluate your unique growth roadmap.`;
    }
  }

  try {
    const response = await client.models.generateContent({
      model: "gemini-2.0-flash",
      contents: prompt,
    });
    return response.text?.trim() || originalText;
  } catch (error) {
    console.error("Gemini rephraseContentText error:", error);
    return originalText;
  }
}

/**
 * AI Autonomous Task execution agent
 */
export async function executeAuditOrReportingTask(taskType: string, taskTitle: string, description: string): Promise<{
  reportText: string;
  actionItems: string[];
}> {
  const client = getGeminiClient();
  const prompt = `As an expert AI Digital Marketing Agent, perform this autonomous background action:
  Task Category: ${taskType}
  Task Name: ${taskTitle}
  Core focus: ${description}
  
  Review standard accounts reach, conversion indicators, and lead tracking to compose a full audit report.
  Response must be formatted strictly in JSON adhering to this schema:
  {
    "reportText": "A comprehensive markdown review report with indicators, stats, observations, and advice.",
    "actionItems": ["Action Item 1 to implement immediately", "Action Item 2 to implement immediately"]
  }`;

  if (!client) {
    return {
      reportText: `### 📊 ${taskTitle} - Audit Summary
- **Audited Metrics**: Platform CTR, User Engagement Distribution, Retargeting CPA.
- **Critical Diagnostics**: Our Instagram and Google Search metrics are performing in healthy corridors, but Facebook conversions are currently suffering from **Ad Fatigue** (high CPR over the last 5 days).
- **Growth Multipliers**: Shifting creatives on Facebook to high-contrast user testimonials will immediately revitalize reach and decrease conversion costs.`,
      actionItems: [
        "Rotate Facebook ad creatives with responsive customer testimonials.",
        "Raise AdWords keyword bidding limits on long-tail queries like 'AI automated marketing tools'.",
        "Enable scheduled delivery for Instagram Reels on Wednesday afternoon peak windows."
      ]
    };
  }

  try {
    const response = await client.models.generateContent({
      model: "gemini-2.0-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            reportText: { type: Type.STRING },
            actionItems: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["reportText", "actionItems"]
        }
      }
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Gemini executeAuditOrReportingTask error:", error);
    throw new Error("AI Agent was unable to complete the background execution successfully.");
  }
}

/**
 * Legacy / server.ts-facing aliases — keep backwards compatibility with
 * the original `src/ai/gemini.ts` interface used by server.ts.
 */

export async function generateAlicampaignBrief(brief: string, budget: number): Promise<{
  campaignName: string;
  strategicTimeline: string[];
  suggestedAdSets: { name: string; dailyBudget: number; targeting: string }[];
}> {
  // Reuse the existing structured campaign generator
  return generateMarketingCampaign(brief, budget);
}

export async function generateLeadResponse(
  name: string,
  notes: string,
  source: string
): Promise<string> {
  const client = getGeminiClient();
  const prompt = `You are a friendly B2B sales assistant. Write a short, warm, personalized follow-up message to a new lead.
  Lead name: ${name}
  Lead source: ${source}
  Internal notes: ${notes}
  Output ONLY the message text, no quotes, no preamble.`;

  if (!client) {
    return `Hi ${name}! 👋 Thanks for your interest via ${source}. I'd love to learn more about what you're working on — got 10 minutes this week for a quick chat? ${notes ? `I read your note: ${notes}` : ""}`.trim();
  }

  try {
    const response = await client.models.generateContent({
      model: "gemini-2.0-flash",
      contents: prompt,
    });
    return response.text?.trim() || `Hi ${name}, thanks for reaching out!`;
  } catch (error) {
    console.error("Gemini generateLeadResponse error:", error);
    return `Hi ${name}, thanks for your interest! We'll be in touch shortly.`;
  }
}

export async function runAgentAuditTask(
  taskTitle: string,
  description: string,
  taskType: string
): Promise<{
  reportText: string;
  actionItems: string[];
}> {
  return executeAuditOrReportingTask(taskType, taskTitle, description);
}

export { getGeminiClient };
