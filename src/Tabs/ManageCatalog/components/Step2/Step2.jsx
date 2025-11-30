import { useState, useEffect } from "react";
import Select from "../../../../components/ui/Select";

export default function Step2({
  csvColumns = [],
  csvFirstRowData = {},
  onFieldMappingsChange,
}) {
  const [fieldMappings, setFieldMappings] = useState({
    productId: "Product ID",
    productName: "Product Name",
    category: "Category",
    url: "Url",
  });

  const systemFields = [
    { key: "productId", label: "Product ID" },
    { key: "productName", label: "Product Name" },
    { key: "category", label: "Category" },
    { key: "url", label: "Url" },
  ];

  // Use dynamic CSV columns passed from parent component
  // If no columns are provided, show a default message
  const displayColumns =
    csvColumns.length > 0
      ? csvColumns
      : [{ value: "", label: "No CSV file uploaded" }];

  const sampleData = {
    productId: "101",
    productName: "shoe",
    category: "Foot ware",
    url: "https://example.com/shoe-101",
  };

  // Function to handle field mapping changes
  const handleFieldMappingChange = (fieldKey, selectedColumn) => {
    setFieldMappings((prev) => {
      const updated = {
        ...prev,
        [fieldKey]: selectedColumn,
      };
      // Notify parent component of changes
      if (onFieldMappingsChange) {
        onFieldMappingsChange(updated);
      }
      return updated;
    });
  };

  // Notify parent on initial mount
  useEffect(() => {
    if (onFieldMappingsChange) {
      onFieldMappingsChange(fieldMappings);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Function to get the first row data for a mapped field
  const getFirstRowDataForField = (fieldKey) => {
    const mappedColumn = fieldMappings[fieldKey];
    if (mappedColumn && csvFirstRowData[mappedColumn] !== undefined) {
      return csvFirstRowData[mappedColumn];
    }
    return sampleData[fieldKey]; // Fallback to sample data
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
        <table className="w-full">
          <thead>
            <tr className="bg-[#F7F9FE]">
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-800">
                Fields in System
              </th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-800">
                Columns in File (CSV)
              </th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-800"></th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-800">
                Columns Row Data
              </th>
            </tr>
          </thead>
          <tbody>
            {systemFields.map((field) => (
              <tr key={field.key} className="border-b border-gray-200">
                {/* System Field */}
                <td className="px-6 py-4">
                  <span className="text-gray-700 font-medium">
                    {field.label}
                  </span>
                </td>
                {/* CSV Column Mapping */}
                <td className="px-6 py-4">
                  <div className="space-y-2">
                    <Select
                      value={fieldMappings[field.key]}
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
                <td className="px-6 py-4">
                  <input
                    placeholder="Replace Empty Values"
                    type="text"
                    className="w-full h-[38px] border border-[#0000007D] rounded-md px-2 py-1 text-center text-sm"
                  />
                </td>

                {/* First Row Data */}
                <td className="px-6 py-4">
                  <span className="text-gray-700">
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

