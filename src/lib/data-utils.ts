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

export const transformData = (data: any[], operation: 'remove-nulls' | 'remove-duplicates' | 'trim-whitespace' | 'sum-column' | 'rename-column', options?: any) => {
  if (!data || data.length === 0) return data;
  const df = new dfd.DataFrame(data);
  
  switch (operation) {
    case 'remove-nulls': {
      const cleanedDf = df.dropNa({ axis: 0 });
      const json = cleanedDf.toJSON();
      return Array.isArray(json) ? json : (typeof json === 'string' ? JSON.parse(json) : json);
    }
    case 'remove-duplicates': {
      const dedupedDf = df.dropDuplicates();
      const dedupedJson = dedupedDf.toJSON();
      return Array.isArray(dedupedJson) ? dedupedJson : (typeof dedupedJson === 'string' ? JSON.parse(dedupedJson) : dedupedJson);
    }
    case 'trim-whitespace':
      // Trim whitespace from all string columns
      const trimmedData = data.map(row => {
        const newRow = { ...row };
        Object.keys(newRow).forEach(key => {
          if (typeof newRow[key] === 'string') {
            newRow[key] = newRow[key].trim();
          }
        });
        return newRow;
      });
      return trimmedData;
    case 'sum-column':
      if (options?.column) {
        try {
          const series = df[options.column];
          if (series) return series.sum();
          return 0;
        } catch (e) {
          console.error('Sum transformation failed:', e);
          return 0;
        }
      }
      return data;
    case 'rename-column': {
      if (options?.oldName && options?.newName) {
        const renamedDf = df.rename({ [options.oldName]: options.newName });
        const renamedJson = renamedDf.toJSON();
        return Array.isArray(renamedJson) ? renamedJson : (typeof renamedJson === 'string' ? JSON.parse(renamedJson) : renamedJson);
      }
      return data;
    }
    default:
      return data;
  }
};
