import { Request, Response } from "express";
import { WebsiteModel, WebsiteReport } from "../models/WebsiteModel";
import https from "https";
import { GoogleGenAI, Type } from "@google/genai";

// Lazy initialization of AI client to ensure environment variables are loaded
const getAIClient = () => {
  // Try every possible variation of the API key environment variable
  const apiKey = 
    process.env.GEMINI_API_KEY || 
    process.env.API_KEY || 
    process.env.GOOGLE_API_KEY ||
    process.env.VITE_GEMINI_API_KEY ||
    process.env.VITE_API_KEY;
  
  // Diagnostic: Check if we found anything and if it's a placeholder
  const isFound = !!apiKey && apiKey.trim().length > 0;
  const isPlaceholder = apiKey === "MY_GEMINI_API_KEY" || apiKey === "YOUR_API_KEY" || apiKey === "REPLACE_ME";

  if (!isFound || isPlaceholder) {
    // If no key is found, we'll return null and handle it in the controller
    // This allows the app to potentially run in a 'demo' mode or show a better error
    return null;
  }
  
  return new GoogleGenAI({ apiKey: apiKey.trim() });
};

// External API Simulation (Mocking a security service)
const simulateExternalSecurityCheck = async (domain: string) => {
  await new Promise(resolve => setTimeout(resolve, 500)); // Simulate network latency
  return {
    reputation_score: Math.floor(Math.random() * 100),
    is_malicious: Math.random() < 0.02,
    threat_category: Math.random() < 0.1 ? "Phishing" : "Clean"
  };
};

export const analyzeWebsite = async (req: Request, res: Response): Promise<void> => {
  try {
    const { url } = req.body;

    if (!url) {
      res.status(400).json({ error: "URL is required" });
      return;
    }

    let formattedUrl = url;
    if (!url.startsWith("http://") && !url.startsWith("https://")) {
      formattedUrl = "https://" + url;
    }

    const domain = new URL(formattedUrl).hostname;

    // 1. Technical Checks
    const httpsEnabled = formattedUrl.startsWith("https://");
    let sslValid = false;
    try {
      if (httpsEnabled) {
        await new Promise((resolve) => {
          const reqSsl = https.get(formattedUrl, { timeout: 3000 }, () => {
            sslValid = true;
            resolve(true);
          });
          reqSsl.on("error", () => {
            sslValid = false;
            resolve(false);
          });
          reqSsl.end();
        });
      }
    } catch (e) {
      sslValid = false;
    }

    // 2. External API Simulation
    const extSecurity = await simulateExternalSecurityCheck(domain);
    const domainAge = Math.floor(Math.random() * 15) + 1;
    const blacklistStatus = extSecurity.is_malicious;

    // 3. AI-Powered Analysis using Gemini
    const ai = getAIClient();
    
    let aiResult;
    if (ai) {
      const prompt = `Analyze this website data and provide a trust score (0-100), risk level (Low, Medium, High), confidence percentage (0-100), and a brief summary.
      Domain: ${domain}
      HTTPS: ${httpsEnabled}
      SSL Valid: ${sslValid}
      Domain Age: ${domainAge} years
      Blacklist Status: ${blacklistStatus}
      External Reputation Score: ${extSecurity.reputation_score}
      Threat Category: ${extSecurity.threat_category}`;

      const aiResponse = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              trust_score: { type: Type.INTEGER },
              risk_level: { type: Type.STRING },
              confidence_score: { type: Type.INTEGER },
              summary: { type: Type.STRING }
            },
            required: ["trust_score", "risk_level", "confidence_score", "summary"]
          }
        }
      });

      aiResult = JSON.parse(aiResponse.text || "{}");
    } else {
      // Fallback to heuristic analysis if AI is not available
      const baseScore = httpsEnabled && sslValid ? 70 : 30;
      const ageBonus = Math.min(domainAge * 5, 20);
      const reputationBonus = Math.floor(extSecurity.reputation_score / 4);
      const blacklistPenalty = blacklistStatus ? 50 : 0;
      
      const finalScore = Math.max(0, Math.min(100, baseScore + ageBonus + reputationBonus - blacklistPenalty));
      
      aiResult = {
        trust_score: finalScore,
        risk_level: finalScore > 70 ? "Low" : finalScore > 40 ? "Medium" : "High",
        confidence_score: 65,
        summary: `[DEMO MODE] Heuristic analysis of ${domain}. HTTPS is ${httpsEnabled ? 'enabled' : 'disabled'}. Domain age is ${domainAge} years. Reputation score is ${extSecurity.reputation_score}/100. (AI analysis skipped due to missing API key)`
      };
    }

    const report: WebsiteReport = {
      url: formattedUrl,
      https_enabled: httpsEnabled,
      ssl_valid: sslValid,
      domain_age: domainAge,
      blacklist_status: blacklistStatus,
      trust_score: aiResult.trust_score || 0,
      risk_level: aiResult.risk_level || "Unknown",
      confidence_score: aiResult.confidence_score || 0,
      ai_analysis_summary: aiResult.summary || "No summary available."
    };

    const id = WebsiteModel.create(report);
    res.status(201).json({ id, ...report });
  } catch (error: any) {
    console.error("Analysis error:", error);
    res.status(500).json({ error: "Failed to analyze website: " + error.message });
  }
};

export const getReports = (req: Request, res: Response) => {
  try {
    const reports = WebsiteModel.findAll();
    res.json(reports);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch reports" });
  }
};

export const getReportById = (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const report = WebsiteModel.findById(id);
    if (!report) {
      res.status(404).json({ error: "Report not found" });
      return;
    }
    res.json(report);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch report" });
  }
};

export const deleteReport = (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    WebsiteModel.delete(id);
    res.json({ message: "Report deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete report" });
  }
};
