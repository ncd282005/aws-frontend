import axiosInstance from "./axiosConfig";

/**
 * Upload CSV file to S3
 * @param {File} file - CSV file to upload
 * @param {string} s3BucketName - S3 bucket name for the client
 * @returns {Promise} - Response with S3 URL and file details
 */
export const uploadCsvToS3 = async (file, s3BucketName) => {
  const formData = new FormData();
  formData.append("csvFile", file);

  const response = await axiosInstance.post(`/admin/upload-csv?clientName=${s3BucketName}`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data;
};

/**
 * Upload JSON configuration to S3
 * @param {Object} jsonConfig - JSON configuration object
 * @param {String} fileName - Name of the JSON file
 * @param {String} uploadDate - Upload date in YYYY-MM-DD format
 * @param {string} s3BucketName - S3 bucket name for the client
 * @returns {Promise} - Response with S3 URL and file details
 */
export const uploadJsonConfig = async (jsonConfig, fileName, uploadDate, s3BucketName) => {
  const response = await axiosInstance.post(
    `/admin/upload-json-config?clientName=${s3BucketName}`,
    {
      jsonConfig,
      fileName,
      uploadDate,
    },
    {
      headers: {
        "Content-Type": "application/json",
      },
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

export const fetchSyncErrors = async (clientName) => {
  const response = await axiosInstance.get(`/admin/sync-errors?clientName=${clientName}`);
  return response.data;
};

export const fetchPipelineStatus = async (clientName) => {
  const response = await axiosInstance.get("/admin/pipeline-status", {
    params: { clientName },
  });
  return response.data;
};

export const fetchProcessedProductsSummary = async (
  clientName
) => {
  const response = await axiosInstance.get("/admin/processed-products", {
    params: { clientName },
  });
  return response.data;
};

export const fetchProcessedCategoryDetails = async (
  categories = [],
  clientName
) => {
  const response = await axiosInstance.post(
    "/admin/processed-products/details",
    { categories, clientName }
  );
  return response.data;
};

/**
 * Run r1.sh and r2.sh scripts with selected categories
 * @param {string} clientName - Client name (e.g., "gardenia")
 * @param {string[]} categories - Array of selected category names
 * @returns {Promise} - Response with script execution results
 */
export const runScripts = async (clientName, categories = []) => {
  const response = await axiosInstance.post(
    "/admin/run-scripts",
    { clientName, categories },
    {
      timeout: 10000000, // 10 hour timeout to match backend
    }
  );
  return response.data;
};

/**
 * Get all products from gardenia S3 bucket
 * @returns {Promise} - Response with products data
 */
export const fetchGardeniaProducts = async (clientName) => {
  const response = await axiosInstance.get(`/admin/gardenia-products?clientName=${clientName}`);
  return response.data;
};

/**
 * Toggle product status (activate/deactivate) and trigger vector upsert script
 * @param {string} productId - Product ID to toggle
 * @param {string} status - New status ("ACTIVE" or "IN ACTIVE")
 * @param {string} category - Product category
 * @param {string[]} activeProductIds - Array of all active product IDs for this category
 * @param {Object} categoryConfig - Category S3 paths configuration
 * @returns {Promise} - Response with execution results
 */
export const toggleProductStatus = async (
  productId,
  status,
  category,
  activeProductIds,
  categoryConfig
) => {
  const response = await axiosInstance.post(
    "/admin/toggle-product-status",
    {
      productId,
      status,
      category,
      activeProductIds,
      categoryConfig,
    },
    {
      timeout: 10000000, // 10 hour timeout to match backend
    }
  );
  return response.data;
};

/**
 * Get questionnaire data for a category (nudge quality results)
 * @param {string} clientName - Client name
 * @param {string} category - Category name
 * @returns {Promise} - Response with questionnaire data
 */
export const getNudgeQualityData = async (clientName, category) => {
  const response = await axiosInstance.get(
    "/admin/nudge-quality/questionnaire",
    {
      params: { clientName, category },
    }
  );
  return response.data;
};

/**
 * Get active product IDs by running activeproduct.sh script
 * @param {string} index - Index parameter (e.g., "test")
 * @returns {Promise} - Response with active product IDs
 */
export const getActiveProducts = async (index) => {
  const response = await axiosInstance.get("/admin/active-products", {
    params: { index },
    timeout: 300000, // 5 minutes timeout to match backend
  });
  return response.data;
};

