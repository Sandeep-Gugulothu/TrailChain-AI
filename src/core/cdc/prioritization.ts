/**
 * Intelligent Task Prioritization Engine
 * ML-inspired priority scoring for CRA tasks
 * Integrated into CDC system
 */

import { StudyData } from './analytics';

export interface PrioritizedTask {
  id: string;
  type: 'query_resolution' | 'site_visit' | 'sdv_review' | 'signature_follow_up' | 'deviation_review';
  priority: 'urgent' | 'high' | 'medium' | 'low';
  priorityScore: number;
  site?: string;
  title: string;
  description: string;
  estimatedHours: number;
  deadline?: string;
  impact: string;
  dependencies: string[];
  reasoning: string;
}

export class TaskPrioritization {
  
  /**
   * Calculate priority score using weighted factors
   */
  private static calculatePriorityScore(factors: {
    urgency: number;      // 0-10 (days until critical)
    impact: number;       // 0-10 (regulatory/timeline impact)
    effort: number;       // 0-10 (hours needed, inverted)
    dependencies: number; // 0-10 (blocking other tasks)
  }): number {
    // Weighted scoring algorithm
    const weights = {
      urgency: 0.35,
      impact: 0.30,
      effort: 0.15,
      dependencies: 0.20
    };
    
    return Math.round(
      factors.urgency * weights.urgency +
      factors.impact * weights.impact +
      factors.effort * weights.effort +
      factors.dependencies * weights.dependencies
    );
  }
  
  /**
   * Generate prioritized task list from study data
   */
  static generateTaskList(data: StudyData): PrioritizedTask[] {
    const tasks: PrioritizedTask[] = [];
    
    // Task 1: Urgent query resolution for aged queries
    if (data.queries.over30Days > 20) {
      const topSite = data.queries.topSites[0];
      const urgency = Math.min(10, data.queries.over30Days / 10);
      const impact = data.queries.over30Days > 50 ? 10 : 7;
      const effort = 10 - Math.min(10, data.queries.over30Days / 20); // More queries = more effort
      
      tasks.push({
        id: 'TASK-001',
        type: 'query_resolution',
        priority: 'urgent',
        priorityScore: this.calculatePriorityScore({ urgency, impact, effort, dependencies: 8 }),
        site: topSite?.site,
        title: `Resolve Aged Queries: ${topSite?.site}`,
        description: `${data.queries.over30Days} queries open >30 days. Top site: ${topSite?.site} (${topSite?.count} queries)`,
        estimatedHours: Math.min(40, data.queries.over30Days * 0.5),
        deadline: '7 days',
        impact: 'Blocks database lock, regulatory compliance risk',
        dependencies: ['SDV completion', 'Site response'],
        reasoning: `High query age (avg ${data.queries.avgDaysOpen} days) indicates systematic issue. ${topSite?.site} needs immediate attention.`
      });
    }
    
    // Task 2: Site visit for high-risk sites
    const highRiskSites = data.queries.topSites.filter(s => s.count > 50);
    highRiskSites.forEach((site, idx) => {
      const urgency = 9 - idx; // First site most urgent
      const impact = 9;
      const effort = 5; // Site visits are time-consuming
      
      tasks.push({
        id: `TASK-00${idx + 2}`,
        type: 'site_visit',
        priority: 'urgent',
        priorityScore: this.calculatePriorityScore({ urgency, impact, effort, dependencies: 7 }),
        site: site.site,
        title: `Conduct Site Visit: ${site.site}`,
        description: `${site.site} has ${site.count} open queries - requires on-site investigation`,
        estimatedHours: 16,
        deadline: '14 days',
        impact: 'Identify root cause of query backlog, prevent further degradation',
        dependencies: ['Site availability', 'Travel approval'],
        reasoning: `${site.site} query volume is ${Math.round(site.count / (data.queries.total / data.queries.topSites.length))}x study average. Likely training or protocol understanding issue.`
      });
    });
    
    // Task 3: SDV backlog review
    if (data.sdv.requireVerification > 500) {
      const topSDVSite = data.sdv.topSites[0];
      const urgency = Math.min(10, data.sdv.requireVerification / 200);
      const impact = 8;
      const effort = 10 - Math.min(10, data.sdv.requireVerification / 500);
      
      tasks.push({
        id: 'TASK-010',
        type: 'sdv_review',
        priority: data.sdv.requireVerification > 1000 ? 'urgent' : 'high',
        priorityScore: this.calculatePriorityScore({ urgency, impact, effort, dependencies: 6 }),
        site: topSDVSite?.site,
        title: `SDV Backlog Review: ${topSDVSite?.site}`,
        description: `${data.sdv.requireVerification} pages require source data verification. Top site: ${topSDVSite?.site} (${topSDVSite?.count} pages)`,
        estimatedHours: Math.min(80, data.sdv.requireVerification * 0.1),
        deadline: '21 days',
        impact: 'Required for data lock, affects query resolution',
        dependencies: ['Source document availability'],
        reasoning: `SDV backlog of ${data.sdv.requireVerification} pages is blocking query resolution. ${topSDVSite?.site} needs prioritization.`
      });
    }
    
    // Task 4: Signature follow-up
    if (data.signatures.broken > 50) {
      const topSigSite = data.signatures.topSites[0];
      const urgency = data.signatures.broken > 100 ? 10 : 7;
      const impact = 10; // Regulatory critical
      const effort = 8; // Relatively quick to fix
      
      tasks.push({
        id: 'TASK-015',
        type: 'signature_follow_up',
        priority: 'urgent',
        priorityScore: this.calculatePriorityScore({ urgency, impact, effort, dependencies: 5 }),
        site: topSigSite?.site,
        title: `Signature Remediation: ${topSigSite?.site}`,
        description: `${data.signatures.broken} broken signatures. Top site: ${topSigSite?.site}`,
        estimatedHours: data.signatures.broken * 0.25,
        deadline: '10 days',
        impact: 'CRITICAL: FDA 21 CFR Part 11 compliance, audit risk',
        dependencies: ['PI availability', 'System access'],
        reasoning: `Broken signatures are regulatory non-compliance. ${topSigSite?.site} has highest count - immediate remediation required.`
      });
    }
    
    // Task 5: Protocol deviation review
    if (data.protocolDeviations.confirmed > 3) {
      const urgency = 6;
      const impact = 8;
      const effort = 7;
      
      tasks.push({
        id: 'TASK-020',
        type: 'deviation_review',
        priority: 'high',
        priorityScore: this.calculatePriorityScore({ urgency, impact, effort, dependencies: 4 }),
        title: 'Protocol Deviation Root Cause Analysis',
        description: `${data.protocolDeviations.confirmed} confirmed deviations require root cause analysis and CAPA`,
        estimatedHours: data.protocolDeviations.confirmed * 2,
        deadline: '30 days',
        impact: 'Required for regulatory submission, affects data integrity',
        dependencies: ['Site input', 'Medical review'],
        reasoning: `${data.protocolDeviations.confirmed} confirmed deviations indicate systematic issues. Root cause analysis needed to prevent recurrence.`
      });
    }
    
    // Task 6: CRA action queries
    if (data.queries.craAction > 10) {
      const urgency = 8;
      const impact = 7;
      const effort = 9; // Quick to resolve
      
      tasks.push({
        id: 'TASK-025',
        type: 'query_resolution',
        priority: 'high',
        priorityScore: this.calculatePriorityScore({ urgency, impact, effort, dependencies: 9 }),
        title: 'CRA Action Queries Review',
        description: `${data.queries.craAction} queries require CRA action/decision`,
        estimatedHours: data.queries.craAction * 0.5,
        deadline: '7 days',
        impact: 'Blocking site query resolution, affects timeline',
        dependencies: ['Medical review', 'Sponsor input'],
        reasoning: `${data.queries.craAction} queries awaiting CRA action are blocking site progress. High priority to unblock sites.`
      });
    }
    
    // Sort by priority score (descending)
    tasks.sort((a, b) => b.priorityScore - a.priorityScore);
    
    // Assign priority labels based on score
    tasks.forEach(task => {
      if (task.priorityScore >= 8) task.priority = 'urgent';
      else if (task.priorityScore >= 6) task.priority = 'high';
      else if (task.priorityScore >= 4) task.priority = 'medium';
      else task.priority = 'low';
    });
    
    return tasks;
  }
  
