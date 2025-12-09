import * as XLSX from 'xlsx';
import * as fs from 'fs';

export class ExcelReader {
  static readFile(filePath: string): any[] {
    try {
      const workbook = XLSX.readFile(filePath);
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      return XLSX.utils.sheet_to_json(worksheet);
    } catch (error) {
      console.error(`Error reading Excel file: ${filePath}`, error);
      return [];
    }
  }

  static getAllSheets(filePath: string): Record<string, any[]> {
    try {
      const workbook = XLSX.readFile(filePath);
      const sheets: Record<string, any[]> = {};
      
      workbook.SheetNames.forEach(sheetName => {
        const worksheet = workbook.Sheets[sheetName];
        sheets[sheetName] = XLSX.utils.sheet_to_json(worksheet);
      });
      
      return sheets;
    } catch (error) {
      console.error(`Error reading Excel file: ${filePath}`, error);
      return {};
    }
  }

  static getFileInfo(filePath: string): { exists: boolean; size?: number } {
    try {
      const stats = fs.statSync(filePath);
      return { exists: true, size: stats.size };
    } catch {
      return { exists: false };
    }
  }
}
