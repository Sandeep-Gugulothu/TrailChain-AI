import { getStudyData } from '../data/data-processor';
import { validateData, getDataQualityBadge } from '../data/data-validator';

async function main() {
  console.log('🚀 TrialChain AI - Data Extraction Demo\n');
  console.log('='.repeat(70));
  
  console.log('\n📊 Loading Study 1 comprehensive data...\n');
  const studyData = await getStudyData('Study 1');
  
  // Validate data quality
  const qualityReport = validateData(studyData, studyData.studyId);
  const qualityBadge = getDataQualityBadge(qualityReport.completeness, qualityReport.reliability);
  
  console.log('✅ SUCCESS! Here\'s what we extract:\n');
  console.log('🔍 DATA QUALITY: ' + qualityBadge);
  console.log(`   Completeness: ${qualityReport.completeness}% | Reliability: ${qualityReport.reliability}%\n`);
  
  if (qualityReport.issues.length > 0) {
    console.log('⚠️  Data Issues Found:');
    qualityReport.issues.forEach((issue, i) => {
      console.log(`   ${i + 1}. [${issue.severity}] ${issue.description}`);
    });
    console.log('');
  }
  console.log('='.repeat(70));
  
  console.log(`\n📋 STUDY: ${studyData.studyId}`);
  console.log(`⏰ Timestamp: ${studyData.timestamp}`);
  console.log(`🎯 Risk Score: ${studyData.riskScore}% (${studyData.riskLevel} RISK)`);
  
  console.log('\n' + '='.repeat(70));
  console.log('\n🔍 QUERIES (From Query Report tabs)');
  console.log('─'.repeat(70));
  console.log(`Total Queries: ${studyData.queries.total}`);
  console.log(`  ├─ Site Action Required: ${studyData.queries.siteAction}`);
  console.log(`  ├─ CRA Action Required: ${studyData.queries.craAction}`);
  console.log(`  ├─ Average Days Open: ${studyData.queries.avgDaysOpen} days`);
  console.log(`  └─ Over 30 Days: ${studyData.queries.over30Days}`);
  
  console.log('\n📍 Top Sites with Most Queries:');
  studyData.queries.topSites.slice(0, 5).forEach((site, i) => {
    console.log(`  ${i + 1}. ${site.site}: ${site.count} queries`);
  });
  
  console.log('\n' + '='.repeat(70));
  console.log('\n✍️ SIGNATURES (From PI Signature Report)');
  console.log('─'.repeat(70));
  console.log(`Total Signature Issues: ${studyData.signatures.total}`);
  console.log(`  ├─ Broken Signatures: ${studyData.signatures.broken}`);
  console.log(`  ├─ Never Signed: ${studyData.signatures.neverSigned}`);
  console.log(`  └─ Overdue >45 Days: ${studyData.signatures.over45Days}`);
  
  console.log('\n📍 Top Sites with Signature Issues:');
  studyData.signatures.topSites.slice(0, 5).forEach((site, i) => {
    console.log(`  ${i + 1}. ${site.site}: ${site.count} issues`);
  });
  
  console.log('\n' + '='.repeat(70));
  console.log('\n📋 SDV - Source Data Verification (From SDV tab)');
  console.log('─'.repeat(70));
  console.log(`Total Pages: ${studyData.sdv.total}`);
  console.log(`  ├─ Require Verification: ${studyData.sdv.requireVerification}`);
  console.log(`  ├─ Verified: ${studyData.sdv.verified}`);
  console.log(`  └─ Estimated CRA Hours: ${Math.round(studyData.sdv.requireVerification * 0.05)} hours`);
  
  console.log('\n📍 Top Sites with SDV Pending:');
  studyData.sdv.topSites.slice(0, 5).forEach((site, i) => {
    console.log(`  ${i + 1}. ${site.site}: ${site.count} pages`);
  });
  
  console.log('\n' + '='.repeat(70));
  console.log('\n⚠️ COMPLIANCE (From Protocol Deviation & Non-Conformant tabs)');
  console.log('─'.repeat(70));
  console.log(`Protocol Deviations: ${studyData.protocolDeviations.total}`);
  console.log(`  ├─ Confirmed: ${studyData.protocolDeviations.confirmed}`);
  console.log(`  └─ Proposed: ${studyData.protocolDeviations.proposed}`);
  
  if (studyData.protocolDeviations.bySite.length > 0) {
    console.log('\n📍 Sites with Protocol Deviations:');
    studyData.protocolDeviations.bySite.forEach((site, i) => {
      console.log(`  ${i + 1}. ${site.site}: ${site.count} deviations`);
    });
  }
  
  console.log(`\nNon-Conformant Entries: ${studyData.nonConformant.total}`);
  if (studyData.nonConformant.bySite.length > 0) {
    console.log('📍 Sites with Non-Conformant Data:');
    studyData.nonConformant.bySite.forEach((site, i) => {
      console.log(`  ${i + 1}. ${site.site}: ${site.count} entries`);
    });
  }
  
  console.log('\n' + '='.repeat(70));
  console.log('\n💡 AI-GENERATED RECOMMENDATIONS');
  console.log('─'.repeat(70));
  studyData.recommendations.forEach((rec, i) => {
    console.log(`${i + 1}. ${rec}`);
  });
  
  console.log('\n' + '='.repeat(70));
  console.log('\n📊 WHAT THIS MEANS FOR AGENTS:\n');
  
  console.log('🛡️ DATA GUARDIAN can now:');
  console.log('  ✓ Validate data quality with specific metrics');
  console.log('  ✓ Identify high-risk sites by name and count');
  console.log('  ✓ Track signature compliance with aging data');
  console.log('  ✓ Explain WHY risk score is ' + studyData.riskScore + '%');
  
  console.log('\n📈 INSIGHT ANALYST can now:');
  console.log('  ✓ Analyze query aging trends (' + studyData.queries.avgDaysOpen + ' days avg)');
  console.log('  ✓ Predict future bottlenecks (' + studyData.queries.over30Days + ' queries >30 days)');
  console.log('  ✓ Compare site performance (top site has ' + studyData.queries.topSites[0]?.count + ' queries)');
  console.log('  ✓ Identify compliance patterns');
  
  console.log('\n👥 CLINICAL COORDINATOR can now:');
  console.log('  ✓ Estimate CRA workload (' + studyData.queries.craAction + ' queries + ' + studyData.sdv.requireVerification + ' SDV pages)');
  console.log('  ✓ Prioritize sites (focus on ' + studyData.queries.topSites[0]?.site + ' first)');
  console.log('  ✓ Generate site-specific action plans');
  console.log('  ✓ Provide time estimates for tasks');
  
  console.log('\n' + '='.repeat(70));
  console.log('\n✅ COMPLETE! All data extracted and ready for AI agents.\n');
}

main().catch(console.error);
