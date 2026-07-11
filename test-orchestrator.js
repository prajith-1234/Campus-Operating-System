require('dotenv').config();
const { orchestrate } = require('./src/lib/ai/orchestrator');

async function test() {
  console.log("Starting orchestrate...");
  try {
    const result = await orchestrate({
      query: "good morning",
      userId: "cmrchzvma0005vznwozvjh30k" // Valid user ID from DB
    });
    console.log("SUCCESS:");
    console.log("Answer:", result.answer);
    console.log("Fallback:", result.fallback);
  } catch (e) {
    console.error("FAILED:", e);
  }
}

test();
