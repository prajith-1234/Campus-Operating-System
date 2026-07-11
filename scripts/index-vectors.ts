import { indexDocuments } from "../src/lib/ai/rag";
import * as dotenv from "dotenv";

dotenv.config();

async function main() {
  console.log("Starting vector indexing...");
  try {
    await indexDocuments();
    console.log("Vector indexing completed successfully.");
    process.exit(0);
  } catch (error) {
    console.error("Error during indexing:", error);
    process.exit(1);
  }
}

main();
