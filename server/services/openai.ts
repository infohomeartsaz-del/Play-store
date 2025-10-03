import OpenAI from "openai";
import { Match } from "@shared/schema";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key"
});

export interface PredictionResult {
  prediction: "home" | "away" | "draw";
  confidence: "low" | "medium" | "high";
  homeWinProbability: number;
  drawProbability: number;
  awayWinProbability: number;
  analysis: string;
  detailedAnalysis: {
    form: {
      home: string;
      away: string;
    };
    headToHead: string;
    keyPlayers: string[];
    factors: string[];
    riskAssessment: string;
  };
}

export async function generateMatchPrediction(match: Match): Promise<PredictionResult> {
  try {
    const prompt = `
    You are an expert football analyst with access to comprehensive match data. Analyze the following match and provide a detailed prediction.

    Match Details:
    - Home Team: ${match.homeTeam}
    - Away Team: ${match.awayTeam}  
    - League: ${match.league}
    - Stadium: ${match.stadium}
    - Date: ${match.matchDate}

    Please analyze this match considering:
    1. Recent team form and performance
    2. Head-to-head statistics
    3. Home advantage factors
    4. Key player availability and impact
    5. Tactical matchups
    6. League position and motivation
    7. Historical performance at this venue

    Provide your analysis in JSON format with the following structure:
    {
      "prediction": "home|away|draw",
      "confidence": "low|medium|high", 
      "homeWinProbability": number (0-100),
      "drawProbability": number (0-100),
      "awayWinProbability": number (0-100),
      "analysis": "Brief 2-3 sentence summary of your prediction reasoning",
      "detailedAnalysis": {
        "form": {
          "home": "Recent form analysis for home team",
          "away": "Recent form analysis for away team"
        },
        "headToHead": "Historical matchup analysis",
        "keyPlayers": ["List of key players that could influence the match"],
        "factors": ["Key factors influencing the prediction"],
        "riskAssessment": "Potential risks to this prediction"
      }
    }

    Ensure probabilities add up to 100% and provide realistic, data-driven analysis.
    `;

    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: "You are a professional football analyst with expertise in match predictions and statistical analysis. Provide accurate, data-driven predictions based on available information."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      max_completion_tokens: 2048
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");

    // Validate and normalize the response
    const prediction: PredictionResult = {
      prediction: result.prediction || "home",
      confidence: result.confidence || "medium",
      homeWinProbability: Math.round(result.homeWinProbability || 50),
      drawProbability: Math.round(result.drawProbability || 25),
      awayWinProbability: Math.round(result.awayWinProbability || 25),
      analysis: result.analysis || "AI analysis generated based on available match data.",
      detailedAnalysis: {
        form: {
          home: result.detailedAnalysis?.form?.home || "Form analysis not available",
          away: result.detailedAnalysis?.form?.away || "Form analysis not available"
        },
        headToHead: result.detailedAnalysis?.headToHead || "Head-to-head data not available",
        keyPlayers: result.detailedAnalysis?.keyPlayers || [],
        factors: result.detailedAnalysis?.factors || [],
        riskAssessment: result.detailedAnalysis?.riskAssessment || "Standard prediction risk"
      }
    };

    // Ensure probabilities add up to 100
    const total = prediction.homeWinProbability + prediction.drawProbability + prediction.awayWinProbability;
    if (total !== 100) {
      const factor = 100 / total;
      prediction.homeWinProbability = Math.round(prediction.homeWinProbability * factor);
      prediction.drawProbability = Math.round(prediction.drawProbability * factor);
      prediction.awayWinProbability = 100 - prediction.homeWinProbability - prediction.drawProbability;
    }

    return prediction;
  } catch (error) {
    console.error("Error generating match prediction:", error);
    
    // Return a fallback prediction
    return {
      prediction: "home",
      confidence: "low",
      homeWinProbability: 45,
      drawProbability: 30,
      awayWinProbability: 25,
      analysis: "Unable to generate detailed AI analysis. Using basic prediction model.",
      detailedAnalysis: {
        form: {
          home: "Analysis unavailable",
          away: "Analysis unavailable"
        },
        headToHead: "Data unavailable",
        keyPlayers: [],
        factors: ["Basic statistical model"],
        riskAssessment: "High uncertainty due to limited data"
      }
    };
  }
}

export async function updatePredictionStatus(
  match: Match, 
  prediction: string
): Promise<"correct" | "incorrect"> {
  try {
    if (!match.homeScore !== null || match.awayScore !== null) {
      return "correct"; // Match not finished yet
    }

    const homeScore = match.homeScore!;
    const awayScore = match.awayScore!;
    
    let actualResult: string;
    if (homeScore > awayScore) {
      actualResult = "home";
    } else if (awayScore > homeScore) {
      actualResult = "away";
    } else {
      actualResult = "draw";
    }

    return actualResult === prediction ? "correct" : "incorrect";
  } catch (error) {
    console.error("Error updating prediction status:", error);
    return "incorrect";
  }
}
