import PropTypes from "prop-types";

const noop = () => {};

export default function CatalogTable({
  columns,
  data,
  selectable = false,
  selectAllChecked = false,
  onSelectAllChange = noop,
  onRowSelect = noop,
  isRowSelected = () => false,
  getRowId = (_row, index) => index,
  emptyState = "No records found.",
  className = "",
  tableClassName = "",
}) {
  const hasRows = Array.isArray(data) && data.length > 0;

  if (!hasRows) {
    return (
      <div
        className={`bg-white rounded-2xl border border-gray-200 shadow-sm ${className}`}
      >
        <p className="text-sm text-gray-500 px-6 py-8 text-center">
          {emptyState}
        </p>
      </div>
    );
  }

  return (
    <div
      className={`bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm ${className}`}
    >
      <table className={`w-full ${tableClassName}`}>
        <thead>
          <tr className="bg-gray-50 text-left text-gray-600 text-sm font-medium">
            {selectable && (
              <th className="px-6 py-4 w-12">
                <input
                  type="checkbox"
                  className="h-4 w-4 text-blue-600 rounded border-gray-300"
                  checked={selectAllChecked}
                  onChange={(event) => onSelectAllChange(event.target.checked)}
                  aria-label="Select all rows"
                />
              </th>
            )}
            {columns.map((column) => (
              <th key={column.key || column.header} className="px-6 py-4">
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-100">
          {data.map((row, rowIndex) => {
            const rowId = getRowId(row, rowIndex);
            const checked = selectable ? !!isRowSelected(row, rowIndex) : false;

            return (
              <tr key={rowId}>
                {selectable && (
                  <td className="px-6 py-4">
                    <input
                      type="checkbox"
                      className="h-4 w-4 text-blue-600 rounded border-gray-300"
                      checked={checked}
                      onChange={(event) =>
                        onRowSelect(row, rowIndex, event.target.checked)
                      }
                      aria-label={`Select ${rowLabel(row) || "row"}`}
                    />
                  </td>
                )}
                {columns.map((column) => (
                  <td
                    key={`${rowId}-${column.key || column.header}`}
                    className="px-6 py-4 text-gray-800"
                  >
                    {column.render
                      ? column.render(row, rowIndex)
                      : row[column.key]}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

const rowLabel = (row) => {
  if (row?.productName) return row.productName;
  if (row?.category) return row.category;
  if (row?.id) return row.id;
  return "";
};

CatalogTable.propTypes = {
  columns: PropTypes.arrayOf(
    PropTypes.shape({
      key: PropTypes.string,
      header: PropTypes.node.isRequired,
      render: PropTypes.func,
    })
  ).isRequired,
  data: PropTypes.arrayOf(PropTypes.object),
  selectable: PropTypes.bool,
  selectAllChecked: PropTypes.bool,
  onSelectAllChange: PropTypes.func,
  onRowSelect: PropTypes.func,
  isRowSelected: PropTypes.func,
  getRowId: PropTypes.func,
  emptyState: PropTypes.node,
  className: PropTypes.string,
  tableClassName: PropTypes.string,
};

