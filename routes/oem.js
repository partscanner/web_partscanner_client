const express = require("express");
const router = express.Router();
const { askChatGPT } = require("../services/chatGptService");
const { validateOEM } = require("../utils/oemParser");

// POST /api/oem/extract
router.post("/extract", async (req, res) => {
  const { model, subModel, year, manufacturer, userQuery } = req.body;

  console.log("🤖 [OEM EXTRACTION REQUEST]");
  console.log("  User Query:", userQuery);
  console.log("  Manufacturer:", manufacturer);
  console.log("  Model:", model);
  console.log("  SubModel:", subModel);
  console.log("  Year:", year);
  console.log("  Request Body:", req.body);

  if (!model || !year || !userQuery) {
    console.log("❌ [OEM REQUEST ERROR] Missing required fields");
    return res.status(400).json({ error: "Missing required fields (model, year, userQuery)" });
  }

  if (!manufacturer) {
    console.log("❌ [OEM REQUEST ERROR] Missing manufacturer");
    return res.status(400).json({ error: "Missing manufacturer information" });
  }

  try {
    // Translate Hebrew query to English before sending to ChatGPT
    let translatedQuery = userQuery;
    const isHebrew = /[\u0590-\u05FF]/.test(userQuery);
    
    if (isHebrew) {
      console.log("🔄 [TRANSLATION] Detected Hebrew query, translating to English");
      try {
        const translationPrompt = `Translate this Hebrew text to English. Return only the English translation, nothing else: "${userQuery}"`;
        translatedQuery = await askChatGPT(translationPrompt);
        console.log("✅ [TRANSLATION] Hebrew to English:", userQuery, "→", translatedQuery);
      } catch (translationError) {
        console.warn("⚠️ [TRANSLATION] Failed to translate, using original query:", translationError.message);
        translatedQuery = userQuery;
      }
    }

    // Construct the exact prompt structure as specified
    const prompt = `You are an assistant specialized in automotive parts catalogs.
Your task is to extract the OEM part number (Original Equipment Manufacturer number) of an auto part.

Input details:
- Manufacturer: ${manufacturer}
- Model: ${model}
- Year: ${year}
- Query (user description): "${translatedQuery}"

Instructions:
1. If possible, return the most probable OEM part number for the described part.
2. Always provide a single part number if found. Example: "51761092".
3. If multiple OEMs exist, choose the most common or standard one.
4. If no OEM part number can be confidently found, return exactly:
   { "partNumber": null, "cleanSearch": "${translatedQuery.toLowerCase()}", "confidence": 0 }
5. If found, respond strictly in JSON format like this:
   {
     "partNumber": "XXXXXX",
     "cleanSearch": "${translatedQuery.toLowerCase()}",
     "confidence": 85
   }`;

    console.log("📡 [OUTGOING REQUEST TO OPENAI]");
    console.log("  Prompt length:", prompt.length);
    console.log("  Translated query:", translatedQuery);

    const raw = await askChatGPT(prompt);
    console.log("📝 [OPENAI RESPONSE]:", raw);

    let parsed;
    try {
      parsed = JSON.parse(raw);
      console.log("✅ [JSON PARSING SUCCESS]:", parsed);
    } catch (parseError) {
      console.log("⚠️ [JSON PARSING FAILED] Using fallback response");
      console.log("  Parse Error:", parseError.message);
      console.log("  Raw Response:", raw);
      
      // Try to extract part number from raw text
      const partNumberMatch = raw.match(/[A-Z0-9\-]{5,}/);
      const extractedPartNumber = partNumberMatch ? partNumberMatch[0] : null;
      
      parsed = {
        partNumber: extractedPartNumber,
        cleanSearch: translatedQuery.toLowerCase(),
        confidence: extractedPartNumber ? 50 : 0
      };
      console.log("🔧 [FALLBACK RESPONSE]:", parsed);
    }

    // Validate OEM number if present
    if (parsed.partNumber && !validateOEM(parsed.partNumber)) {
      console.log("❌ [OEM VALIDATION] Invalid OEM format:", parsed.partNumber);
      parsed.partNumber = null;
      parsed.confidence = 0;
    }

    // Ensure confidence is a number
    if (typeof parsed.confidence === 'string') {
      const confidenceMap = { 'high': 85, 'medium': 50, 'low': 25 };
      parsed.confidence = confidenceMap[parsed.confidence] || 0;
    }

    // Ensure cleanSearch is always present
    if (!parsed.cleanSearch) {
      parsed.cleanSearch = translatedQuery.toLowerCase();
    }

    console.log("📤 [FINAL OEM RESPONSE]:", parsed);
    res.json(parsed);

  } catch (e) {
    console.error("❌ [OEM EXTRACTION ERROR]", e);
    
    // Always return a valid JSON response instead of 500 error
    const fallbackResponse = {
      partNumber: null,
      cleanSearch: userQuery.toLowerCase(),
      confidence: 0
    };
    
    console.log("🔄 [ERROR FALLBACK] Returning safe response:", fallbackResponse);
    res.json(fallbackResponse);
  }
});

module.exports = router;
