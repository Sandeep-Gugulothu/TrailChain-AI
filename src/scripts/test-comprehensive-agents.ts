import { getStudyData } from '../data/data-processor';
import { createDataGuardianAgent } from '../agents/data-guardian/agent';
import { createInsightAnalystAgent } from '../agents/insight-analyst/agent';
import { createClinicalCoordinatorAgent } from '../agents/clinical-coordinator/agent';

async function main() {
  console.log('🚀 TrialChain AI - Comprehensive Data Demo\n');
  console.log('='.repeat(70));
  
  // Load comprehensive data
  console.log('\n📊 Loading Study 1 comprehensive data...\n');
  const studyData = await getStudyData('Study 1');
  
  // Display comprehensive metrics
  console.log('📈 COMPREHENSIVE STUDY METRICS\n');
  console.log(`Study: ${studyData.studyId}`);
  console.log(`Risk Score: ${studyData.riskScore}% (${studyData.riskLevel})`);
  console.log(`\n🔍 Queries:`);
  console.log(`  Total: ${studyData.queries.total}`);
  console.log(`  Site Action: ${studyData.queries.siteAction}`);
  console.log(`  CRA Action: ${studyData.queries.craAction}`);
  console.log(`  Avg Days Open: ${studyData.queries.avgDaysOpen}`);
  console.log(`  Over 30 Days: ${studyData.queries.over30Days}`);
  console.log(`  Top Site: ${studyData.queries.topSites[0]?.site} (${studyData.queries.topSites[0]?.count} queries)`);
  
  console.log(`\n✍️ Signatures:`);
  console.log(`  Total Issues: ${studyData.signatures.total}`);
  console.log(`  Broken: ${studyData.signatures.broken}`);
  console.log(`  Never Signed: ${studyData.signatures.neverSigned}`);
  console.log(`  Over 45 Days: ${studyData.signatures.over45Days}`);
  console.log(`  Top Site: ${studyData.signatures.topSites[0]?.site} (${studyData.signatures.topSites[0]?.count} issues)`);
  
  console.log(`\n📋 SDV:`);
  console.log(`  Total Pages: ${studyData.sdv.total}`);
  console.log(`  Require Verification: ${studyData.sdv.requireVerification}`);
  console.log(`  Verified: ${studyData.sdv.verified}`);
  console.log(`  Top Site: ${studyData.sdv.topSites[0]?.site} (${studyData.sdv.topSites[0]?.count} pages)`);
  
  console.log(`\n⚠️ Compliance:`);
  console.log(`  Protocol Deviations: ${studyData.protocolDeviations.total} (${studyData.protocolDeviations.confirmed} confirmed)`);
  console.log(`  Non-Conformant: ${studyData.nonConformant.total}`);
  
  console.log(`\n💡 AI Recommendations:`);
  studyData.recommendations.forEach((rec, i) => {
    console.log(`  ${i + 1}. ${rec}`);
  });
  
  // Test Data Guardian
  console.log('\n\n' + '='.repeat(70));
  console.log('\n🛡️ DATA GUARDIAN AGENT\n');
  const guardian = await createDataGuardianAgent();
  const guardianResponse = await guardian.runner.ask(
    `Analyze Study 1 data quality. We have ${studyData.queries.total} queries (${studyData.queries.over30Days} over 30 days), ${studyData.signatures.broken} broken signatures, and ${studyData.sdv.requireVerification} pages needing SDV. Top risk site is ${studyData.queries.topSites[0]?.site} with ${studyData.queries.topSites[0]?.count} queries. What are the data quality issues and what should we do?`
  );
  console.log('Response:', guardianResponse);
  
  // Test Insight Analyst
  console.log('\n\n' + '='.repeat(70));
  console.log('\n📈 INSIGHT ANALYST AGENT\n');
  const analyst = await createInsightAnalystAgent();
  const analystResponse = await analyst.runner.ask(
    `Analyze Study 1 trends. Query aging shows ${studyData.queries.avgDaysOpen} days average, with ${studyData.queries.over30Days} queries over 30 days. ${studyData.queries.topSites[0]?.site} has ${studyData.queries.topSites[0]?.count} queries. Risk score is ${studyData.riskScore}%. What patterns do you see and what will happen if we don't act?`
  );
  console.log('Response:', analystResponse);
  
  // Test Clinical Coordinator
  console.log('\n\n' + '='.repeat(70));
  console.log('\n👥 CLINICAL COORDINATOR AGENT\n');
  const coordinator = await createClinicalCoordinatorAgent();
  const coordinatorResponse = await coordinator.runner.ask(
    `I'm a CRA for Study 1. I have ${studyData.queries.craAction} queries to review and ${studyData.sdv.requireVerification} SDV pages. Top site ${studyData.queries.topSites[0]?.site} has ${studyData.queries.topSites[0]?.count} queries. What should I prioritize today and how much time will it take?`
  );
  console.log('Response:', coordinatorResponse);
  
  console.log('\n\n' + '='.repeat(70));
  console.log('\n✅ Demo Complete!\n');
  console.log('Key Improvements:');
  console.log('  ✓ Using ALL data from Excel tabs (queries, signatures, SDV, compliance)');
  console.log('  ✓ Site-specific insights with exact counts');
  console.log('  ✓ Time-based analysis (days pending, aging)');
  console.log('  ✓ Explainable recommendations with context');
  console.log('  ✓ CRA workload estimation');
  console.log('  ✓ Risk scoring with transparent factors');
}

main().catch(console.error);
