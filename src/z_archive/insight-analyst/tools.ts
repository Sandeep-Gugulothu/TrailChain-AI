import { ExcelReader } from '../../utils/excel-reader';
import * as path from 'path';

export class InsightAnalystTools {
  private static dataPath = path.join(__dirname, '../../../Data/Data for problem Statement 1/NEST 2.0 Data files_Anonymized/QC Anonymized Study Files');

  static async analyzeQueryTrends(studyId: string): Promise<any> {
    const studyPath = path.join(this.dataPath, `Study ${studyId}_CPID_Input Files - Anonymization`);
    const edcFile = path.join(studyPath, `Study ${studyId}_CPID_EDC_Metrics_URSV2.0_14 NOV 2025_updated.xlsx`);

    const sheets = ExcelReader.getAllSheets(edcFile);
    const queries = sheets['Query Report - Cumulative'] || [];
    
    // Analyze by region
    const byRegion: Record<string, number> = {};
    const byCountry: Record<string, number> = {};
    
    queries.forEach((q: any) => {
      byRegion[q.Region] = (byRegion[q.Region] || 0) + 1;
      byCountry[q.Country] = (byCountry[q.Country] || 0) + 1;
    });

    return {
      totalQueries: queries.length,
      byRegion,
      byCountry,
      topRegion: Object.entries(byRegion).sort((a, b) => b[1] - a[1])[0],
      topCountry: Object.entries(byCountry).sort((a, b) => b[1] - a[1])[0]
    };
  }

  static async detectBottlenecks(studyId: string): Promise<any> {
    const studyPath = path.join(this.dataPath, `Study ${studyId}_CPID_Input Files - Anonymization`);
    const edcFile = path.join(studyPath, `Study ${studyId}_CPID_EDC_Metrics_URSV2.0_14 NOV 2025_updated.xlsx`);

    const sheets = ExcelReader.getAllSheets(edcFile);
    const siteQueries = sheets['Query Report - Site Action'] || [];
    const craQueries = sheets['Query Report - CRA Action'] || [];
    const missingVisits = sheets['Missing Visits'] || [];

    return {
      siteActionQueries: siteQueries.length,
      craActionQueries: craQueries.length,
      missingVisitsCount: missingVisits.length,
      bottlenecks: [
        siteQueries.length > 300 ? 'High site query volume' : null,
        craQueries.length > 20 ? 'CRA action backlog' : null,
        missingVisits.length > 10 ? 'Visit compliance issues' : null
      ].filter(Boolean)
    };
  }

  static async predictRisks(studyId: string): Promise<any> {
    const studyPath = path.join(this.dataPath, `Study ${studyId}_CPID_Input Files - Anonymization`);
    const edcFile = path.join(studyPath, `Study ${studyId}_CPID_EDC_Metrics_URSV2.0_14 NOV 2025_updated.xlsx`);
    const safetyFile = path.join(studyPath, `Study ${studyId}_eSAE Dashboard_Standard DM_Safety Report_updated.xlsx`);

    const edcSheets = ExcelReader.getAllSheets(edcFile);
    const safetySheets = ExcelReader.getAllSheets(safetyFile);

    const protocolDeviations = edcSheets['Protocol Deviation'] || [];
    const safetyDiscrepancies = safetySheets['SAE Dashboard_Safety'] || [];
    const subjects = edcSheets['Subject Level Metrics'] || [];

    const deviationRate = protocolDeviations.length / subjects.length;
    const safetyRate = safetyDiscrepancies.length / subjects.length;

    return {
      protocolDeviations: protocolDeviations.length,
      safetyDiscrepancies: safetyDiscrepancies.length,
      subjects: subjects.length,
      deviationRate: (deviationRate * 100).toFixed(2) + '%',
      safetyRate: (safetyRate * 100).toFixed(2) + '%',
      riskLevel: safetyRate > 5 ? 'HIGH' : safetyRate > 3 ? 'MEDIUM' : 'LOW',
      predictions: [
        deviationRate > 0.15 ? 'Protocol compliance at risk' : null,
        safetyRate > 5 ? 'Safety monitoring requires immediate attention' : null,
        protocolDeviations.length > 20 ? 'Potential regulatory concerns' : null
      ].filter(Boolean)
    };
  }
}
