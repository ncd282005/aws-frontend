import axiosInstance from "./axiosConfig";

/**
 * Upload CSV file to S3
 * @param {File} file - CSV file to upload
 * @returns {Promise} - Response with S3 URL and file details
 */
export const uploadCsvToS3 = async (file) => {
  const formData = new FormData();
  formData.append("csvFile", file);

  const response = await axiosInstance.post("/admin/upload-csv", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
    // Explicitly skip auth token for this endpoint
    skipAuth: true,
  });

  return response.data;
};

/**
 * Upload JSON configuration to S3
 * @param {Object} jsonConfig - JSON configuration object
 * @param {String} fileName - Name of the JSON file
 * @param {String} uploadDate - Upload date in YYYY-MM-DD format
 * @returns {Promise} - Response with S3 URL and file details
 */
export const uploadJsonConfig = async (jsonConfig, fileName, uploadDate) => {
  const response = await axiosInstance.post(
    "/admin/upload-json-config",
    {
      jsonConfig,
      fileName,
      uploadDate,
    },
    {
      headers: {
        "Content-Type": "application/json",
      },
      // Explicitly skip auth token for this endpoint
      skipAuth: true,
    }
  );

  return response.data;
};

/**
 * Get CSV upload history (if needed in future)
 * @returns {Promise} - Response with upload history
 */
export const getCsvUploadHistory = async () => {
  const response = await axiosInstance.get("/admin/csv-uploads");
  return response.data;
};

export const fetchSyncErrors = async () => {
  const response = await axiosInstance.get("/admin/sync-errors", {
    skipAuth: true,
  });
  return response.data;
};

export const fetchPipelineStatus = async (clientName = "gardenia") => {
  const response = await axiosInstance.get("/admin/pipeline-status", {
    params: { clientName },
    skipAuth: true,
  });
  return response.data;
};

export const fetchProcessedProductsSummary = async (
  clientName = "gardenia"
) => {
  const response = await axiosInstance.get("/admin/processed-products", {
    params: { clientName },
    skipAuth: true,
  });
  return response.data;
};

export const fetchProcessedCategoryDetails = async (
  categories = [],
  clientName = "gardenia"
) => {
  const response = await axiosInstance.post(
    "/admin/processed-products/details",
    { categories, clientName },
    { skipAuth: true }
  );
  return response.data;
};

/**
 * Run r1.sh and r2.sh scripts with selected categories
 * @param {string} clientName - Client name (e.g., "gardenia")
 * @param {string[]} categories - Array of selected category names
 * @returns {Promise} - Response with script execution results
 */
export const runScripts = async (clientName = "gardenia", categories = []) => {
  const response = await axiosInstance.post(
    "/admin/run-scripts",
    { clientName, categories },
    {
      skipAuth: true,
      timeout: 3600000, // 1 hour timeout to match backend
    }
  );
  return response.data;
};

