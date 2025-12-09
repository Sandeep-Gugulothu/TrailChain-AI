/**
 * Clinical Coordinator Agent - Task prioritization + Gemini AI
 */

import { CanonicalDataContext } from '../cdc/schema';
import { Intent, AgentResponse } from '../orchestrator';
import { TaskPrioritization } from '../cdc/prioritization';
import { Agent } from '@iqai/adk';
import { GoogleGenerativeAI } from '@google/generative-ai';
import * as dotenv from 'dotenv';

dotenv.config();
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY!);

export class ClinicalCoordinatorAgent {
  private agent: Agent;
  
  constructor() {
    this.agent = new Agent({
      name: 'ClinicalCoordinator',
      description: 'Prioritizes CRA tasks and generates actionable work plans',
      model: 'gemini-2.5-flash'
    });
  }
  
  async handle(intent: Intent, cdc: CanonicalDataContext): Promise<AgentResponse> {
    if (intent.intent === 'generateActionPlan') {
      return this.generateActionPlan(cdc, intent.trace_id);
    }
    return { status: 'error', result: null, provenance: [], error: 'Unknown intent' };
  }
  
  private async generateActionPlan(cdc: CanonicalDataContext, traceId: string): Promise<AgentResponse> {
    const provenance: string[] = [];
    
    // Convert CDC to study data format
    const studyData = this.convertCDCToStudyData(cdc);
    
    // Generate prioritized tasks
    const tasks = TaskPrioritization.generateTaskList(studyData);
    const workload = TaskPrioritization.calculateWorkload(tasks);
    const schedule = TaskPrioritization.generateWeeklySchedule(tasks);
    
    provenance.push('TaskPrioritization/ML_Algorithm');
    provenance.push('CDC/Site_Risk_Profiles');
    
    // Get top priority sites
    const topSites = Array.from(cdc.indexes.by_site.entries())
      .map(([site, records]) => ({
        site,
        queries: records.filter(r => r.query_id).length,
        aged_queries: records.filter(r => r.query_age_days && r.query_age_days > 30).length
      }))
      .filter(s => s.queries > 0)
      .sort((a, b) => b.queries - a.queries)
      .slice(0, 5);
    
    // Generate AI narrative
    const prompt = `You are a Clinical Coordinator agent helping a CRA manage Study ${cdc.metadata.study_id}.

Current Workload:
- Total Tasks: ${tasks.length}
- Total Hours: ${workload.totalHours} hours (${Math.round(workload.totalHours / 40)} weeks)
- Urgent: ${workload.urgentHours} hours
- High Priority: ${workload.highHours} hours

Top 5 Priority Sites:
${topSites.map((s, i) => `${i + 1}. ${s.site}: ${s.queries} queries (${s.aged_queries} aged >30 days)`).join('\n')}

Top 3 Tasks:
${tasks.slice(0, 3).map((t, i) => `${i + 1}. [${t.priority.toUpperCase()}] ${t.title} - ${t.estimatedHours}h, ${t.site || 'All sites'}`).join('\n')}

4-Week Schedule:
${schedule.slice(0, 4).map(w => `Week ${w.week}: ${w.hours}h - ${w.tasks.map(t => t.title).join(', ')}`).join('\n')}

Provide a comprehensive action plan with:
1. Prioritized action plan for this week
2. Site-specific recommendations for top 3 sites
3. Estimated time for each task
4. Dependencies and potential blockers
5. Reasoning for prioritization

Be specific, actionable, and focus on helping the CRA work efficiently.`;

    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
    const result = await model.generateContent(prompt);
    const narrative = result.response.text();
    
    return {
      status: 'ok',
      result: {
        narrative,
        trace_id: traceId,
        total_tasks: tasks.length,
        workload,
        top_tasks: tasks.slice(0, 5),
        schedule: schedule.slice(0, 4),
        top_sites: topSites
      },
      provenance,
      confidence: 0.90
    };
  }
  
  private convertCDCToStudyData(cdc: CanonicalDataContext): any {
    const queries = cdc.records.filter(r => r.query_id);
    const signatures = cdc.records.filter(r => r.signature_id);
    const sdv = cdc.records.filter(r => r.sdv_record_id);
    const deviations = cdc.records.filter(r => r.deviation_id);
    
    return {
      studyId: cdc.metadata.study_id,
      riskScore: 50,
      riskLevel: 'MEDIUM',
      queries: {
        total: queries.length,
        cumulative: queries.length,
        siteAction: queries.filter(q => q.query_owner === 'site').length,
        craAction: queries.filter(q => q.query_owner === 'cra').length,
        over30Days: cdc.indexes.queries_by_age_bucket['31-60'].length + cdc.indexes.queries_by_age_bucket['60+'].length,
        avgDaysOpen: 15,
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
        confirmed: deviations.filter(d => d.deviation_status === 'confirmed').length
      },
      subjects: cdc.indexes.by_subject.size
    };
  }
}
