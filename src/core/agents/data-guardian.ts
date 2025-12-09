/**
 * Data Guardian Agent - Enhanced with CDC integration + Gemini AI
 */

import { CanonicalDataContext } from '../cdc/schema';
import { Intent, AgentResponse } from '../orchestrator';
import { Agent } from '@iqai/adk';
import { GoogleGenerativeAI } from '@google/generative-ai';
import * as dotenv from 'dotenv';

dotenv.config();
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY!);

export class DataGuardianAgent {
  private agent: Agent;
  
  constructor() {
    this.agent = new Agent({
      name: 'DataGuardian',
      description: 'Validates clinical trial data quality and identifies risks',
      model: 'gemini-2.0-flash-exp'
    });
  }
  
  async handle(intent: Intent, cdc: CanonicalDataContext): Promise<AgentResponse> {
    if (intent.intent === 'validateStudyData') {
      return this.validateStudyData(cdc, intent.trace_id);
    }
    return { status: 'error', result: null, provenance: [], error: 'Unknown intent' };
  }
  
  private async validateStudyData(cdc: CanonicalDataContext, traceId: string): Promise<AgentResponse> {
    const provenance: string[] = [];
    const issues: any[] = [];
    
    // Validate query data
    const totalQueries = cdc.records.filter(r => r.query_id).length;
    const agedQueries = cdc.indexes.queries_by_age_bucket['60+'].length;
    if (agedQueries > 0) {
      issues.push({
        type: 'query_aging',
        severity: agedQueries > 100 ? 'critical' : 'high',
        count: agedQueries,
        message: `${agedQueries} queries aged >60 days`
      });
      provenance.push('EDC_Metrics/Query_Report_Cumulative');
    }
    
    // Validate signatures
    const brokenSigs = Array.from(cdc.indexes.broken_signatures_by_site.values()).flat().length;
    if (brokenSigs > 0) {
      issues.push({
        type: 'broken_signatures',
        severity: 'critical',
        count: brokenSigs,
        message: `${brokenSigs} broken signatures - regulatory risk`
      });
      provenance.push('EDC_Metrics/PI_Signature_Report');
    }
    
    // Validate SDV
    const sdvBacklog = Array.from(cdc.indexes.sdv_backlog_by_site.values()).flat().length;
    if (sdvBacklog > 0) {
      issues.push({
        type: 'sdv_backlog',
        severity: sdvBacklog > 1000 ? 'high' : 'medium',
        count: sdvBacklog,
        message: `${sdvBacklog} pages require SDV`
      });
      provenance.push('EDC_Metrics/SDV');
    }
    
    // Validate missing pages
    const missingPages = Array.from(cdc.indexes.missing_pages_by_site.values()).flat().length;
    if (missingPages > 0) {
      issues.push({
        type: 'missing_pages',
        severity: 'medium',
        count: missingPages,
        message: `${missingPages} pages missing`
      });
      provenance.push('Missing_Pages/All_Pages_Missing');
    }
    
    // Calculate data quality score
    const maxIssues = 500;
    const totalIssueWeight = issues.reduce((sum, i) => {
      const weights: Record<string, number> = { critical: 3, high: 2, medium: 1, low: 0.5 };
      return sum + (i.count * (weights[i.severity] || 0));
    }, 0);
    const qualityScore = Math.max(0, Math.min(100, 100 - (totalIssueWeight / maxIssues) * 100));
    
    // Generate AI narrative
    const prompt = `You are a Data Guardian agent analyzing clinical trial data quality.

Study: ${cdc.metadata.study_id}
Total Records: ${cdc.metadata.total_records}
Sites: ${cdc.indexes.by_site.size}
Data Quality Score: ${Math.round(qualityScore)}/100

Issues Found:
${issues.map(i => `- [${i.severity.toUpperCase()}] ${i.message}`).join('\n')}

Provide a detailed data quality assessment with:
1. Overview of data quality status
2. Detailed analysis of each issue (why it matters, impact, risk level)
3. Overall risk assessment
4. Actionable next steps for each issue

Be specific, professional, and focus on regulatory compliance and data integrity.`;

    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
    const result = await model.generateContent(prompt);
    const narrative = result.response.text();
    
    return {
      status: 'ok',
      result: {
        narrative,
        trace_id: traceId,
        study_id: cdc.metadata.study_id,
        data_quality_score: Math.round(qualityScore * 10) / 10,
        issues,
        summary: {
          total_queries: totalQueries,
          aged_queries: agedQueries,
          broken_signatures: brokenSigs,
          sdv_backlog: sdvBacklog,
          missing_pages: missingPages,
          total_sites: cdc.indexes.by_site.size
        }
      },
      provenance,
      confidence: 0.95
    };
  }
}
