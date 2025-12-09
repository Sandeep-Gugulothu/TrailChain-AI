import { createDataGuardianAgent } from "../agents/data-guardian/agent";
import { createInsightAnalystAgent } from "../agents/insight-analyst/agent";
import { createClinicalCoordinatorAgent } from "../agents/clinical-coordinator/agent";
import { getStudyData } from "../data/data-processor";
import * as dotenv from "dotenv";
dotenv.config();

async function main() {
  console.log("🚀 TrialChain AI - Multi-Agent Demo\n");
  console.log("=" .repeat(80));
  
  // Load Study 1 data
  const studyData = await getStudyData("Study 1");
  
  console.log("\n📊 STUDY 1 OVERVIEW");
  console.log("=" .repeat(80));
  console.log(`Risk Level: ${studyData.riskLevel} (Score: ${studyData.riskScore}/100)`);
  console.log(`Subjects: ${studyData.subjects}`);
  console.log(`Total Queries: ${studyData.queries.cumulative}`);
  console.log(`  - Site Action: ${studyData.queries.siteAction}`);
  console.log(`  - CRA Action: ${studyData.queries.craAction}`);
  console.log(`Pending Signatures: ${studyData.signatures.total}`);
  console.log(`SDV Pages: ${studyData.sdv.requireVerification}`);
  console.log(`Protocol Deviations: ${studyData.protocolDeviations.total}`);
  
  // Agent 1: Data Guardian
  console.log("\n\n🛡️ AGENT 1: DATA GUARDIAN");
  console.log("=" .repeat(80));
  const { runner: guardian } = await createDataGuardianAgent();
  const guardianResponse = await guardian.ask(
    `Validate Study 1 data quality. We have ${studyData.queries.cumulative} queries, ${studyData.signatures.total} pending signatures, and ${studyData.sdv.requireVerification} SDV pages. Risk score is ${studyData.riskScore}/100. Provide a data quality assessment.`
  );
  console.log(guardianResponse);
  
  // Agent 2: Insight Analyst
  console.log("\n\n📈 AGENT 2: INSIGHT ANALYST");
  console.log("=" .repeat(80));
  const { runner: analyst } = await createInsightAnalystAgent();
  const analystResponse = await analyst.ask(
    `Analyze Study 1 trends. Top site has ${studyData.queries.topSites[0]?.count} queries. Average query age is ${studyData.queries.avgDaysOpen} days. ${studyData.queries.over30Days} queries are >30 days old. What patterns do you see and what risks should we watch?`
  );
  console.log(analystResponse);
  
  // Agent 3: Clinical Coordinator
  console.log("\n\n👥 AGENT 3: CLINICAL COORDINATOR");
  console.log("=" .repeat(80));
  const { runner: coordinator } = await createClinicalCoordinatorAgent();
  const coordinatorResponse = await coordinator.ask(
    `I'm a CRA for Study 1. I have ${studyData.queries.craAction} queries to review and ${studyData.sdv.requireVerification} pages to verify. Top 3 sites with issues are: ${studyData.queries.topSites.slice(0, 3).map(s => `${s.site} (${s.count} queries)`).join(', ')}. What should I prioritize today?`
  );
  console.log(coordinatorResponse);
  
  // Multi-agent collaboration
  console.log("\n\n🤝 MULTI-AGENT COLLABORATION");
  console.log("=" .repeat(80));
  console.log("\n💬 Scenario: Site 15 has 102 queries and is high risk\n");
  
  const guardianSiteAnalysis = await guardian.ask("What data quality issues exist at Site 15?");
  console.log("🛡️ Data Guardian:", guardianSiteAnalysis);
  
  const analystSitePrediction = await analyst.ask("What risks does Site 15 pose to the study timeline?");
  console.log("\n📈 Insight Analyst:", analystSitePrediction);
  
  const coordinatorSiteAction = await coordinator.ask("What specific actions should the CRA take for Site 15?");
  console.log("\n👥 Clinical Coordinator:", coordinatorSiteAction);
  
  console.log("\n\n✅ DEMO COMPLETE");
  console.log("=" .repeat(80));
}

main().catch(console.error);
