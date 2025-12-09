/**
 * Insight Analyst Agent - Cross-source composite insights + Gemini AI
 */

import { CanonicalDataContext } from '../cdc/schema';
import { Intent, AgentResponse } from '../orchestrator';
import { AdvancedAnalytics } from '../cdc/analytics';
import { Agent } from '@iqai/adk';
import { GoogleGenerativeAI } from '@google/generative-ai';
import * as dotenv from 'dotenv';

dotenv.config();
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY!);

export class InsightAnalystAgent {
  private agent: Agent;
  
  constructor() {
    this.agent = new Agent({
      name: 'InsightAnalyst',
      description: 'Detects patterns, analyzes trends, and predicts risks in clinical trial data',
      model: 'gemini-2.0-flash-exp'
    });
  }
  
  async handle(intent: Intent, cdc: CanonicalDataContext): Promise<AgentResponse> {
    if (intent.intent === 'crossSourceAnalysis') {
      return this.crossSourceAnalysis(cdc, intent.trace_id);
    }
    return { status: 'error', result: null, provenance: [], error: 'Unknown intent' };
  }
  
  private async crossSourceAnalysis(cdc: CanonicalDataContext, traceId: string): Promise<AgentResponse> {
    // Use advanced analytics engine
    const cdcData = this.convertCDCToStudyData(cdc);
    const advancedInsights = AdvancedAnalytics.generateInsights(cdcData);
    const siteRisks = AdvancedAnalytics.calculateSiteRiskScores(cdcData);
    
    const insights: any[] = [];
    const provenance: string[] = [];
    
    // Add advanced insights
    advancedInsights.forEach(insight => {
      insights.push({
        site_id: 'ALL',
        type: insight.type,
        severity: insight.severity,
        finding: insight.description,
        root_cause: insight.recommendation,
        confidence: insight.confidence,
        provenance: insight.data_points
      });
      provenance.push(`AdvancedAnalytics/${insight.type}`);
    });
    
    for (const [siteId] of cdc.indexes.by_site) {
      const profile = cdc.getSiteRiskProfile(siteId);
      
      if (profile.aged_queries > 10 && profile.sdv_backlog > 50) {
        insights.push({
          site_id: siteId,
          type: 'query_sdv_correlation',
          severity: 'high',
          finding: `Site ${siteId} has ${profile.aged_queries} aged queries likely caused by SDV backlog of ${profile.sdv_backlog} pages`,
          root_cause: 'SDV backlog blocking query resolution',
          provenance: profile.provenance.filter(p => p.sheet.includes('Query') || p.sheet.includes('SDV'))
        });
        provenance.push(`EDC_Metrics/Query+SDV correlation for ${siteId}`);
      }
      
      if (profile.broken_signatures > 20) {
        insights.push({
          site_id: siteId,
          type: 'signature_risk',
          severity: 'critical',
          finding: `Site ${siteId} has ${profile.broken_signatures} broken signatures - regulatory risk`,
          root_cause: 'Signature workflow breakdown',
          provenance: profile.provenance.filter(p => p.sheet.includes('Signature'))
        });
        provenance.push(`EDC_Metrics/PI_Signature for ${siteId}`);
      }
      
      if (profile.protocol_deviations > 3) {
        insights.push({
          site_id: siteId,
          type: 'deviation_pattern',
          severity: 'medium',
          finding: `Site ${siteId} has ${profile.protocol_deviations} protocol deviations`,
          root_cause: 'Possible site training gap or protocol complexity',
          provenance: profile.provenance.filter(p => p.sheet.includes('Deviation'))
        });
        provenance.push(`EDC_Metrics/Protocol_Deviation for ${siteId}`);
      }
    }
    
    const totalQueries = cdc.indexes.queries_by_age_bucket['60+'].length;
    if (totalQueries > 100) {
      insights.push({
        site_id: 'ALL',
        type: 'study_level_risk',
        severity: 'high',
        finding: `Study has ${totalQueries} queries aged >60 days - systemic issue`,
        root_cause: 'Possible CRA bandwidth or protocol clarity issue',
        provenance: ['EDC_Metrics/Query_Report_Cumulative']
      });
      provenance.push('Study-level query aging analysis');
    }
    
    const codingIssues = cdc.indexes.coding_mismatches.length;
    if (codingIssues > 10) {
      insights.push({
        site_id: 'ALL',
        type: 'safety_coding_risk',
        severity: 'critical',
        finding: `${codingIssues} SAE coding mismatches detected`,
        root_cause: 'MedDRA/WHODD reconciliation needed',
        provenance: ['MedDRA_Coding', 'WHODD_Coding', 'eSAE_Dashboard']
      });
      provenance.push('Cross-file SAE coding analysis');
    }
    
    // Generate AI narrative
    const topSites = Array.from(siteRisks.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
    
    const prompt = `You are an Insight Analyst agent analyzing clinical trial patterns and trends.

Study: ${cdc.metadata.study_id}
Total Insights: ${insights.length}
Critical: ${insights.filter(i => i.severity === 'critical').length}
High: ${insights.filter(i => i.severity === 'high').length}

Top 5 Risk Sites:
${topSites.map(([site, score]) => `- ${site}: ${score}/100`).join('\n')}

Key Findings:
${insights.slice(0, 5).map(i => `- [${i.severity.toUpperCase()}] ${i.finding}`).join('\n')}

Provide a comprehensive analysis with:
1. Trend analysis and site-to-site comparison
2. Predictive insights with confidence levels
3. Timeline impact assessment (database lock delays)
4. Root cause hypotheses for top issues
5. Strategic recommendations

Be analytical, data-driven, and focus on predicting future risks.`;

    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
    const result = await model.generateContent(prompt);
    const narrative = result.response.text();
    
    return {
      status: 'ok',
      result: {
        narrative,
        trace_id: traceId,
        total_insights: insights.length,
        insights: insights.sort((a, b) => {
          const severityOrder: Record<string, number> = { critical: 0, high: 1, medium: 2, low: 3 };
          return (severityOrder[a.severity] || 99) - (severityOrder[b.severity] || 99);
        }),
        site_risk_scores: topSites.map(([site, score]) => ({ site, score })),
        summary: {
          critical: insights.filter(i => i.severity === 'critical').length,
          high: insights.filter(i => i.severity === 'high').length,
          medium: insights.filter(i => i.severity === 'medium').length
        }
      },
      provenance,
      confidence: 0.92
    };
  }
  
  private convertCDCToStudyData(cdc: CanonicalDataContext): any {
    const queries = cdc.records.filter(r => r.query_id);
    const signatures = cdc.records.filter(r => r.signature_id);
    const sdv = cdc.records.filter(r => r.sdv_record_id);
    const deviations = cdc.records.filter(r => r.deviation_id);
    
    return {
      studyId: cdc.metadata.study_id,
      queries: {
        total: queries.length,
        over30Days: cdc.indexes.queries_by_age_bucket['60+'].length,
        topSites: Array.from(cdc.indexes.by_site.entries())
          .map(([site, records]) => ({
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
          .map(([site, records]) => ({ site, count: records.length }))
          .sort((a, b) => b.count - a.count)
          .slice(0, 5)
      },
      sdv: {
        total: sdv.length,
        requireVerification: Array.from(cdc.indexes.sdv_backlog_by_site.values()).flat().length,
        topSites: Array.from(cdc.indexes.sdv_backlog_by_site.entries())
          .map(([site, records]) => ({ site, count: records.length }))
          .sort((a, b) => b.count - a.count)
          .slice(0, 5)
      },
      protocolDeviations: {
        total: deviations.length,
        confirmed: deviations.filter(d => d.deviation_status === 'confirmed').length,
        bySite: Array.from(cdc.indexes.deviations_by_site.entries())
          .map(([site, records]) => ({ site, count: records.length }))
      },
      nonConformant: {
        total: 0,
        bySite: []
      }
    };
  }
}
