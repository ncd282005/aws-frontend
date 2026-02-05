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
 * @param {Object} mappings - Field mappings in format: { systemField: { target: "csvColumn", dtype: "string" } }
 * @returns {Object} JSON configuration object
 */
export const createJsonConfig = (mappings) => {
  const columns = {};
  let categoryColumn = null;

  // Map system fields to CSV columns
  // New format: { "handle": { "target": "prod_handle", "dtype": "string" } }
  // Convert to backend format: { "prod_handle": { "target": "handle", "dtype": "string" } }
  Object.entries(mappings).forEach(([systemField, mappingObj]) => {
    // Handle both old format (string) and new format (object with target and dtype)
    const csvColumn = typeof mappingObj === "string" 
      ? mappingObj 
      : mappingObj?.target;
    const dtype = typeof mappingObj === "string"
      ? getDataType(systemField)
      : mappingObj?.dtype || getDataType(systemField);

    if (csvColumn && csvColumn.trim() !== "") {
      columns[csvColumn] = {
        target: systemField,
        dtype: dtype,
      };

      // Identify category column
      if (systemField === "category" || systemField === "product_category") {
        categoryColumn = csvColumn;
      }
    }
  });

  // const testJsonConfig = {
  //   "dataset": "product",
  //   "columns": {
  //     "Product_category": { "target": "product_category", "dtype": "string" },
  //     "Product Title": { "target": "title", "dtype": "string" },
  //     "Tags": { "target": "tags", "dtype": "string" },
  //     "Product Handle": { "target": "handle", "dtype": "string" },
  //     "Full Description": { "target": "body_html", "dtype": "string" },
  //     "Vendor": { "target": "vendor", "dtype": "string" },
  //     "Product Type": { "target": "product_type", "dtype": "string" },
  //     "Variant Title": { "target": "variant_title", "dtype": "string" },
  //     "Price (Rs)": { "target": "price", "dtype": "double" },
  //     "Compare At Price (Rs)": { "target": "compare_at_price", "dtype": "double" },
  //     "Available": { "target": "available", "dtype": "boolean" },
  //     "seo_description": { "target": "seo_description", "dtype": "string" }
  //   },
  //   "category_column": "product_category"
  // }

  // return testJsonConfig;

  return {
    dataset: "product",
    columns: columns,
    category_column: categoryColumn || null,
  };
};

