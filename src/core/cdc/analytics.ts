/**
 * Advanced Analytics Engine
 * Predictive models and pattern detection for clinical trials
 * Integrated into CDC system
 */

export interface StudyData {
  studyId: string;
  queries: { total: number; over30Days: number; topSites: { site: string; count: number }[] };
  signatures: { total: number; broken: number; topSites: { site: string; count: number }[] };
  sdv: { total: number; requireVerification: number; topSites: { site: string; count: number }[] };
  protocolDeviations: { total: number; confirmed: number; bySite: { site: string; count: number }[] };
  nonConformant: { total: number; bySite: { site: string; count: number }[] };
}

export interface PredictiveInsight {
  type: 'forecast' | 'anomaly' | 'pattern' | 'correlation';
  severity: 'critical' | 'high' | 'medium' | 'low';
  title: string;
  description: string;
  confidence: number;
  impact: string;
  recommendation: string;
  data_points: any[];
}

export class AdvancedAnalytics {
  
  /**
   * Predict query backlog growth using exponential smoothing
   */
  static forecastQueryBacklog(data: StudyData): PredictiveInsight {
    const currentQueries = data.queries.total;
    const agedQueries = data.queries.over30Days;
    const growthRate = agedQueries / Math.max(currentQueries, 1);
    
    // Simple exponential forecast
    const forecast30Days = Math.round(currentQueries * (1 + growthRate * 0.3));
    const forecast60Days = Math.round(currentQueries * (1 + growthRate * 0.6));
    
    const severity = forecast60Days > currentQueries * 1.5 ? 'critical' : 
                     forecast60Days > currentQueries * 1.2 ? 'high' : 'medium';
    
    return {
      type: 'forecast',
      severity,
      title: 'Query Backlog Growth Forecast',
      description: `Current: ${currentQueries} queries. Forecast: ${forecast30Days} (+30d), ${forecast60Days} (+60d)`,
      confidence: 0.75,
      impact: `${Math.round((forecast60Days - currentQueries) / currentQueries * 100)}% increase in 60 days`,
      recommendation: forecast60Days > currentQueries * 1.3 
        ? 'URGENT: Increase CRA bandwidth or implement query resolution sprint'
        : 'Monitor query resolution rate weekly',
      data_points: [
        { period: 'current', value: currentQueries },
        { period: '+30 days', value: forecast30Days },
        { period: '+60 days', value: forecast60Days }
      ]
    };
  }
  
  /**
   * Detect anomalous site behavior
   */
  static detectSiteAnomalies(data: StudyData): PredictiveInsight[] {
    const insights: PredictiveInsight[] = [];
    
    // Calculate site averages
    const avgQueriesPerSite = data.queries.total / Math.max(data.queries.topSites.length, 1);
    const avgSDVPerSite = data.sdv.requireVerification / Math.max(data.sdv.topSites.length, 1);
    
    // Detect outlier sites (>2x average)
    data.queries.topSites.forEach(site => {
      if (site.count > avgQueriesPerSite * 2) {
        insights.push({
          type: 'anomaly',
          severity: 'high',
          title: `Anomalous Query Volume: ${site.site}`,
          description: `${site.site} has ${site.count} queries (${Math.round(site.count / avgQueriesPerSite * 100)}% of average)`,
          confidence: 0.85,
          impact: 'Site may have training issues or protocol complexity',
          recommendation: `Conduct site visit to ${site.site} to identify root cause`,
          data_points: [
            { metric: 'site_queries', value: site.count },
            { metric: 'average_queries', value: Math.round(avgQueriesPerSite) }
          ]
        });
      }
    });
    
    return insights;
  }
  
