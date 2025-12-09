/**
 * API Server for TrialChain AI Dashboard
 */

import express from 'express';
import cors from 'cors';
import { ingestStudyData } from '../core/cdc/ingestion';
import { AdvancedAnalytics } from '../core/cdc/analytics';
import { TaskPrioritization } from '../core/cdc/prioritization';
import { DataGuardianAgent } from '../core/agents/data-guardian';
import { InsightAnalystAgent } from '../core/agents/insight-analyst';
import { ClinicalCoordinatorAgent } from '../core/agents/clinical-coordinator';

const app = express();
app.use(cors());
app.use(express.json());

const cdcCache = new Map<string, any>();

async function getCDC(studyId: string = '1') {
  if (!cdcCache.has(studyId)) {
    console.log(`Loading CDC data for Study ${studyId}...`);
    cdcCache.set(studyId, await ingestStudyData(studyId));
  }
  return cdcCache.get(studyId);
}

app.get('/api/studies', (req, res) => {
  const studies = ['1', '2', '4', '5', '6', '7', '8', '9', '10', '11', '13', '14', '15', '16', '17', '18', '19', '20', '21', '22', '23', '24', '25'];
  res.json(studies);
});

app.get('/api/cdc', async (req, res) => {
  try {
    const studyId = req.query.studyId as string || '1';
    const cdc = await getCDC(studyId);
    res.json({
      metadata: cdc.metadata,
      sites: Array.from(cdc.indexes.by_site.keys()),
      subjects: Array.from(cdc.indexes.by_subject.keys()),
      queries: {
        '0-30': cdc.indexes.queries_by_age_bucket['0-30'].length,
        '31-60': cdc.indexes.queries_by_age_bucket['31-60'].length,
        '60+': cdc.indexes.queries_by_age_bucket['60+'].length
      },
      brokenSignatures: cdc.indexes.broken_signatures_by_site.size,
      sdvBacklog: cdc.indexes.sdv_backlog_by_site.size
    });
  } catch (error) {
    res.status(500).json({ error: String(error) });
  }
});

app.get('/api/analytics/risks', async (req, res) => {
  try {
    const studyId = req.query.studyId as string || '1';
    const cdc = await getCDC(studyId);
    const studyData = convertCDCToStudyData(cdc);
    const siteRisks = AdvancedAnalytics.calculateSiteRiskScores(studyData);
    
    const risks = Array.from(siteRisks.entries())
      .map(([site, score]) => ({ site, score }))
      .sort((a, b) => b.score - a.score);
    
    res.json(risks);
  } catch (error) {
    res.status(500).json({ error: String(error) });
  }
});

app.get('/api/analytics/insights', async (req, res) => {
  try {
    const studyId = req.query.studyId as string || '1';
    const cdc = await getCDC(studyId);
    const studyData = convertCDCToStudyData(cdc);
    const insights = AdvancedAnalytics.generateInsights(studyData);
    res.json(insights);
  } catch (error) {
    res.status(500).json({ error: String(error) });
  }
});

app.get('/api/tasks', async (req, res) => {
  try {
    const studyId = req.query.studyId as string || '1';
    const cdc = await getCDC(studyId);
    const studyData = convertCDCToStudyData(cdc);
    const tasks = TaskPrioritization.generateTaskList(studyData);
    const workload = TaskPrioritization.calculateWorkload(tasks);
    const schedule = TaskPrioritization.generateWeeklySchedule(tasks);
    
    res.json({ tasks, workload, schedule });
  } catch (error) {
    res.status(500).json({ error: String(error) });
  }
});

function convertCDCToStudyData(cdc: any) {
  const queries = cdc.records.filter((r: any) => r.query_id);
  const signatures = cdc.records.filter((r: any) => r.signature_id);
  const sdv = cdc.records.filter((r: any) => r.sdv_record_id);
  const deviations = cdc.records.filter((r: any) => r.deviation_id);
  
  return {
    studyId: cdc.metadata.study_id,
    queries: {
      total: queries.length,
      over30Days: cdc.indexes.queries_by_age_bucket['60+'].length,
      avgDaysOpen: 15,
      topSites: Array.from(cdc.indexes.by_site.entries())
        .map(([site, records]: [string, any[]]) => ({
          site,
          count: records.filter(r => r.query_id).length
        }))
        .filter(s => s.count > 0)
        .sort((a, b) => b.count - a.count)
        .slice(0, 5)
    },
    signatures: {
      total: signatures.length,
      broken: Array.from(cdc.indexes.broken_signatures_by_site.values()).flat().length,
      topSites: Array.from(cdc.indexes.broken_signatures_by_site.entries())
        .map(([site, records]: [string, any[]]) => ({ site, count: records.length }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5)
    },
    sdv: {
      total: sdv.length,
      requireVerification: Array.from(cdc.indexes.sdv_backlog_by_site.values()).flat().length,
      topSites: Array.from(cdc.indexes.sdv_backlog_by_site.entries())
        .map(([site, records]: [string, any[]]) => ({ site, count: records.length }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5)
    },
    protocolDeviations: {
      total: deviations.length,
      confirmed: deviations.filter(d => d.deviation_status === 'confirmed').length,
      bySite: Array.from(cdc.indexes.deviations_by_site.entries())
        .map(([site, records]: [string, any[]]) => ({ site, count: records.length }))
    },
    nonConformant: {
      total: 0,
      bySite: []
    }
  };
}

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`\n🚀 TrialChain AI API Server running on http://localhost:${PORT}`);
  console.log(`\n📊 Available endpoints:`);
  console.log(`   GET /api/cdc - CDC summary`);
  console.log(`   GET /api/analytics/risks - Site risk scores`);
  console.log(`   GET /api/analytics/insights - Predictive insights`);
  console.log(`   GET /api/tasks - Prioritized tasks\n`);
});
