import axiosInstance from "./axiosConfig";

/**
 * Get theme configuration for a specific client
 * @param {string} clientName - Client name/identifier
 * @returns {Promise} - Response with theme configuration data
 */
export const getThemeConfig = async (clientName) => {
  if (!clientName) {
    throw new Error("Client name is required");
  }

  const response = await axiosInstance.get("/admin/theme-config", {
    params: { clientName },
  });
  return response.data;
};

/**
 * Save or update theme configuration for a specific client
 * @param {Object} themeData - Theme configuration object
 * @param {string} themeData.clientName - Client name/identifier
 * @param {string} themeData.nudgeTheme - Theme type (dark/light)
 * @param {string} themeData.cardTopLeftRadius - Top left border radius
 * @param {string} themeData.cardTopRightRadius - Top right border radius
 * @param {string} themeData.cardBottomLeftRadius - Bottom left border radius
 * @param {string} themeData.cardBottomRightRadius - Bottom right border radius
 * @param {string} themeData.fontFamily - Font family name
 * @param {string} themeData.faqFontSize - FAQ font size
 * @param {string} themeData.optionButtonFontSize - Option button font size
 * @returns {Promise} - Response with saved theme configuration data
 */
export const saveThemeConfig = async (themeData) => {
  if (!themeData.clientName) {
    throw new Error("Client name is required");
  }

  const response = await axiosInstance.post("/admin/theme-config", themeData);
  return response.data;
};

/**
 * Reset theme configuration to default values for a specific client
 * @param {string} clientName - Client name/identifier
 * @returns {Promise} - Response with reset theme configuration data
 */
export const resetThemeConfig = async (clientName) => {
  if (!clientName) {
    throw new Error("Client name is required");
  }

  const response = await axiosInstance.post("/admin/theme-config/reset", {
    clientName,
  });
  return response.data;
};
