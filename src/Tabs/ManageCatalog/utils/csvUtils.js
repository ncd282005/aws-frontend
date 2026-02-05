import Papa from "papaparse";

/**
 * Parse a CSV file and extract columns and first row data
 * @param {File} file - The CSV file to parse
 * @returns {Promise<{columns: Array, firstRowData: Object}>}
 */
export const parseCSVFile = (file) => {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        if (results.errors.length > 0) {
          console.error("CSV parsing errors:", results.errors);
          reject(new Error("Error parsing CSV file. Please check the file format."));
          return;
        }

        // Extract column headers from the first row
        const headers = results.meta.fields || [];
        const columns = headers.map((header) => ({
          value: header,
          label: header,
        }));

        // Extract first row data (excluding header)
        const firstRowData = results.data.length > 0 ? results.data[0] : {};

        resolve({ columns, firstRowData });
      },
      error: (error) => {
        console.error("CSV parsing error:", error);
        reject(new Error("Error reading CSV file. Please make sure it's a valid CSV file."));
      },
    });
  });
};

/**
 * Format file size to human-readable format
 * @param {number} size - File size in bytes
 * @returns {string} Formatted file size
 */
export const formatFileSize = (size) => {
  if (size < 1024) {
    return `${size} B`;
  }
  if (size < 1024 * 1024) {
    return `${(size / 1024).toFixed(2)} KB`;
  }
  if (size < 1024 * 1024 * 1024) {
    return `${(size / (1024 * 1024)).toFixed(2)} MB`;
  }
  return `${(size / (1024 * 1024 * 1024)).toFixed(2)} GB`;
};

