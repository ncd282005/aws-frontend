import { useMemo, useState, useEffect, useRef } from "react";
import PropTypes from "prop-types";
import DataGrid from "./DataGrid";

const noop = () => {};

/**
 * CatalogTable - A table component that uses MUI DataGrid internally
 * Maintains backward compatibility with the original API
 */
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
  loading = false,
  pageSize,
  pageSizeOptions,
  pagination = true,
}) {
  // Convert columns from old format to MUI DataGrid format
  const muiColumns = useMemo(() => {
    return columns.map((column) => {
      const muiColumn = {
        field: column.key || String(column.header || ""),
        headerName: typeof column.header === "string" ? column.header : String(column.header),
        sortable: column.sortable !== false,
        filterable: column.filterable !== false,
      };

      // Handle width - convert percentage strings to numbers or use as flex
      if (column.width) {
        if (typeof column.width === "string" && column.width.includes("%")) {
          // Convert percentage to flex
          const percentage = parseFloat(column.width) / 100;
          muiColumn.flex = percentage;
        } else if (typeof column.width === "number") {
          muiColumn.width = column.width;
        } else {
          // Try to parse as number
          const parsed = parseInt(column.width);
          if (!isNaN(parsed)) {
            muiColumn.width = parsed;
          }
        }
      }

      // Convert render function to renderCell
      if (column.render) {
        muiColumn.renderCell = (params) => {
          // Call the original render function with the row and rowIndex
          // We need to find the row index from the data array
          const rowIndex = data.findIndex(
            (row) => getRowId(row, data.indexOf(row)) === params.id
          );
          return column.render(params.row, rowIndex >= 0 ? rowIndex : 0);
        };
      }

      return muiColumn;
    });
  }, [columns, data, getRowId]);

  // Convert data to include id field required by MUI DataGrid
  const rowsWithId = useMemo(() => {
    return data.map((row, index) => ({
      ...row,
      id: getRowId(row, index),
    }));
  }, [data, getRowId]);

  // Handle row selection
  const [selectedRows, setSelectedRows] = useState([]);
  const isInternalSelectionRef = useRef(false);

  // Update selected rows based on isRowSelected function (for external selection state)
  useEffect(() => {
    if (!selectable || isInternalSelectionRef.current) {
      return;
    }

    const selected = rowsWithId
      .map((row, index) => {
        const originalRow = data[index];
        return isRowSelected(originalRow, index) ? row.id : null;
      })
      .filter((id) => id !== null);

    setSelectedRows(selected);
  }, [data, rowsWithId, isRowSelected, selectable]);

  // Handle selectAllChecked prop changes
  useEffect(() => {
    if (!selectable || isInternalSelectionRef.current) {
      return;
    }

    if (selectAllChecked && rowsWithId.length > 0) {
      const allRowIds = rowsWithId.map((row) => row.id);
      if (selectedRows.length !== allRowIds.length) {
        setSelectedRows(allRowIds);
      }
    } else if (!selectAllChecked && selectedRows.length > 0 && selectedRows.length === rowsWithId.length) {
      setSelectedRows([]);
    }
  }, [selectAllChecked, selectable, rowsWithId.length, selectedRows.length]);

  // Handle selection changes from DataGrid
  const handleSelectionChange = (newSelection) => {
    isInternalSelectionRef.current = true;
    setSelectedRows(newSelection);

    // Check if all rows are selected
    const allSelected = newSelection.length === rowsWithId.length && rowsWithId.length > 0;
    
    // Update selectAllChecked state if needed
    if (allSelected !== selectAllChecked && onSelectAllChange) {
      onSelectAllChange(allSelected);
    }

    // Find the rows that were toggled
    const previousSelectedSet = new Set(selectedRows);
    const newSelectedSet = new Set(newSelection);

    // Find added or removed rows
    const addedRows = newSelection.filter((id) => !previousSelectedSet.has(id));
    const removedRows = selectedRows.filter((id) => !newSelectedSet.has(id));

    // Call onRowSelect for changed rows
    const changedRowIds = [...addedRows, ...removedRows];
    changedRowIds.forEach((rowId) => {
      const rowIndex = rowsWithId.findIndex((row) => row.id === rowId);
      if (rowIndex >= 0) {
        const originalRow = data[rowIndex];
        const isSelected = newSelectedSet.has(rowId);
        onRowSelect(originalRow, rowIndex, isSelected);
      }
    });

    // Reset the internal flag after processing
    isInternalSelectionRef.current = false;
  };

  // Render header if it's a React node (not just a string)
  const headerNodes = useMemo(() => {
    const nodes = {};
    columns.forEach((col, index) => {
      if (typeof col.header !== "string" && col.header) {
        nodes[col.key || index] = col.header;
      }
    });
    return nodes;
  }, [columns]);

  // Update columns to use header nodes where needed
  const finalColumns = useMemo(() => {
    return muiColumns.map((col, index) => {
      const originalCol = columns[index];
      if (headerNodes[originalCol.key || index]) {
        return {
          ...col,
          renderHeader: () => headerNodes[originalCol.key || index],
          width: 350,
        };
      }
      return col;
    });
  }, [muiColumns, columns, headerNodes]);

  // Determine if we should show empty state
  const hasRows = Array.isArray(data) && data.length > 0;

  if (!hasRows && !loading) {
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
    <div className={className}>
      <DataGrid
        rows={rowsWithId}
        columns={finalColumns}
        loading={loading}
        pageSize={pageSize || (hasRows && !pagination ? rowsWithId.length : 10)}
        pageSizeOptions={pageSizeOptions || [10, 25, 50, 100]}
        pagination={pagination && hasRows}
        checkboxSelection={selectable}
        rowSelectionModel={selectedRows}
        onRowSelectionModelChange={handleSelectionChange}
        emptyStateMessage={typeof emptyState === "string" ? emptyState : "No records found."}
        disableColumnFilter
        disableColumnMenu={false}
        sx={{
          "& .MuiDataGrid-root": {
            border: "none",
          },
        }}
      />
    </div>
  );
}

CatalogTable.propTypes = {
  columns: PropTypes.arrayOf(
    PropTypes.shape({
      key: PropTypes.string,
      header: PropTypes.node.isRequired,
      render: PropTypes.func,
      width: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
      sortable: PropTypes.bool,
      filterable: PropTypes.bool,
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
  loading: PropTypes.bool,
  pageSize: PropTypes.number,
  pageSizeOptions: PropTypes.arrayOf(PropTypes.number),
  pagination: PropTypes.bool,
};
