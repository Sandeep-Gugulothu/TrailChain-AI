/**
 * Agent Orchestrator - Manages multi-agent workflows
 */

import { CanonicalDataContext } from '../cdc/schema';

export interface Intent {
  intent: string;
  payload: any;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  trace_id: string;
}

export interface AgentResponse {
  status: 'ok' | 'error' | 'retry';
  result: any;
  provenance: string[];
  confidence?: number;
  error?: string;
}

export type AgentHandler = (intent: Intent, cdc: CanonicalDataContext) => Promise<AgentResponse>;

export class Orchestrator {
  private agents: Map<string, AgentHandler> = new Map();
  private maxRetries = 3;
  
  registerAgent(name: string, handler: AgentHandler): void {
    this.agents.set(name, handler);
  }
  
  async executeWorkflow(workflowName: string, cdc: CanonicalDataContext): Promise<any> {
    const workflows: Record<string, () => Promise<any>> = {
      'study-health-check': () => this.studyHealthCheckWorkflow(cdc),
      'site-escalation': () => this.siteEscalationWorkflow(cdc)
    };
    
    const workflow = workflows[workflowName];
    if (!workflow) throw new Error(`Unknown workflow: ${workflowName}`);
    return await workflow();
  }
  
  private async studyHealthCheckWorkflow(cdc: CanonicalDataContext): Promise<any> {
    const traceId = `trace-${Date.now()}`;
    
    const dgResponse = await this.callAgent('DataGuardian', {
      intent: 'validateStudyData',
      payload: { cdc },
      priority: 'high',
      trace_id: traceId
    }, cdc);
    
    if (dgResponse.status !== 'ok') throw new Error('Data validation failed');
    
    const paResponse = await this.callAgent('PredictorAgent', {
      intent: 'forecastQueryBacklog',
      payload: { cdc },
      priority: 'medium',
      trace_id: traceId
    }, cdc);
    
    const iaResponse = await this.callAgent('InsightAnalyst', {
      intent: 'crossSourceAnalysis',
      payload: { dgResult: dgResponse.result, paResult: paResponse.result },
      priority: 'high',
      trace_id: traceId
    }, cdc);
    
    const ccResponse = await this.callAgent('ClinicalCoordinator', {
      intent: 'generateActionPlan',
      payload: { insights: iaResponse.result },
      priority: 'high',
      trace_id: traceId
    }, cdc);
    
    const xaResponse = await this.callAgent('ExplainabilityAgent', {
      intent: 'generateReport',
      payload: { dgResult: dgResponse.result, iaResult: iaResponse.result, ccResult: ccResponse.result },
      priority: 'medium',
      trace_id: traceId
    }, cdc);
    
    return {
      trace_id: traceId,
      report: xaResponse.result,
      provenance: [...dgResponse.provenance, ...iaResponse.provenance, ...ccResponse.provenance]
    };
  }
  
  private async siteEscalationWorkflow(cdc: CanonicalDataContext): Promise<any> {
    const traceId = `trace-${Date.now()}`;
    const highRiskSites: string[] = [];
    
    for (const [siteId] of cdc.indexes.by_site) {
      const profile = cdc.getSiteRiskProfile(siteId);
      if (profile.aged_queries > 20 || profile.sdv_backlog > 50) {
        highRiskSites.push(siteId);
      }
    }
    
    const escalations = await Promise.all(
      highRiskSites.map(siteId => 
        this.callAgent('ClinicalCoordinator', {
          intent: 'escalateSite',
          payload: { site_id: siteId, cdc },
          priority: 'urgent',
          trace_id: traceId
        }, cdc)
      )
    );
    
    return { trace_id: traceId, high_risk_sites: highRiskSites, escalations: escalations.map(e => e.result) };
  }
  
  private async callAgent(agentName: string, intent: Intent, cdc: CanonicalDataContext): Promise<AgentResponse> {
    const handler = this.agents.get(agentName);
    if (!handler) {
      return { status: 'error', result: null, provenance: [], error: `Agent ${agentName} not registered` };
    }
    
    let retries = 0;
    while (retries < this.maxRetries) {
      try {
        const response = await handler(intent, cdc);
        if (response.status === 'ok') return response;
        if (response.status === 'error') throw new Error(response.error);
        retries++;
      } catch (error) {
        retries++;
        if (retries >= this.maxRetries) {
          return { status: 'error', result: null, provenance: [], error: String(error) };
        }
      }
    }
    
    return { status: 'error', result: null, provenance: [], error: 'Max retries exceeded' };
  }
}
