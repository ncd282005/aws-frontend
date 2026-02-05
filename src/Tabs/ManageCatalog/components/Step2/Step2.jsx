import { useState, useEffect } from "react";
import Select from "../../../../components/ui/Select";

// Helper function to determine data type based on system field key
const getDataType = (fieldKey) => {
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

export default function Step2({
  csvColumns = [],
  csvFirstRowData = {},
  onFieldMappingsChange,
}) {
  // Initialize field mappings with the new format: { fieldKey: { target: "", dtype: "string" } }
  const [fieldMappings, setFieldMappings] = useState({
    handle: { target: "", dtype: "string" },
    tags: { target: "", dtype: "string" },
    url: { target: "", dtype: "string" },
    price: { target: "", dtype: "double" },
    title: { target: "", dtype: "string" },
    product_category: { target: "", dtype: "string" },
  });

  const systemFields = [
    { key: "handle", label: "Product ID" },
    { key: "title", label: "Product Name" },
    { key: "tags", label: "Tags" },
    { key: "product_category", label: "Product Category" },
    { key: "body_html", label: "Description" },
    { key: "vendor", label: "Vendor" },
    { key: "product_type", label: "Product Type" },
    { key: "variant_title", label: "Variant Title" },
    { key: "price", label: "Price" },
    { key: "compare_at_price", label: "Compare At Price" },
    { key: "available", label: "Available" },
    { key: "seo_description", label: "SEO Description" },
  ];

  // Use dynamic CSV columns passed from parent component
  // If no columns are provided, show a default message
  const displayColumns =
    csvColumns.length > 0
      ? csvColumns
      : [{ value: "", label: "No CSV file uploaded" }];

  const sampleData = {
    handle: "101",
    tags: "tag1, tag2",
    url: "https://example.com/shoe-101",
    price: "99.99",
    title: "shoe",
    product_category: "Footwear",
  };

  // Function to handle field mapping changes
  const handleFieldMappingChange = (fieldKey, selectedColumn) => {
    setFieldMappings((prev) => {
      const updated = {
        ...prev,
        [fieldKey]: {
          target: selectedColumn || "",
          dtype: getDataType(fieldKey),
        },
      };
      // Notify parent component of changes
      if (onFieldMappingsChange) {
        onFieldMappingsChange(updated);
      }
      return updated;
    });
  };

  // Auto-fill field mappings when CSV columns are available
  useEffect(() => {
    if (csvColumns.length === 0) {
      return;
    }

    // Create a map of CSV column values (normalized to lowercase) to their original values
    const csvColumnMap = new Map();
    csvColumns.forEach((col) => {
      if (col.value) {
        const normalizedKey = col.value.toLowerCase().trim();
        csvColumnMap.set(normalizedKey, col.value);
      }
    });

    // Auto-fill mappings for system fields that match CSV columns
    setFieldMappings((prev) => {
      const updated = { ...prev };
      let hasChanges = false;

      systemFields.forEach((field) => {
        // Only auto-fill if not already mapped
        if (!updated[field.key]?.target) {
          // Normalize system field key for comparison
          const normalizedFieldKey = field.key.toLowerCase().trim();
          
          // Check for exact match (case-insensitive)
          if (csvColumnMap.has(normalizedFieldKey)) {
            const matchedColumn = csvColumnMap.get(normalizedFieldKey);
            updated[field.key] = {
              target: matchedColumn,
              dtype: getDataType(field.key),
            };
            hasChanges = true;
          }
        }
      });

      // Only update if there were changes
      if (hasChanges) {
        // Notify parent component of auto-filled mappings
        if (onFieldMappingsChange) {
          onFieldMappingsChange(updated);
        }
        return updated;
      }

      return prev;
    });
  }, [csvColumns]); // Run when CSV columns change

  // Notify parent on initial mount
  useEffect(() => {
    if (onFieldMappingsChange) {
      onFieldMappingsChange(fieldMappings);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Function to get the first row data for a mapped field
  const getFirstRowDataForField = (fieldKey) => {
    const mapping = fieldMappings[fieldKey];
    const mappedColumn = mapping?.target;
    if (mappedColumn && csvFirstRowData[mappedColumn] !== undefined) {
      return csvFirstRowData[mappedColumn];
    }
    return sampleData[fieldKey] || ""; // Fallback to sample data
  };

  return (
    <div className="space-y-4">
      {csvColumns.length === 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <p className="text-yellow-800 text-sm">
            Please upload a CSV file in the previous step to see column
            mappings.
          </p>
        </div>
      )}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <table className="w-full table-fixed">
          <thead>
            <tr className="bg-[#F7F9FE]">
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-800 w-[20%] min-w-[180px] max-w-[220px]">
                Fields in System
              </th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-800 w-[25%] min-w-[200px] max-w-[280px]">
                Columns in File (CSV)
              </th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-800 w-[20%] min-w-[180px] max-w-[240px]"></th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-800 w-[35%] min-w-[250px] max-w-[400px]">
                Columns Row Data
              </th>
            </tr>
          </thead>
          <tbody>
            {systemFields.map((field) => (
              <tr key={field.key} className="border-b border-gray-200">
                {/* System Field */}
                <td className="px-6 py-4 w-[20%] min-w-[180px] max-w-[220px]">
                  <span className="text-gray-700 font-medium">
                    {field.label}
                  </span>
                </td>
                {/* CSV Column Mapping */}
                <td className="px-6 py-4 w-[25%] min-w-[200px] max-w-[280px]">
                  <div className="space-y-2">
                    <Select
                      value={fieldMappings[field.key]?.target || ""}
                      onChange={(selectedValue) =>
                        handleFieldMappingChange(field.key, selectedValue)
                      }
                      options={displayColumns}
                      className="w-full"
                      disabled={csvColumns.length === 0}
                      menuPortalTarget={document.body}
                    />
                  </div>
                </td>
                <td className="px-6 py-4 w-[20%] min-w-[180px] max-w-[240px]">
                  <input
                    placeholder="Replace Empty Values"
                    type="text"
                    className="w-full h-[38px] border border-[#0000007D] rounded-md px-2 py-1 text-center text-sm"
                  />
                </td>

                {/* First Row Data */}
                <td className="px-6 py-4 w-[35%] min-w-[250px] max-w-[400px]">
                  <span className="text-gray-700 break-words">
                    {getFirstRowDataForField(field.key)}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

