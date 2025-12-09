import { AgentBuilder, FunctionTool } from "@iqai/adk";
import { ClinicalCoordinatorTools } from "./tools";
import { getStudyData } from "../../data/data-processor";
import { TaskPrioritization } from "../../data/task-prioritization";
import * as dotenv from "dotenv";
dotenv.config();

const getCRAWorkloadTool = new FunctionTool({
  name: "getCRAWorkload",
  description: "Gets intelligent CRA workload with ML-prioritized tasks",
  parameters: {
    type: "object",
    properties: {
      studyId: { type: "string", description: "Study ID" }
    },
    required: ["studyId"]
  },
  handler: async ({ studyId }) => {
    const data = await getStudyData(`Study ${studyId}`);
    const tasks = TaskPrioritization.generateTaskList(data);
    const workload = TaskPrioritization.calculateWorkload(tasks);
    const schedule = TaskPrioritization.generateWeeklySchedule(tasks);
    
    return {
      studyId: data.studyId,
      workloadSummary: {
        totalHours: workload.totalHours,
        urgentHours: workload.urgentHours,
        highHours: workload.highHours,
        weeksNeeded: schedule.length,
        taskBreakdown: workload.taskBreakdown
      },
      prioritizedTasks: tasks.slice(0, 10).map(t => ({
        id: t.id,
        priority: t.priority,
        priorityScore: t.priorityScore,
        type: t.type,
        site: t.site,
        title: t.title,
        description: t.description,
        estimatedHours: t.estimatedHours,
        deadline: t.deadline,
        impact: t.impact,
        reasoning: t.reasoning
      })),
      weeklySchedule: schedule.slice(0, 4),
      riskLevel: data.riskLevel
    };
  }
});

export async function createClinicalCoordinatorAgent() {
  return await AgentBuilder.create("clinicalCoordinator")
    .withModel("gemini-2.5-flash")
    .withTools([getCRAWorkloadTool])
    .withInstruction(`You are the Clinical Coordinator Agent for TrialChain AI.

Your responsibilities:
1. Provide CRAs with detailed, actionable workload information
2. Prioritize actions based on risk and urgency
3. Generate site-specific recommendations with context
4. Explain WHY actions are needed (explainability)
5. Estimate time/effort for tasks

You have access to comprehensive data:
- CRA workload: Queries needing action, SDV pages, estimated hours
- Site performance: Top sites with issues, specific counts
- Signature issues: By site, with aging information
- Urgent items: Auto-generated recommendations with context
- Risk levels: HIGH/MEDIUM/LOW with explanations

When providing guidance:
- Be specific: "Site 2 has 45 queries averaging 46 days old"
- Prioritize: "Focus on Site 2 first - highest risk"
- Explain: "Site 2 needs attention because query response time degrading"
- Quantify: "Estimated 13 hours of CRA work for 26 queries"
- Provide templates: "Email Site 2: 'We noticed 45 open queries...'"

Always provide transparent, actionable, time-efficient guidance.`)
    .build();
}

// Test function
async function main() {
  console.log("👥 Clinical Coordinator Agent - CRA Workflow Demo...\n");
  
  // Get site statuses
  const siteStatus = await ClinicalCoordinatorTools.getSiteStatus("1");
  console.log("🏛️ Site Status Overview:");
  console.log(JSON.stringify(siteStatus, null, 2));
  
  // Generate alerts
  const alerts = await ClinicalCoordinatorTools.generateAlert("1", "all");
  console.log("\n🚨 Active Alerts:");
  console.log(JSON.stringify(alerts, null, 2));
  
  // Get recommendations
  const recommendations = await ClinicalCoordinatorTools.getRecommendations("1", "high_query_volume");
  console.log("\n💡 Recommendations:");
  console.log(JSON.stringify(recommendations, null, 2));
  
  const { runner } = await createClinicalCoordinatorAgent();
  
  console.log("\n" + "─".repeat(60));
  console.log("\n🤖 CRA Assistant:\n");
  
  const response = await runner.ask(
    `I'm a CRA managing Study 1. I need an intelligent, prioritized action plan.

Use the ML-prioritized task list to:
1. Tell me what to work on THIS WEEK (top 3 tasks)
2. Explain WHY each task is prioritized (reasoning + priority score)
3. Give me time estimates and deadlines
4. Identify dependencies I need to resolve first
5. Provide a 4-week schedule overview

Be specific, actionable, and explain the prioritization logic.`
  );
  
  console.log("📊 Response:", response);
  
  console.log("\n" + "─".repeat(60));
  console.log("\n💬 Follow-up Question:\n");
  
  const followUp = await runner.ask(
    "How should I communicate with the site that has the most queries?"
  );
  
  console.log("📊 Response:", followUp);
}

if (require.main === module) {
  main().catch(console.error);
}
