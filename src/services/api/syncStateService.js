import axiosInstance from "./axiosConfig";

/**
 * Get current sync state for a client
 * @param {string} clientName - Client name
 * @returns {Promise} - Response with sync state data
 */
export const getSyncState = async (clientName) => {
  const response = await axiosInstance.get("/admin/sync-state", {
    params: { clientName },
  });
  return response.data;
};

/**
 * Save or update sync state
 * @param {Object} syncStateData - Sync state data
 * @param {string} syncStateData.clientName - Client name
 * @param {number} syncStateData.currentStep - Current step (1-3)
 * @param {string} syncStateData.status - Status (in_progress, completed, failed, pending)
 * @param {Object} syncStateData.csvFile - CSV file info
 * @param {Object} syncStateData.fieldMappings - Field mappings
 * @param {string} syncStateData.pipelineStatus - Pipeline status
 * @param {string[]} syncStateData.selectedCategories - Selected categories
 * @returns {Promise} - Response with saved sync state
 */
export const saveSyncState = async (syncStateData) => {
  const response = await axiosInstance.post(
    "/admin/sync-state",
    syncStateData
  );
  return response.data;
};

/**
 * Mark sync as completed
 * @param {string} clientName - Client name
 * @returns {Promise} - Response with updated sync state
 */
export const completeSync = async (clientName) => {
  const response = await axiosInstance.post(
    "/admin/sync-state/complete",
    { clientName }
  );
  return response.data;
};

/**
 * Reset sync state
 * @param {string} clientName - Client name
 * @returns {Promise} - Response with reset sync state
 */
export const resetSyncState = async (clientName) => {
  const response = await axiosInstance.post(
    "/admin/sync-state/reset",
    { clientName }
  );
  return response.data;
};

