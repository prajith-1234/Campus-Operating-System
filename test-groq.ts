import { orchestrate } from './src/lib/ai/orchestrator';

async function main() {
  try {
    const result = await orchestrate({
      query: "hello",
      userId: "clq0x00000000000000000000" // A dummy userId, may cause loadStudentContext to return undefined, which is handled
    });
    console.log(JSON.stringify(result, null, 2));
  } catch (e) {
    console.error("ERROR:", e);
  }
}

main();
