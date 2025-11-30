/**
 * Determine data type based on system field key
 * @param {string} fieldKey - The system field key
 * @returns {string} Data type (double, boolean, or string)
 */
export const getDataType = (fieldKey) => {
  const fieldKeyLower = fieldKey.toLowerCase();
  if (fieldKeyLower.includes("price") || fieldKeyLower.includes("cost")) {
    return "double";
  }
  if (
    fieldKeyLower.includes("available") ||
    fieldKeyLower.includes("active") ||
    fieldKeyLower.includes("enabled")
  ) {
    return "boolean";
  }
  return "string";
};

/**
 * Create JSON configuration from field mappings
 * @param {Object} mappings - Field mappings from CSV columns to system fields
 * @returns {Object} JSON configuration object
 */
export const createJsonConfig = (mappings) => {
  const columns = {};
  let categoryColumn = null;

  // Map system fields to CSV columns
  Object.entries(mappings).forEach(([systemField, csvColumn]) => {
    if (csvColumn && csvColumn.trim() !== "") {
      columns[csvColumn] = {
        target: systemField,
        dtype: getDataType(systemField),
      };

      // Identify category column
      if (systemField === "category" || systemField === "product_category") {
        categoryColumn = csvColumn;
      }
    }
  });

  return {
    dataset: "product",
    columns: columns,
    category_column: categoryColumn || null,
  };
};

