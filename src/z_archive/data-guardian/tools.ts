import { ExcelReader } from '../../utils/excel-reader';
import * as path from 'path';

export class DataGuardianTools {
  private static dataPath = path.join(__dirname, '../../../Data/Data for problem Statement 1/NEST 2.0 Data files_Anonymized/QC Anonymized Study Files');

  static async validateStudyData(studyId: string): Promise<any> {
    const studyPath = path.join(this.dataPath, `Study ${studyId}_CPID_Input Files - Anonymization`);
    const edcFile = path.join(studyPath, `Study ${studyId}_CPID_EDC_Metrics_URSV2.0_14 NOV 2025_updated.xlsx`);

    const sheets = ExcelReader.getAllSheets(edcFile);
    
    return {
      studyId,
      totalSheets: Object.keys(sheets).length,
      queries: {
        cumulative: sheets['Query Report - Cumulative']?.length || 0,
        siteAction: sheets['Query Report - Site Action']?.length || 0,
        craAction: sheets['Query Report - CRA Action']?.length || 0
      },
      subjects: sheets['Subject Level Metrics']?.length || 0,
      protocolDeviations: sheets['Protocol Deviation']?.length || 0,
      sdvRecords: sheets['SDV']?.length || 0
    };
  }

  static async getSafetyData(studyId: string): Promise<any> {
    const studyPath = path.join(this.dataPath, `Study ${studyId}_CPID_Input Files - Anonymization`);
    const safetyFile = path.join(studyPath, `Study ${studyId}_eSAE Dashboard_Standard DM_Safety Report_updated.xlsx`);

    const sheets = ExcelReader.getAllSheets(safetyFile);
    
    return {
      studyId,
      dmDiscrepancies: sheets['SAE Dashboard_DM']?.length || 0,
      safetyDiscrepancies: sheets['SAE Dashboard_Safety']?.length || 0
    };
  }

  static async getMissingVisits(studyId: string): Promise<any> {
    const studyPath = path.join(this.dataPath, `Study ${studyId}_CPID_Input Files - Anonymization`);
    const visitFile = path.join(studyPath, `Study ${studyId}_Visit Projection Tracker_14NOV2025_updated.xlsx`);

    const sheets = ExcelReader.getAllSheets(visitFile);
    const missingVisits = sheets['Missing Visits'] || [];
    
    return {
      studyId,
      totalMissingVisits: missingVisits.length,
      visits: missingVisits.slice(0, 5)
    };
  }

  static calculateDataQualityScore(data: any): number {
    const { queries, protocolDeviations, subjects } = data;
    const totalIssues = queries.cumulative + protocolDeviations;
    const issueRate = totalIssues / subjects;
    
    if (issueRate < 0.1) return 95;
    if (issueRate < 0.3) return 85;
    if (issueRate < 0.5) return 75;
    return 60;
  }
}
