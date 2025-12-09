import { AgentBuilder } from "@iqai/adk";
import * as dotenv from "dotenv";
dotenv.config();

async function main() {
  console.log("Testing basic ADK setup...\n");
  
  const agent = await AgentBuilder.create("capitalAgent")
    .withModel("gemini-2.5-flash")
    .withInstruction("You are a helpful assistant that knows world capitals.")
    .build();
  
  const { runner } = agent;
  
  console.log("Asking: What is the capital of France?\n");
  const response = await runner.ask("What is the capital of France?");
  
  console.log("Response:", response);
}

main().catch(console.error);