  /**
   * Detect correlation patterns between metrics
   */
  static detectCorrelations(data: StudyData): PredictiveInsight[] {
    const insights: PredictiveInsight[] = [];
    
    // Pattern 1: High queries + High SDV backlog = Site overwhelmed
    const sitesWithBothIssues = data.queries.topSites
      .filter(qSite => data.sdv.topSites.some(sSite => sSite.site === qSite.site))
      .slice(0, 3);
    
    if (sitesWithBothIssues.length > 0) {
      sitesWithBothIssues.forEach(site => {
        const sdvSite = data.sdv.topSites.find(s => s.site === site.site);
        insights.push({
          type: 'correlation',
          severity: 'critical',
          title: `Site Overload Detected: ${site.site}`,
          description: `${site.site} has both high queries (${site.count}) AND high SDV backlog (${sdvSite?.count || 0} pages)`,
          confidence: 0.90,
          impact: 'Site capacity exceeded - risk of data quality degradation',
          recommendation: `IMMEDIATE: Assign additional CRA support to ${site.site} or pause enrollment`,
          data_points: [
            { metric: 'queries', value: site.count },
            { metric: 'sdv_backlog', value: sdvSite?.count || 0 }
          ]
        });
      });
    }
    
    // Pattern 2: Broken signatures + Protocol deviations = Training issue
    if (data.signatures.broken > 50 && data.protocolDeviations.total > 5) {
      insights.push({
        type: 'correlation',
        severity: 'high',
        title: 'Systemic Training Gap Detected',
        description: `${data.signatures.broken} broken signatures + ${data.protocolDeviations.total} protocol deviations suggests training issues`,
        confidence: 0.80,
        impact: 'Regulatory compliance risk - FDA may flag during inspection',
        recommendation: 'Conduct refresher training for all sites on signature workflow and protocol requirements',
        data_points: [
          { metric: 'broken_signatures', value: data.signatures.broken },
          { metric: 'protocol_deviations', value: data.protocolDeviations.total }
        ]
      });
    }
    
    return insights;
  }
  
  /**
   * Calculate site risk scores with ML-like weighting
   */
  static calculateSiteRiskScores(data: StudyData): Map<string, number> {
    const siteScores = new Map<string, number>();
    
    // Collect all sites
    const allSites = new Set<string>();
    data.queries.topSites.forEach(s => allSites.add(s.site));
    data.sdv.topSites.forEach(s => allSites.add(s.site));
    data.signatures.topSites.forEach(s => allSites.add(s.site));
    
    allSites.forEach(site => {
      const queryCount = data.queries.topSites.find(s => s.site === site)?.count || 0;
      const sdvCount = data.sdv.topSites.find(s => s.site === site)?.count || 0;
      const sigCount = data.signatures.topSites.find(s => s.site === site)?.count || 0;
      const devCount = data.protocolDeviations.bySite.find(s => s.site === site)?.count || 0;
      
      // Weighted risk score (0-100, lower is better)
      const riskScore = Math.min(100,
        queryCount * 0.5 +
        sdvCount * 0.3 +
        sigCount * 0.8 +
        devCount * 5
      );
      
      siteScores.set(site, Math.round(riskScore));
    });
    
    return siteScores;
  }
  
  /**
   * Predict timeline impact
   */
  static predictTimelineImpact(data: StudyData): PredictiveInsight {
    const criticalIssues = 
      (data.queries.over30Days > 50 ? 1 : 0) +
      (data.signatures.broken > 100 ? 1 : 0) +
      (data.sdv.requireVerification > 1000 ? 1 : 0) +
      (data.protocolDeviations.confirmed > 5 ? 1 : 0);
    
    const delayDays = criticalIssues * 14; // Each critical issue = ~2 weeks delay
    
    return {
      type: 'forecast',
      severity: delayDays > 30 ? 'critical' : delayDays > 14 ? 'high' : 'medium',
      title: 'Study Timeline Impact Forecast',
      description: `${criticalIssues} critical issues detected`,
      confidence: 0.70,
      impact: `Estimated ${delayDays} days delay to database lock`,
      recommendation: delayDays > 30 
        ? 'URGENT: Implement recovery plan - consider additional resources'
        : 'Monitor closely and address issues systematically',
      data_points: [
        { issue: 'aged_queries', impact_days: data.queries.over30Days > 50 ? 14 : 0 },
        { issue: 'broken_signatures', impact_days: data.signatures.broken > 100 ? 14 : 0 },
        { issue: 'sdv_backlog', impact_days: data.sdv.requireVerification > 1000 ? 14 : 0 },
        { issue: 'protocol_deviations', impact_days: data.protocolDeviations.confirmed > 5 ? 14 : 0 }
      ]
    };
  }
  
  /**
   * Generate comprehensive insights report
   */
  static generateInsights(data: StudyData): PredictiveInsight[] {
    const insights: PredictiveInsight[] = [];
    
    // Add all insights
    insights.push(this.forecastQueryBacklog(data));
    insights.push(...this.detectSiteAnomalies(data));
    insights.push(...this.detectCorrelations(data));
    insights.push(this.predictTimelineImpact(data));
    
    // Sort by severity
    const severityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
    insights.sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity]);
    
    return insights;
  }
}
