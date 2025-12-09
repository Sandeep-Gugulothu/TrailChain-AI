/**
 * Demo: Enhanced AI Agents with Advanced Analytics
 */

import { getStudyData } from '../data/data-processor';
import { AdvancedAnalytics } from '../data/advanced-analytics';
import { TaskPrioritization } from '../data/task-prioritization';

async function main() {
  console.log('🚀 TrialChain AI - Enhanced Agents Demo\n');
  console.log('=' .repeat(80));
  
  // Load Study 1 data
  console.log('\n📥 Loading Study 1 data...\n');
  const data = await getStudyData('Study 1');
  
  console.log(`✅ Loaded: ${data.queries.total} queries, ${data.signatures.total} signatures, ${data.sdv.total} SDV records\n`);
  
  // ========================================
  // PART 1: Advanced Analytics (Insight Analyst)
  // ========================================
  console.log('\n' + '='.repeat(80));
  console.log('📈 PART 1: ADVANCED PREDICTIVE ANALYTICS');
  console.log('='.repeat(80) + '\n');
  
  const insights = AdvancedAnalytics.generateInsights(data);
  
  console.log(`🔮 Generated ${insights.length} predictive insights:\n`);
  
  insights.forEach((insight, idx) => {
    console.log(`${idx + 1}. [${insight.severity.toUpperCase()}] ${insight.title}`);
    console.log(`   Type: ${insight.type}`);
    console.log(`   Confidence: ${Math.round(insight.confidence * 100)}%`);
    console.log(`   Description: ${insight.description}`);
    console.log(`   Impact: ${insight.impact}`);
    console.log(`   Recommendation: ${insight.recommendation}`);
    console.log('');
  });
  
  // Site Risk Scores
  console.log('\n📊 Site Risk Scores (ML-weighted algorithm):\n');
  const siteRisks = AdvancedAnalytics.calculateSiteRiskScores(data);
  const topRiskSites = Array.from(siteRisks.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);
  
  topRiskSites.forEach(([site, score], idx) => {
    const riskLevel = score > 70 ? 'CRITICAL' : score > 50 ? 'HIGH' : score > 30 ? 'MEDIUM' : 'LOW';
    console.log(`   ${idx + 1}. ${site}: ${score}/100 [${riskLevel}]`);
  });
  
  // ========================================
  // PART 2: Intelligent Task Prioritization (Clinical Coordinator)
  // ========================================
  console.log('\n' + '='.repeat(80));
  console.log('🎯 PART 2: INTELLIGENT TASK PRIORITIZATION');
  console.log('='.repeat(80) + '\n');
  
  const tasks = TaskPrioritization.generateTaskList(data);
  const workload = TaskPrioritization.calculateWorkload(tasks);
  
  console.log(`📋 Generated ${tasks.length} prioritized tasks\n`);
  console.log(`⏱️  Total Workload: ${workload.totalHours} hours (${Math.round(workload.totalHours / 40)} weeks)`);
  console.log(`🚨 Urgent: ${workload.urgentHours} hours`);
  console.log(`⚠️  High: ${workload.highHours} hours\n`);
  
  console.log('📊 Task Breakdown by Type:\n');
  Object.entries(workload.taskBreakdown).forEach(([type, hours]) => {
    console.log(`   ${type}: ${hours} hours`);
  });
  
  console.log('\n🔝 Top 5 Priority Tasks:\n');
  tasks.slice(0, 5).forEach((task, idx) => {
    console.log(`${idx + 1}. [${task.priority.toUpperCase()}] ${task.title}`);
    console.log(`   Priority Score: ${task.priorityScore}/10`);
    console.log(`   Site: ${task.site || 'All sites'}`);
    console.log(`   Estimated: ${task.estimatedHours} hours | Deadline: ${task.deadline}`);
    console.log(`   Impact: ${task.impact}`);
    console.log(`   Reasoning: ${task.reasoning}`);
    console.log('');
  });
  
  // Weekly Schedule
  console.log('\n📅 4-Week Schedule:\n');
  const schedule = TaskPrioritization.generateWeeklySchedule(tasks);
  schedule.slice(0, 4).forEach(week => {
    console.log(`Week ${week.week}: ${week.totalHours} hours`);
    week.tasks.forEach(task => {
      console.log(`   - ${task.title} (${task.hours}h)`);
    });
    console.log('');
  });
  
  // ========================================
  // PART 3: Cross-Agent Insights
  // ========================================
  console.log('\n' + '='.repeat(80));
  console.log('🤝 PART 3: CROSS-AGENT INSIGHTS');
  console.log('='.repeat(80) + '\n');
  
  console.log('🔗 Correlation Analysis:\n');
  
  // Find sites with multiple issues
  const criticalSites = topRiskSites.filter(([_, score]) => score > 70);
  if (criticalSites.length > 0) {
    console.log(`⚠️  ${criticalSites.length} sites in CRITICAL state:\n`);
    criticalSites.forEach(([site, score]) => {
      const siteQueries = data.queries.topSites.find(s => s.site === site);
      const siteSDV = data.sdv.topSites.find(s => s.site === site);
      const siteSigs = data.signatures.topSites.find(s => s.site === site);
      
      console.log(`   ${site} (Risk: ${score}/100)`);
      if (siteQueries) console.log(`      - ${siteQueries.count} open queries`);
      if (siteSDV) console.log(`      - ${siteSDV.count} pages need SDV`);
      if (siteSigs) console.log(`      - ${siteSigs.count} signature issues`);
      console.log('');
    });
  }
  
  // Timeline Impact
  const timelineInsight = insights.find(i => i.type === 'forecast' && i.title.includes('Timeline'));
  if (timelineInsight) {
    console.log('📆 Timeline Impact:\n');
    console.log(`   ${timelineInsight.description}`);
    console.log(`   Impact: ${timelineInsight.impact}`);
    console.log(`   Recommendation: ${timelineInsight.recommendation}\n`);
  }
  
  // ========================================
  // SUMMARY
  // ========================================
  console.log('\n' + '='.repeat(80));
  console.log('📊 SUMMARY');
  console.log('='.repeat(80) + '\n');
  
  console.log(`Study Risk Level: ${data.riskLevel} (Score: ${data.riskScore}/100)\n`);
  
  console.log('Key Findings:');
  console.log(`  • ${insights.filter(i => i.severity === 'critical').length} CRITICAL insights`);
  console.log(`  • ${insights.filter(i => i.severity === 'high').length} HIGH priority insights`);
  console.log(`  • ${tasks.filter(t => t.priority === 'urgent').length} URGENT tasks`);
  console.log(`  • ${criticalSites.length} sites in critical state`);
  console.log(`  • ${workload.totalHours} hours of CRA work needed\n`);
  
  console.log('Immediate Actions:');
  tasks.slice(0, 3).forEach((task, idx) => {
    console.log(`  ${idx + 1}. ${task.title} (${task.estimatedHours}h, ${task.deadline})`);
  });
  
  console.log('\n✅ Enhanced Agents Demo Complete!\n');
}

main().catch(console.error);
