/**
 * Test CDC Ingestion & Orchestrator
 */

import * as dotenv from 'dotenv';
dotenv.config();

import { ingestStudyData } from './cdc/ingestion';
import { Orchestrator } from './orchestrator';
import { DataGuardianAgent } from './agents/data-guardian';
import { InsightAnalystAgent } from './agents/insight-analyst';
import { ClinicalCoordinatorAgent } from './agents/clinical-coordinator';

async function main() {
  console.log('Testing CDC Ingestion & Multi-Agent System\n');
  
  // Step 1: Ingest all 9 files into CDC
  console.log('Step 1: Ingesting Study 1 data...');
  const cdc = await ingestStudyData('1');
  
  console.log(`Ingestion complete:`);
  console.log(`   - Total records: ${cdc.metadata.total_records}`);
  console.log(`   - Files processed: ${cdc.metadata.files_processed.join(', ')}`);
  console.log(`   - Data quality score: ${cdc.metadata.data_quality_score}`);
  console.log(`   - Warnings: ${cdc.metadata.warnings.length}`);
  if (cdc.metadata.warnings.length > 0) {
    cdc.metadata.warnings.forEach(w => console.log(`       ${w}`));
  }
  
  // Step 2: Show CDC indexes
  console.log(`\n Step 2: CDC Index Summary:`);
  console.log(`   - Sites: ${cdc.indexes.by_site.size}`);
  console.log(`   - Subjects: ${cdc.indexes.by_subject.size}`);
  console.log(`   - Queries 0-30 days: ${cdc.indexes.queries_by_age_bucket['0-30'].length}`);
  console.log(`   - Queries 31-60 days: ${cdc.indexes.queries_by_age_bucket['31-60'].length}`);
  console.log(`   - Queries 60+ days: ${cdc.indexes.queries_by_age_bucket['60+'].length}`);
  console.log(`   - Coding mismatches: ${cdc.indexes.coding_mismatches.length}`);
  console.log(`   - Sites with broken signatures: ${cdc.indexes.broken_signatures_by_site.size}`);
  console.log(`   - Sites with SDV backlog: ${cdc.indexes.sdv_backlog_by_site.size}`);
  
  // Step 3: Show high-level CDC capabilities
  console.log(`\n Step 3: CDC Capabilities:`);
  console.log(`   - Cross-file data correlation`);
  console.log(`   - Real-time site risk profiling`);
  console.log(`   - Full provenance tracking (${cdc.metadata.total_records} records traced)`);
  console.log(`   - 10 cross-indexes for instant lookups`);
  
  // Step 4: Setup orchestrator with agents
  console.log(`\n Step 4: Initializing AI Agents...`);
  const orchestrator = new Orchestrator();
  
  const dgAgent = new DataGuardianAgent();
  const iaAgent = new InsightAnalystAgent();
  const ccAgent = new ClinicalCoordinatorAgent();
  
  orchestrator.registerAgent('DataGuardian', (intent, cdc) => dgAgent.handle(intent, cdc));
  orchestrator.registerAgent('InsightAnalyst', (intent, cdc) => iaAgent.handle(intent, cdc));
  orchestrator.registerAgent('ClinicalCoordinator', (intent, cdc) => ccAgent.handle(intent, cdc));
  
  // Mock agents for workflow
  orchestrator.registerAgent('PredictorAgent', async (intent) => ({
    status: 'ok',
    result: { forecast: 'Query backlog expected to grow 15% in 30 days' },
    provenance: ['Predictive_Model_v1'],
    confidence: 0.85
  }));
  
  orchestrator.registerAgent('ClinicalCoordinator', async (intent) => ({
    status: 'ok',
    result: { 
      actions: [
        { type: 'site_visit', priority: 'urgent', sites: ['Site 15'] },
        { type: 'cra_review', priority: 'high', items: 26 }
      ]
    },
    provenance: ['Action_Plan_Generator'],
    confidence: 0.90
  }));
  
  orchestrator.registerAgent('ExplainabilityAgent', async (intent) => ({
    status: 'ok',
    result: {
      report: {
        title: 'Study 1 Health Check Report',
        generated: new Date().toISOString(),
        summary: intent.payload.iaResult.result.summary,
        insights: intent.payload.iaResult.result.insights,
        actions: intent.payload.ccResult.result.actions
      }
    },
    provenance: ['Report_Generator'],
    confidence: 0.95
  }));
  
  console.log(' 3 AI Agents ready: Data Guardian, Insight Analyst, Clinical Coordinator');
  
  // Step 5: Execute Data Guardian
  console.log(`\n${'═'.repeat(80)}`);
  console.log('  AGENT 1: DATA GUARDIAN');
  console.log('─'.repeat(80));
  console.log('\n Analyzing data quality...\n');
  const dgResult = await dgAgent.handle({ intent: 'validateStudyData', trace_id: 'test-1', payload: {}, priority: 'high' }, cdc);
  console.log('Data Guardian Report:\n');
  if (dgResult.status === 'ok' && dgResult.result) {
    console.log(dgResult.result.narrative);
  }
  
  // Step 6: Execute Insight Analyst
  console.log(`\n${'═'.repeat(80)}`);
  console.log('AGENT 2: INSIGHT ANALYST');
  console.log('─'.repeat(80));
  console.log('\n Detecting patterns and predicting risks...\n');
  const iaResult = await iaAgent.handle({ intent: 'crossSourceAnalysis', trace_id: 'test-2', payload: {}, priority: 'high' }, cdc);
  console.log(' Insight Analyst Report:\n');
  if (iaResult.status === 'ok' && iaResult.result) {
    console.log(iaResult.result.narrative);
  }
  
  // Step 7: Execute Clinical Coordinator
  console.log(`\n${'═'.repeat(80)}`);
  console.log(' AGENT 3: CLINICAL COORDINATOR');
  console.log('─'.repeat(80));
  console.log('\n Generating prioritized action plan...\n');
  const ccResult = await ccAgent.handle({ intent: 'generateActionPlan', trace_id: 'test-3', payload: {}, priority: 'high' }, cdc);
  console.log(' Clinical Coordinator Guidance:\n');
  if (ccResult.status === 'ok' && ccResult.result) {
    console.log(ccResult.result.narrative);
  }
  
  console.log(`\n${'═'.repeat(80)}`);
  console.log(`\n Multi-Agent Analysis Complete!\n`);
  console.log(` Summary:`);
  console.log(`   • Data Guardian: Validated ${cdc.metadata.total_records} records, ${dgResult.result?.issues.length || 0} issues found`);
  console.log(`   • Insight Analyst: Generated ${iaResult.result?.total_insights || 0} insights, identified ${iaResult.result?.site_risk_scores.length || 0} high-risk sites`);
  console.log(`   • Clinical Coordinator: Generated ${ccResult.result?.total_tasks || 0} prioritized tasks, ${ccResult.result?.workload.totalHours || 0} hours workload`);
  console.log(`   • Full provenance tracking enabled`);
  console.log(`\n TrialChain AI - CDC System with Advanced Analytics\n`);
}

main().catch(console.error);
