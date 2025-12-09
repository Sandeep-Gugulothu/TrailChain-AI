import { ExcelReader } from '../../utils/excel-reader';
import * as path from 'path';

export class ClinicalCoordinatorTools {
  private static dataPath = path.join(__dirname, '../../../Data/Data for problem Statement 1/NEST 2.0 Data files_Anonymized/QC Anonymized Study Files');

  static async getSiteStatus(studyId: string, siteId?: string): Promise<any> {
    const studyPath = path.join(this.dataPath, `Study ${studyId}_CPID_Input Files - Anonymization`);
    const edcFile = path.join(studyPath, `Study ${studyId}_CPID_EDC_Metrics_URSV2.0_14 NOV 2025_updated.xlsx`);

    const sheets = ExcelReader.getAllSheets(edcFile);
    const queries = sheets['Query Report - Site Action'] || [];
    
    if (siteId) {
      const siteQueries = queries.filter((q: any) => q['Site ID'] === siteId);
      return {
        siteId,
        openQueries: siteQueries.length,
        status: siteQueries.length > 20 ? 'Critical' : siteQueries.length > 10 ? 'Warning' : 'Good'
      };
    }

    // Group by site
    const bySite: Record<string, number> = {};
    queries.forEach((q: any) => {
      const site = q['Site ID'] || 'Unknown';
      bySite[site] = (bySite[site] || 0) + 1;
    });

    return {
      totalSites: Object.keys(bySite).length,
      siteStatuses: Object.entries(bySite).map(([site, count]) => ({
        site,
        openQueries: count,
        status: count > 20 ? 'Critical' : count > 10 ? 'Warning' : 'Good'
      })).sort((a, b) => b.openQueries - a.openQueries).slice(0, 10)
    };
  }

  static async generateAlert(studyId: string, alertType: string): Promise<any> {
    const studyPath = path.join(this.dataPath, `Study ${studyId}_CPID_Input Files - Anonymization`);
    const edcFile = path.join(studyPath, `Study ${studyId}_CPID_EDC_Metrics_URSV2.0_14 NOV 2025_updated.xlsx`);
    const visitFile = path.join(studyPath, `Study ${studyId}_Visit Projection Tracker_14NOV2025_updated.xlsx`);

    const edcSheets = ExcelReader.getAllSheets(edcFile);
    const visitSheets = ExcelReader.getAllSheets(visitFile);

    const alerts: any[] = [];

    if (alertType === 'missing_visits' || alertType === 'all') {
      const missingVisits = visitSheets['Missing Visits'] || [];
      if (missingVisits.length > 0) {
        alerts.push({
          type: 'Missing Visits',
          severity: 'High',
          count: missingVisits.length,
          message: `${missingVisits.length} visits are overdue`,
          action: 'Contact sites to schedule missing visits'
        });
      }
    }

    if (alertType === 'queries' || alertType === 'all') {
      const craQueries = edcSheets['Query Report - CRA Action'] || [];
      if (craQueries.length > 0) {
        alerts.push({
          type: 'CRA Action Required',
          severity: 'Medium',
          count: craQueries.length,
          message: `${craQueries.length} queries require CRA action`,
          action: 'Review and respond to pending queries'
        });
      }
    }

    if (alertType === 'deviations' || alertType === 'all') {
      const deviations = edcSheets['Protocol Deviation'] || [];
      if (deviations.length > 0) {
        alerts.push({
          type: 'Protocol Deviations',
          severity: 'High',
          count: deviations.length,
          message: `${deviations.length} protocol deviations reported`,
          action: 'Review deviations and implement corrective actions'
        });
      }
    }

    return { studyId, alerts, totalAlerts: alerts.length };
  }

  static async getRecommendations(studyId: string, context: string): Promise<any> {
    const studyPath = path.join(this.dataPath, `Study ${studyId}_CPID_Input Files - Anonymization`);
    const edcFile = path.join(studyPath, `Study ${studyId}_CPID_EDC_Metrics_URSV2.0_14 NOV 2025_updated.xlsx`);

    const sheets = ExcelReader.getAllSheets(edcFile);
    const siteQueries = sheets['Query Report - Site Action'] || [];
    const craQueries = sheets['Query Report - CRA Action'] || [];

    return {
      studyId,
      context,
      recommendations: [
        {
          priority: 'High',
          action: 'Address high-volume query sites',
          details: `Focus on sites with >20 open queries (${siteQueries.filter((q: any) => true).length} total site queries)`
        },
        {
          priority: 'Medium',
          action: 'Resolve CRA action items',
          details: `${craQueries.length} queries awaiting CRA response`
        },
        {
          priority: 'High',
          action: 'Conduct site retraining',
          details: 'Target EMEA region, especially Spain, for data quality improvement'
        }
      ]
    };
  }
}
