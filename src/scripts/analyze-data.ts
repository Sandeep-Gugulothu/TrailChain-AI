import { ExcelReader } from '../utils/excel-reader';
import * as path from 'path';

async function analyzeData() {
  console.log("📊 Analyzing Clinical Trial Data...\n");

  // Path to Study 1 data
  const dataPath = path.join(__dirname, '../../Data/Data for problem Statement 1/NEST 2.0 Data files_Anonymized/QC Anonymized Study Files/Study 1_CPID_Input Files - Anonymization');
  
  const files = [
    'Study 1_CPID_EDC_Metrics_URSV2.0_14 NOV 2025_updated.xlsx',
    'Study 1_eSAE Dashboard_Standard DM_Safety Report_updated.xlsx',
    'Study 1_Visit Projection Tracker_14NOV2025_updated.xlsx'
  ];

  for (const file of files) {
    console.log(`\n${"=".repeat(60)}`);
    console.log(`📄 File: ${file}`);
    console.log("=".repeat(60));

    const filePath = path.join(dataPath, file);
    const fileInfo = ExcelReader.getFileInfo(filePath);

    if (!fileInfo.exists) {
      console.log("❌ File not found!");
      continue;
    }

    console.log(`✅ File exists (${(fileInfo.size! / 1024).toFixed(2)} KB)`);

    try {
      const sheets = ExcelReader.getAllSheets(filePath);
      console.log(`\n📑 Sheets found: ${Object.keys(sheets).length}`);

      for (const [sheetName, data] of Object.entries(sheets)) {
        console.log(`\n  📋 Sheet: "${sheetName}"`);
        console.log(`     Rows: ${data.length}`);

        if (data.length > 0) {
          console.log(`     Columns: ${Object.keys(data[0]).length}`);
          console.log(`     Sample columns:`, Object.keys(data[0]).slice(0, 5));
          
          // Show first row as sample
          console.log(`\n     Sample data (first row):`);
          const firstRow = data[0];
          Object.entries(firstRow).slice(0, 3).forEach(([key, value]) => {
            console.log(`       ${key}: ${value}`);
          });
        }
      }
    } catch (error) {
      console.error(`❌ Error reading file:`, error);
    }
  }

  console.log(`\n${"=".repeat(60)}`);
  console.log("✅ Data analysis complete!");
}

analyzeData().catch(console.error);
