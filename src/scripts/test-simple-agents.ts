import { createDataGuardianAgent } from "../agents/data-guardian/agent-simple";
import { getStudyData } from "../data/data-processor";
import * as dotenv from "dotenv";
dotenv.config();

async function main() {
  console.log("🚀 Testing Simplified Agents\n");
  
  // Load data
  const data = await getStudyData("Study 1");
  console.log(`📊 Study 1: ${data.queries.cumulative} queries, Risk: ${data.riskLevel}\n`);
  
  // Test Data Guardian
  const guardian = await createDataGuardianAgent();
  const response = await guardian.runner.ask(
    `Analyze Study 1 data quality:\n- ${data.queries.cumulative} total queries\n- ${data.queries.over30Days} queries >30 days old\n- ${data.signatures.total} pending signatures\n- Risk Score: ${data.riskScore}/100\n\nProvide assessment.`
  );
  
  console.log("🛡️ Data Guardian Response:");
  console.log(response);
}

main().catch(console.error);
