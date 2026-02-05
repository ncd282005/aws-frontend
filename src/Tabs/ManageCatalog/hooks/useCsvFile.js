import { useState, useCallback } from "react";
import { parseCSVFile } from "../utils/csvUtils";

export const useCsvFile = () => {
  const [csvFile, setCsvFile] = useState(null);
  const [csvColumns, setCsvColumns] = useState([]);
  const [csvFirstRowData, setCsvFirstRowData] = useState({});

  const handleParseCsv = useCallback(async (file) => {
    try {
      const { columns, firstRowData } = await parseCSVFile(file);
      setCsvColumns(columns);
      setCsvFirstRowData(firstRowData);
      setCsvFile(file);
    } catch (error) {
      alert(error.message);
      throw error;
    }
  }, []);

  const clearCsvFile = useCallback(() => {
    setCsvFile(null);
    setCsvColumns([]);
    setCsvFirstRowData({});
  }, []);

  return {
    csvFile,
    csvColumns,
    csvFirstRowData,
    setCsvFile,
    handleParseCsv,
    clearCsvFile,
  };
};

