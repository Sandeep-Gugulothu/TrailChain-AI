// Using simplified agents (working without complex tool setup)
import { createDataGuardianAgent } from './data-guardian/agent-simple';
import { createInsightAnalystAgent } from './insight-analyst/agent-simple';
import { createClinicalCoordinatorAgent } from './clinical-coordinator/agent-simple';
import { getStudyData } from '../data/data-processor';
import * as dotenv from 'dotenv';

dotenv.config();

async function main() {
  console.log('🚀 TrialChain AI - Multi-Agent System Starting...\n');
  console.log('═'.repeat(70));
  
  const studyId = '1';
  
  // Load study data
  console.log(`\n📊 Loading Study ${studyId} data...`);
  const studyData = await getStudyData(`Study ${studyId}`);
  
  console.log(`\n✅ Study ${studyId} loaded:`);
  console.log(`   Risk Score: ${studyData.riskScore}/100 (${studyData.riskLevel})`);
  console.log(`   Queries: ${studyData.queries.total} (${studyData.queries.over30Days} >30 days)`);
  console.log(`   Signatures: ${studyData.signatures.total} (${studyData.signatures.broken} broken)`);
  console.log(`   SDV: ${studyData.sdv.requireVerification} pages pending`);
  
  console.log('\n' + '═'.repeat(70));
  
  // Agent 1: Data Guardian
  console.log('\n🛡️  AGENT 1: DATA GUARDIAN');
  console.log('─'.repeat(70));
  const guardian = await createDataGuardianAgent();
  console.log('✅ Data Guardian initialized\n');
  
  const guardianResponse = await guardian.runner.ask(
    `Validate Study ${studyId} data quality. Analyze:\n` +
    `- ${studyData.queries.total} queries (${studyData.queries.over30Days} aging >30 days)\n` +
    `- ${studyData.signatures.broken} broken signatures\n` +
    `- ${studyData.sdv.requireVerification} pages need SDV\n` +
    `- ${studyData.protocolDeviations.total} protocol deviations\n\n` +
    `Provide risk assessment and data quality score.`
  );
  
  console.log('📋 Data Guardian Report:');
  console.log(guardianResponse);
  
  console.log('\n' + '═'.repeat(70));
  
  // Agent 2: Insight Analyst
  console.log('\n📈 AGENT 2: INSIGHT ANALYST');
  console.log('─'.repeat(70));
  const analyst = await createInsightAnalystAgent();
  console.log('✅ Insight Analyst initialized\n');
  
  const analystResponse = await analyst.runner.ask(
    `Analyze Study ${studyId} for patterns and predictions:\n` +
    `- Top risk site: ${studyData.queries.topSites[0]?.site} (${studyData.queries.topSites[0]?.count} queries)\n` +
    `- Average query age: ${studyData.queries.avgDaysOpen} days\n` +
    `- Signature compliance: ${Math.round((1 - studyData.signatures.broken / studyData.signatures.total) * 100)}%\n\n` +
    `Predict timeline impact and identify bottlenecks.`
  );
  
  console.log('📋 Insight Analyst Report:');
  console.log(analystResponse);
  
  console.log('\n' + '═'.repeat(70));
  
  // Agent 3: Clinical Coordinator
  console.log('\n👥 AGENT 3: CLINICAL COORDINATOR');
  console.log('─'.repeat(70));
  const coordinator = await createClinicalCoordinatorAgent();
  console.log('✅ Clinical Coordinator initialized\n');
  
  const coordinatorResponse = await coordinator.runner.ask(
    `I'm a CRA managing Study ${studyId}. Provide prioritized action plan:\n` +
    `- What should I work on this week?\n` +
    `- Which sites need immediate attention?\n` +
    `- Estimated time for top 3 tasks?\n\n` +
    `Use data: ${studyData.queries.topSites.slice(0, 3).map(s => `${s.site} (${s.count} queries)`).join(', ')}`
  );
  
  console.log('📋 Clinical Coordinator Guidance:');
  console.log(coordinatorResponse);
  
  console.log('\n' + '═'.repeat(70));
  console.log('\n✅ Multi-Agent Analysis Complete!');
  console.log('\n📊 Summary:');
  console.log(`   • Data Guardian: Validated ${studyData.queries.total} queries, ${studyData.signatures.total} signatures`);
  console.log(`   • Insight Analyst: Identified ${studyData.queries.topSites.length} high-risk sites`);
  console.log(`   • Clinical Coordinator: Generated prioritized action plan`);
  console.log('\n🎯 TrialChain AI - Powered by ADK-TS\n');
}

if (require.main === module) {
  main().catch(console.error);
}

export { createDataGuardianAgent, createInsightAnalystAgent, createClinicalCoordinatorAgent };