  /**
   * Calculate total CRA workload
   */
  static calculateWorkload(tasks: PrioritizedTask[]): {
    totalHours: number;
    urgentHours: number;
    highHours: number;
    taskBreakdown: Record<string, number>;
  } {
    const totalHours = tasks.reduce((sum, t) => sum + t.estimatedHours, 0);
    const urgentHours = tasks.filter(t => t.priority === 'urgent').reduce((sum, t) => sum + t.estimatedHours, 0);
    const highHours = tasks.filter(t => t.priority === 'high').reduce((sum, t) => sum + t.estimatedHours, 0);
    
    const taskBreakdown: Record<string, number> = {};
    tasks.forEach(t => {
      taskBreakdown[t.type] = (taskBreakdown[t.type] || 0) + t.estimatedHours;
    });
    
    return { totalHours, urgentHours, highHours, taskBreakdown };
  }
  
  /**
   * Generate weekly schedule
   */
  static generateWeeklySchedule(tasks: PrioritizedTask[]): {
    week: string;
    tasks: PrioritizedTask[];
    hours: number;
  }[] {
    const schedule: { week: string; tasks: PrioritizedTask[]; hours: number }[] = [];
    const weeklyCapacity = 40; // 40 hours per week
    
    let currentWeek = 1;
    let currentHours = 0;
    let weekTasks: PrioritizedTask[] = [];
    
    tasks.forEach(task => {
      if (currentHours + task.estimatedHours > weeklyCapacity) {
        schedule.push({
          week: `Week ${currentWeek}`,
          tasks: [...weekTasks],
          hours: currentHours
        });
        currentWeek++;
        currentHours = 0;
        weekTasks = [];
      }
      
      weekTasks.push(task);
      currentHours += task.estimatedHours;
    });
    
    if (weekTasks.length > 0) {
      schedule.push({
        week: `Week ${currentWeek}`,
        tasks: weekTasks,
        hours: currentHours
      });
    }
    
    return schedule;
  }
}
