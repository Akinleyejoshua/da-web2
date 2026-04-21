import * as dfd from 'danfojs';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';

export const parseCSV = (file: File): Promise<any[]> => {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: true,
      complete: (results) => resolve(results.data),
      error: (error) => reject(error),
    });
  });
};

export const parseExcel = (file: File): Promise<Record<string, any[]>> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const data = new Uint8Array(e.target?.result as ArrayBuffer);
      const workbook = XLSX.read(data, { type: 'array' });
      const result: Record<string, any[]> = {};
      workbook.SheetNames.forEach((sheetName) => {
        result[sheetName] = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);
      });
      resolve(result);
    };
    reader.onerror = (error) => reject(error);
    reader.readAsArrayBuffer(file);
  });
};

export const transformData = (data: any[], operation: 'remove-nulls' | 'remove-duplicates' | 'sum-column' | 'rename-column', options?: any) => {
  const df = new dfd.DataFrame(data);
  
  switch (operation) {
    case 'remove-nulls':
      return df.dropNa({ axis: 0 }).values as any[];
    case 'remove-duplicates':
      return df.dropDuplicates().values as any[];
    case 'sum-column':
      if (options?.column) {
        return df[options.column].sum();
      }
      return data;
    case 'rename-column':
      if (options?.oldName && options?.newName) {
        return df.rename({ [options.oldName]: options.newName }).values as any[];
      }
      return data;
    default:
      return data;
  }
};
