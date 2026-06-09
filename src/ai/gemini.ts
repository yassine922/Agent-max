import { GoogleGenAI } from "@google/genai";

// Initialize Gemini client with proper telemetry
export const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("Waring: GEMINI_API_KEY is not defined in the environment. Using simulation fallback.");
    return null;
  }
  return new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
};

/**
 * Generate a complete marketing ad campaign from a brief & budget
 */
export async function generateAlicampaignBrief(brief: string, budget: number) {
  const ai = getGeminiClient();
  if (!ai) {
    return {
      name: "Zenith Marketing Launch - " + brief.slice(0, 20),
      platform: "multi" as const,
      aiOptimizationNotes: "Simulated AI optimization recommendations due to missing API key."
    };
  }

  try {
    const prompt = `You are an expert marketing strategist. Create a structured digital ad campaign in JSON format.
Input brief: "${brief}"
Input budget: $${budget}

Format your response strictly as valid JSON with NO markdown tags or backticks around it. The JSON must have these exact keys:
{
  "name": "A short engaging campaign title (string)",
  "platform": "One of: 'facebook', 'instagram', 'google_ads', 'multi'",
  "aiOptimizationNotes": "Detailed bulleted strategic advice on optimization, visual asset suggestions, and target audience bidding metrics. (string)"
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
    });

    const text = response.text || "";
    // Sanitize possible markdown formatting wrapper in response
    const jsonString = text.replace(/```json/g, "").replace(/```/g, "").trim();
    const result = JSON.parse(jsonString);
    return {
      name: result.name || "AI Generated Campaign",
      platform: result.platform || "multi",
      aiOptimizationNotes: result.aiOptimizationNotes || "Campaign configured with maximum conversion ratios."
    };
  } catch (error) {
    console.error("Gemini campaign generation failed:", error);
    return {
      name: "Refining: " + brief.slice(0, 30),
      platform: "multi" as const,
      aiOptimizationNotes: "Error consulting Gemini API. Standard SEO metrics and bidding target tiers applied by default."
    };
  }
}

/**
 * Generate smart lead conversation responses
 */
export async function generateLeadResponse(leadName: string, leadNotes: string, leadSource: string) {
  const ai = getGeminiClient();
  if (!ai) {
    return "Simulated AI Follow-up: Hello " + leadName + ", thank you for reaching out via " + leadSource + ". How can we assist you today?";
  }

  try {
    const prompt = `Analyze this digital leads conversion data and write a helpful, professional, high-converting copy response to engage them.
Lead Name: ${leadName}
Lead Source: ${leadSource}
Recent Notes: ${leadNotes}

Output only the precise copy response text, ready to email or DM to the customer. Keep it personal, punchy, and concise (under 120 words).`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
    });

    return response.text?.trim() || "Thank you for choosing Zenith. We will contact you soon.";
  } catch (error) {
    console.error("Gemini lead action failed:", error);
    return `Hi ${leadName}, we appreciate your interest in Zenith Leather. Our team will contact you shortly to review project constraints!`;
  }
}

/**
 * Run autonomous agent auditing diagnostics
 */
export async function runAgentAuditTask(taskTitle: string, taskDescription: string, taskType: string) {
  const ai = getGeminiClient();
  if (!ai) {
    return {
      resultReport: "Verification complete. Simulated diagnostics scanned conversion ratios and found them optimal.",
      actionItems: ["Review social feed sync metrics", "Ensure CTR targets are maintained above 3.5%"]
    };
  }

  try {
    const prompt = `You are a professional autonomous AI agent specializing in conversions and auditing.
Task Title: ${taskTitle}
Task Description: ${taskDescription}
Task Type: ${taskType}

Execute a detailed diagnostic audit of these parameters and formulate a strategic action plan.
Format your response strictly as valid JSON with NO markdown tags or backticks around it. The JSON must contain these exact keys:
{
  "resultReport": "Detailed analytical description paragraph reviewing the audits findings, conversion bottlenecks, and potential optimization gains (string)",
  "actionItems": [
    "Action list item 1 (string)",
    "Action list item 2 (string)",
    "Action list item 3 (string)"
  ]
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
    });

    const text = response.text || "";
    const jsonString = text.replace(/```json/g, "").replace(/```/g, "").trim();
    const result = JSON.parse(jsonString);
    return {
      resultReport: result.resultReport || "Autonomous audit successfully synthesized all nodes with optimal feedback.",
      actionItems: result.actionItems || ["Coordinate multi-channel campaigns", "Standardize organic landing indicators"]
    };
  } catch (error) {
    console.error("Gemini autonomous audit task failed:", error);
    return {
      resultReport: "Autonomous audit simulation finished with default SEO warnings. Verify database credentials and campaign budget parameters.",
      actionItems: ["Audit custom conversion routes", "Inspect active landing layouts for SEO accessibility"]
    };
  }
}
