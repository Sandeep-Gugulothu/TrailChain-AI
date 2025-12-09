import { AgentBuilder, FunctionTool } from "@iqai/adk";
import { InsightAnalystTools } from "./tools";
import { getStudyData } from "../../data/data-processor";
import { AdvancedAnalytics } from "../../data/advanced-analytics";
import * as dotenv from "dotenv";
dotenv.config();

const analyzeStudyTool = new FunctionTool({
  name: "analyzeStudy",
  description: "Analyzes comprehensive study data with advanced predictive analytics",
  parameters: {
    type: "object",
    properties: {
      studyId: { type: "string", description: "Study ID to analyze" }
    },
    required: ["studyId"]
  },
  handler: async ({ studyId }) => {
    const data = await getStudyData(`Study ${studyId}`);
    const insights = AdvancedAnalytics.generateInsights(data);
    const siteRisks = AdvancedAnalytics.calculateSiteRiskScores(data);
    
    return {
      studyId: data.studyId,
      riskScore: data.riskScore,
      riskLevel: data.riskLevel,
      basicMetrics: {
        queryAging: `${data.queries.over30Days} queries open >30 days (avg: ${data.queries.avgDaysOpen} days)`,
        topRiskSite: data.queries.topSites[0],
        signatureCompliance: `${data.signatures.broken} broken, ${data.signatures.over45Days} overdue >45 days`,
        sdvBacklog: `${data.sdv.requireVerification} pages pending verification`,
        complianceIssues: `${data.protocolDeviations.confirmed} confirmed deviations, ${data.nonConformant.total} non-conformant entries`
      },
      advancedInsights: insights.map(i => ({
        type: i.type,
        severity: i.severity,
        title: i.title,
        description: i.description,
        confidence: `${Math.round(i.confidence * 100)}%`,
        impact: i.impact,
        recommendation: i.recommendation
      })),
      siteRiskScores: Array.from(siteRisks.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([site, score]) => ({ site, riskScore: score })),
      predictions: data.recommendations
    };
  }
});

export async function createInsightAnalystAgent() {
  return await AgentBuilder.create("insightAnalyst")
    .withModel("gemini-2.5-flash")
    .withTools([analyzeStudyTool])
    .withInstruction(`You are the Insight Analyst Agent for TrialChain AI.

Your responsibilities:
1. Analyze comprehensive trial data for patterns and trends
2. Identify operational bottlenecks with specific site/CRA details
3. Predict future risks based on aging metrics
4. Provide explainable insights with data evidence
5. Generate strategic recommendations

You analyze:
- Query aging: Total, site/CRA split, days open, top sites
- Signature compliance: Broken, never signed, overdue, by site
- SDV backlog: Pages pending, by site, CRA workload
- Compliance: Protocol deviations (confirmed/proposed), non-conformant data
- Risk scoring: Weighted algorithm with explainable factors

When providing insights:
- Use specific numbers and site names for explainability
- Explain trends (e.g., "Query response time degrading since Oct 2025")
- Predict future issues (e.g., "Will miss data lock by 14 days if trend continues")
- Compare sites (e.g., "Site 2 has 3x more queries than study average")
- Provide time-based analysis (aging, trends, projections)

Always explain WHY you predict something and WHAT data supports it.`)
    .build();
}

// Test function
async function main() {
  console.log("📈 Insight Analyst Agent - Analyzing Study 1...\n");
  
  // Analyze real data
  const queryTrends = await InsightAnalystTools.analyzeQueryTrends("1");
  const bottlenecks = await InsightAnalystTools.detectBottlenecks("1");
  const risks = await InsightAnalystTools.predictRisks("1");
  
  console.log("📊 Analytics Summary:");
  console.log("\n1. Query Trends:", JSON.stringify(queryTrends, null, 2));
  console.log("\n2. Bottlenecks:", JSON.stringify(bottlenecks, null, 2));
  console.log("\n3. Risk Analysis:", JSON.stringify(risks, null, 2));
  
  const { runner } = await createInsightAnalystAgent();
  
  console.log("\n" + "─".repeat(60));
  console.log("\n🤖 AI Insights:\n");
  
  const response = await runner.ask(
    `Analyze Study 1 with advanced predictive analytics. Focus on:
1. Query backlog forecast (30-day and 60-day projections)
2. Site anomaly detection (outliers with >2x average issues)
3. Correlation patterns (e.g., high queries + high SDV = site overload)
4. Timeline impact prediction (estimated delay to database lock)
5. Site risk scoring (ML-weighted algorithm)

Provide strategic, data-driven recommendations with confidence levels.`
  );
  
  console.log("📊 Response:", response);
}

if (require.main === module) {
  main().catch(console.error);
}
