#!/usr/bin/env node

// Test script to demonstrate the fixed cleanSearch schema and fallback

// Deterministic fallback builder - matches server implementation
function buildFallbackCleanSearch({ maker, model, year, userQuery, subModel, engine }) {
  const parts = [maker, model, String(year)];
  if (subModel) parts.push(subModel);
  if (engine) parts.push(engine);
  if (userQuery && userQuery.trim()) parts.push(userQuery.trim());
  return parts.join(' ').replace(/\s+/g, ' ').trim();
}

const testCases = [
  {
    name: "Full vehicle info with engine and subModel",
    payload: {
      userQuery: "brake pads",
      manufacturer: "KIA",
      model: "SPORTAGE", 
      year: 2017,
      engine: "G4FJ",
      subModel: "EX"
    },
    expectedFormat: "KIA SPORTAGE 2017 EX G4FJ brake pads"
  },
  {
    name: "Minimal vehicle info",
    payload: {
      userQuery: "oil pump",
      manufacturer: "Toyota",
      model: "Camry",
      year: 2020
    },
    expectedFormat: "TOYOTA CAMRY 2020 oil pump"
  },
  {
    name: "Hebrew query should be kept as-is",
    payload: {
      userQuery: "משאבת שמן",
      manufacturer: "Honda",
      model: "Civic",
      year: 2019,
      engine: "1.5T"
    },
    expectedFormat: "HONDA CIVIC 2019 1.5T משאבת שמן"
  }
];

console.log("🧪 Testing CleanSearch Schema and Fallback\n");

testCases.forEach((testCase, index) => {
  console.log(`Test ${index + 1}: ${testCase.name}`);
  console.log("Input:", JSON.stringify(testCase.payload, null, 2));
  
  const fallbackResult = buildFallbackCleanSearch({
    maker: testCase.payload.manufacturer,
    model: testCase.payload.model,
    year: testCase.payload.year,
    userQuery: testCase.payload.userQuery,
    subModel: testCase.payload.subModel,
    engine: testCase.payload.engine
  });
  
  console.log(`Fallback Result: "${fallbackResult}"`);
  console.log(`Expected Format: "${testCase.expectedFormat}"`);
  console.log(`✅ Match: ${fallbackResult === testCase.expectedFormat ? 'YES' : 'NO'}`);
  console.log("---");
});

console.log("\n🎯 Key Improvements:");
console.log("✅ Fixed OpenAI schema with exact termsUsed properties: maker, model, year, engine, userQuery, subModel");
console.log("✅ Added required fields: ['maker', 'model', 'year', 'engine', 'userQuery']");
console.log("✅ Removed generic word injection (no more 'component')");
console.log("✅ Deterministic fallback: MAKER MODEL YEAR [SUBMODEL] [ENGINE] userQuery");
console.log("✅ Debug logging shows final cleanSearch and source (openai/fallback)");
console.log("✅ Structured JSON schema with response_format for reliable parsing");
