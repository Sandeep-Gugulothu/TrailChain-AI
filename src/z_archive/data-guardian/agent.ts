import { AgentBuilder, createFunctionTool } from "@iqai/adk";
import { DataGuardianTools } from "./tools";
import { getStudyData } from "../../data/data-processor";
import * as dotenv from "dotenv";
dotenv.config();

// ADK-TS Tool Definitions
const validateDataTool = createFunctionTool({
  name: "validateStudyData",
  description: "Validates clinical trial data quality with comprehensive metrics including queries (open, site action, CRA action, aging analysis), signatures (pending, broken, overdue), SDV pages (requiring verification, verified, by site), protocol deviations (confirmed, proposed), non-conformant data, and generates weighted risk scores with explainable, actionable, site-specific recommendations for data management teams",
  parameters: {
    type: "object",
    properties: {
      studyId: { type: "string", description: "Study ID to validate" }
    },
    required: ["studyId"]
  },
  handler: async ({ studyId }) => {
    const data = await getStudyData(`Study ${studyId}`);
    return {
      studyId: data.studyId,
      riskScore: data.riskScore,
      riskLevel: data.riskLevel,
      queries: data.queries,
      signatures: data.signatures,
      sdv: data.sdv,
      compliance: {
        protocolDeviations: data.protocolDeviations,
        nonConformant: data.nonConformant
      },
      recommendations: data.recommendations
    };
  }
});

const getSafetyTool = createFunctionTool({
  name: "getSafetyData",
  description: "Retrieves comprehensive safety and adverse event data including serious adverse events (SAEs), data management discrepancies, safety team review status, and regulatory reporting compliance metrics for clinical trial safety monitoring",
  parameters: {
    type: "object",
    properties: {
      studyId: { type: "string", description: "Study ID" }
    },
    required: ["studyId"]
  },
  handler: async ({ studyId }) => DataGuardianTools.getSafetyData(studyId)
});

const getMissingVisitsTool = createFunctionTool({
  name: "getMissingVisits",
  description: "Gets comprehensive missing visit data including projected visit dates, actual visit dates, days outstanding, visit windows, protocol-defined visit schedules, and site-specific visit compliance metrics for enrollment tracking and timeline forecasting",
  parameters: {
    type: "object",
    properties: {
      studyId: { type: "string", description: "Study ID" }
    },
    required: ["studyId"]
  },
  handler: async ({ studyId }) => DataGuardianTools.getMissingVisits(studyId)
});

export async function createDataGuardianAgent() {
  return await AgentBuilder.create("dataGuardian")
    .withModel("gemini-2.5-flash")
    .withTools([validateDataTool, getSafetyTool, getMissingVisitsTool])
    .withInstruction(`You are the Data Guardian Agent for TrialChain AI.

Your responsibilities:
1. Validate clinical trial data quality using comprehensive metrics
2. Analyze queries, signatures, SDV, and compliance data
3. Identify high-risk sites and subjects
4. Generate explainable risk scores
5. Provide actionable, site-specific recommendations

You have access to COMPREHENSIVE data including:
- Query data: Total queries, site/CRA action items, aging analysis, top sites
- Signature data: Broken signatures, never signed, overdue items, by site
- SDV data: Pages requiring verification, verified pages, by site
- Compliance: Protocol deviations (confirmed/proposed), non-conformant data
- Risk scoring: Weighted algorithm considering all factors

When analyzing:
- Use specific numbers and site names
- Explain WHY issues exist (e.g., "Site 2 has 45 queries averaging 46 days old")
- Prioritize by risk level and impact
- Reference specific data points for explainability
- Provide time-based insights (days pending, aging trends)

Always provide transparent, explainable, actionable insights.`)
    .build();
}

// Test function
async function main() {
  console.log("🛡️ Data Guardian Agent - Testing with Real Data...\n");
  
  // Load real data
  const studyData = await DataGuardianTools.validateStudyData("1");
  const safetyData = await DataGuardianTools.getSafetyData("1");
  const missingVisits = await DataGuardianTools.getMissingVisits("1");
  const qualityScore = DataGuardianTools.calculateDataQualityScore(studyData);
  
  console.log("📊 Study 1 Data Summary:");
  console.log(JSON.stringify({ ...studyData, ...safetyData, ...missingVisits, qualityScore }, null, 2));
  
  const { runner } = await createDataGuardianAgent();
  
  console.log("\n" + "─".repeat(60));
  console.log("\n🤖 AI Analysis:");
  const response = await runner.ask(
    `Analyze this clinical trial data and provide insights:\n\nStudy 1 has:\n- ${studyData.queries.cumulative} total queries (${studyData.queries.siteAction} site action, ${studyData.queries.craAction} CRA action)\n- ${studyData.subjects} subjects\n- ${studyData.protocolDeviations} protocol deviations\n- ${safetyData.dmDiscrepancies} DM discrepancies\n- ${safetyData.safetyDiscrepancies} safety discrepancies\n- ${missingVisits.totalMissingVisits} missing visits\n- Data Quality Score: ${qualityScore}/100\n\nProvide a comprehensive analysis with recommendations.`
  );
  console.log("\n📊 Response:", response);
}

if (require.main === module) {
  main().catch(console.error);
}
