const express = require("express");
const router = express.Router();

// Deterministic fallback builder - never invents tokens
function buildFallbackCleanSearch({ maker, model, year, userQuery, subModel, engine }) {
  const parts = [maker, model, String(year)];
  if (subModel) parts.push(subModel);
  if (engine) parts.push(engine);
  if (userQuery && userQuery.trim()) parts.push(userQuery.trim());
  return parts.join(' ').replace(/\s+/g, ' ').trim();
}

// Clean search schema for OpenAI structured output
const cleanSearchSchema = {
  name: "cleanSearch_normalization",
  schema: {
    type: "object",
    properties: {
      cleanSearch: { type: "string" },
      translated: { type: "string" },
      confidence: { type: "number" },
      termsUsed: {
        type: "object",
        properties: {
          maker: { type: "string" },
          model: { type: "string" },
          year: { type: "number" },
          subModel: { type: "string" },
          engine: { type: "string" },
          userQuery: { type: "string" }
        },
        required: ["maker", "model", "year", "engine", "userQuery"]
      }
    },
    required: ["cleanSearch", "translated", "confidence", "termsUsed"]
  }
};

// POST /api/oem/extract
router.post("/extract", async (req, res) => {
  const { model, subModel, year, manufacturer, userQuery, engine } = req.body;

  console.log("🤖 [OEM EXTRACTION REQUEST - ROUTES]");
  console.log("  User Query:", userQuery);
  console.log("  Manufacturer:", manufacturer);
  console.log("  Model:", model);
  console.log("  SubModel:", subModel);
  console.log("  Year:", year);
  console.log("  Engine:", engine);
  console.log("  Request Body:", req.body);

  if (!model || !year || !userQuery) {
    console.log("❌ [OEM REQUEST ERROR] Missing required fields");
    return res.status(400).json({ error: "Missing required fields (model, year, userQuery)" });
  }

  if (!manufacturer) {
    console.log("❌ [OEM REQUEST ERROR] Missing manufacturer");
    return res.status(400).json({ error: "Missing manufacturer information" });
  }

  // Always use deterministic fallback since chatGptService is missing
  console.log("🔧 [ROUTES FALLBACK] Using deterministic fallback (no OpenAI service)");
  
  const fallbackCleanSearch = buildFallbackCleanSearch({
    maker: manufacturer,
    model: model,
    year: year,
    userQuery: userQuery,
    subModel: subModel,
    engine: engine
  });

  // Debug log: final cleanSearch and its source
  console.log(`🎯 [FINAL CLEANSEARCH] "${fallbackCleanSearch}" (source: routes_fallback)`);
  
  const finalResponse = {
    cleanSearch: fallbackCleanSearch,
    translated: userQuery, // For compatibility
    confidence: 50 // Medium confidence for fallback
  };
  
  console.log("📤 [FINAL ROUTES RESPONSE]:", finalResponse);
  res.json(finalResponse);
});

module.exports = router;
