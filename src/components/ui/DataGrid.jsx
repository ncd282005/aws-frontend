import React, { useMemo } from "react";
import PropTypes from "prop-types";
import { DataGrid as MuiDataGrid } from "@mui/x-data-grid";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import { Checkbox } from "@mui/material";

/**
 * Custom Checkbox Icon Component
 * Renders a rounded square checkbox matching the design
 */
function CustomCheckboxIcon(props) {
  const { checked, ...other } = props;
  return (
    <svg
      {...other}
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{
        transition: "all 0.2s ease",
      }}
    >
      <rect
        x="1"
        y="1"
        width="18"
        height="18"
        rx="4"
        fill={checked ? "#1994BE" : "white"}
        stroke={checked ? "#1994BE" : "#E2E2E2"}
        strokeWidth="2"
      />
      {checked && (
        <path
          d="M6 10L9 13L14 7"
          stroke="white"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}

/**
 * Custom NoRowsOverlay component
 */
function CustomNoRowsOverlay({ message = "No rows" }) {
  return (
    <div style={{ 
      display: "flex", 
      alignItems: "center", 
      justifyContent: "center", 
      height: "100%",
      padding: "48px 24px"
    }}>
      <div style={{ color: "#6b7280", fontSize: "14px" }}>{message}</div>
    </div>
  );
}

/**
 * Common DataGrid Component using @mui/x-data-grid
 * 
 * Styled to match the application's design system with:
 * - Gray header background (#f9fafb)
 * - Border colors matching existing tables
 * - Font family: Montserrat
 * - Custom pagination controls
 * 
 * @param {array} rows - Array of row data objects
 * @param {array} columns - Array of column definition objects (MUI DataGrid format)
 * @param {boolean} loading - Whether data is loading
 * @param {number} pageSize - Initial page size
 * @param {array} pageSizeOptions - Available page size options
 * @param {boolean} pagination - Whether to show pagination
 * @param {boolean} disableColumnFilter - Whether to disable column filtering
 * @param {boolean} disableColumnMenu - Whether to disable column menu
 * @param {boolean} checkboxSelection - Whether to show row selection checkboxes
 * @param {function} onRowSelectionModelChange - Callback when row selection changes
 * @param {array} rowSelectionModel - Selected row IDs
 * @param {function} onRowClick - Callback when a row is clicked
 * @param {string} emptyStateMessage - Message to display when no rows
 * @param {string} className - Additional CSS classes
 * @param {object} sx - Additional MUI sx styles
 * @param {object} props - Other MUI DataGrid props
 */
export default function DataGrid({
  rows = [],
  columns = [],
  loading = false,
  pageSize = 10,
  pageSizeOptions = [10, 25, 50, 100],
  pagination = true,
  disableColumnFilter = false,
  disableColumnMenu = false,
  checkboxSelection = false,
  onRowSelectionModelChange,
  rowSelectionModel = [],
  onRowClick,
  emptyStateMessage = "No rows",
  className = "",
  sx = {},
  autoHeight = false,
  ...props
}) {
  // Create custom theme matching the design system
  const theme = useMemo(() => {
    return createTheme({
      typography: {
        fontFamily: "'Source Sans Pro', 'Montserrat', system-ui, Avenir, Helvetica, Arial, sans-serif",
        fontSize: 18,
        fontWeight: 600,
      },
      palette: {
        primary: {
          main: "#188FB7",
        },
        text: {
          primary: "#374151", // gray-700
          secondary: "#6b7280", // gray-500
        },
        divider: "#e5e7eb", // gray-200
      },
      components: {
        MuiCheckbox: {
          defaultProps: {
            icon: <CustomCheckboxIcon checked={false} />,
            checkedIcon: <CustomCheckboxIcon checked={true} />,
          },
          styleOverrides: {
            root: {
              padding: "4px",
              "&:hover": {
                backgroundColor: "transparent",
                "& svg rect": {
                  stroke: "#1994BE",
                },
              },
            },
          },
        },
        MuiDataGrid: {
          styleOverrides: {
            root: {
              border: "1px solid #e5e7eb", // gray-200
              borderRadius: "12px", // rounded-xl
              backgroundColor: "white",
              overflow: "hidden", // Keep overflow hidden for rounded corners
              position: "relative", // Ensure proper stacking
              display: "flex",
              flexDirection: "column",
              "& .MuiDataGrid-main": {
                backgroundColor: "white",
                flex: "1 1 auto",
                display: "flex",
                flexDirection: "column",
                overflow: "visible", // Allow checkbox header to be visible
              },
              "& .MuiDataGrid-virtualScroller": {
                flex: "1 1 auto",
                overflowX: "auto",
                overflowY: "auto",
              },
              "& .MuiDataGrid-footerContainer": {
                borderTop: "1px solid #e5e7eb", // gray-200
                minHeight: "52px",
                borderBottomLeftRadius: "12px",
                borderBottomRightRadius: "12px",
                overflow: "hidden", // Footer needs overflow hidden for rounded corners
              },
              "& .MuiDataGrid-toolbarContainer": {
                padding: "8px 16px",
                borderBottom: "1px solid #e5e7eb", // gray-200
                borderTopLeftRadius: "12px",
                borderTopRightRadius: "12px",
                overflow: "hidden",
              },
            },
            columnHeaders: {
              backgroundColor: "#F7F9FE", // Common header background color
              borderBottom: "1px solid #e5e7eb", // gray-200
              borderTopLeftRadius: "12px",
              borderTopRightRadius: "12px",
              overflow: "visible", // Changed to visible to ensure checkbox header is not clipped
              "& .MuiDataGrid-columnHeader": {
                fontFamily: "'Source Sans Pro', sans-serif",
                fontSize: "18px",
                fontWeight: 600,
                fontStyle: "normal",
                lineHeight: "100%",
                letterSpacing: "0%",
                color: "#4b5563", // gray-600
                padding: "16px 24px !important",
                "&:focus": {
                  outline: "none",
                },
                "&:focus-within": {
                  outline: "none",
                },
              },
              // Ensure checkbox header column is always visible
              "& .MuiDataGrid-columnHeaderCheckbox": {
                position: "relative",
                zIndex: 1,
                visibility: "visible",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                minWidth: "52px",
                width: "52px",
                maxWidth: "52px",
                padding: "16px 8px !important", // Override general column header padding
                "& .MuiCheckbox-root": {
                  visibility: "visible",
                  opacity: 1,
                  display: "flex",
                },
              },
              "& .MuiDataGrid-columnHeaderTitle": {
                fontFamily: "'Source Sans Pro', sans-serif",
                fontWeight: 600,
                fontSize: "18px",
                fontStyle: "normal",
                lineHeight: "100%",
                letterSpacing: "0%",
              },
            },
            row: {
              "&:nth-of-type(even)": {
                backgroundColor: "white",
              },
              "&:hover": {
                backgroundColor: "#f9fafb", // gray-50
              },
              "&.Mui-selected": {
                backgroundColor: "#EFF6FF", // blue-50
                "&:hover": {
                  backgroundColor: "#DBEAFE", // blue-100
                },
              },
              "&.MuiDataGrid-row:hover": {
                backgroundColor: "#f9fafb", // gray-50
              },
            },
            cell: {
              padding: "16px 24px",
              fontFamily: "'Source Sans Pro', sans-serif",
              fontSize: "18px",
              fontWeight: 600,
              fontStyle: "normal",
              lineHeight: "100%",
              letterSpacing: "0%",
              color: "#374151", // gray-700
              borderBottom: "1px solid #f3f4f6", // gray-100
              "&:focus": {
                outline: "none",
              },
              "&:focus-within": {
                outline: "none",
              },
              // Checkbox cell specific styling
              "&.MuiDataGrid-cellCheckbox": {
                padding: "16px 8px !important", // Override general cell padding for checkbox column
                justifyContent: "center",
                display: "flex",
                alignItems: "center",
              },
            },
            footerContainer: {
              "& .MuiTablePagination-root": {
                fontSize: "14px",
                color: "#374151", // gray-700
              },
              "& .MuiTablePagination-selectLabel": {
                fontSize: "14px",
                color: "#374151", // gray-700
              },
              "& .MuiTablePagination-displayedRows": {
                fontSize: "14px",
                color: "#374151", // gray-700
              },
              "& .MuiTablePagination-select": {
                fontSize: "14px",
                border: "1px solid #d1d5db", // gray-300
                borderRadius: "8px",
                padding: "4px 8px",
                "&:focus": {
                  borderColor: "#188FB7",
                  outline: "none",
                },
              },
              "& .MuiIconButton-root": {
                color: "#4b5563", // gray-600
                "&:hover": {
                  backgroundColor: "#f3f4f6", // gray-100
                },
                "&.Mui-disabled": {
                  color: "#d1d5db", // gray-300
                },
              },
            },
            columnSeparator: {
              display: "none",
            },
            sortIcon: {
              color: "#9ca3af", // gray-400
            },
            checkboxInput: {
              borderRadius: "10px",
              borderColor: "#E2E2E2",
              "&.Mui-checked": {
                backgroundColor: "#1994BE",
                borderColor: "#1994BE",
                color: "white",
                "&:hover": {
                  backgroundColor: "#1994BE",
                },
              },
              "&:hover": {
                borderColor: "#1994BE",
              },
            },
          },
        },
      },
    });
  }, []);

  // Components props for v6
  const componentsProps = useMemo(() => ({
    pagination: {
      rowsPerPageOptions: pageSizeOptions,
      labelRowsPerPage: "Rows per page:",
    },
  }), [pageSizeOptions]);

  const defaultSx = {
    "& .MuiDataGrid-root": {
      border: "none",
    },
    ...sx,
  };

  return (
    <ThemeProvider theme={theme}>
      <div className={`${className}`} style={autoHeight ? { display: "flex", flexDirection: "column" } : { height: "100%", display: "flex", flexDirection: "column" }}>
        <MuiDataGrid
          rows={rows}
          columns={columns}
          loading={loading}
          pageSizeOptions={pageSizeOptions}
          pagination={pagination}
          disableColumnFilter={disableColumnFilter}
          disableColumnMenu={disableColumnMenu}
          checkboxSelection={checkboxSelection}
          onRowSelectionModelChange={onRowSelectionModelChange}
          rowSelectionModel={rowSelectionModel}
          onRowClick={onRowClick}
          autoHeight={autoHeight}
          components={{
            NoRowsOverlay: () => <CustomNoRowsOverlay message={emptyStateMessage} />,
          }}
          componentsProps={componentsProps}
          sx={{
            ...defaultSx,
            height: "100%",
            "& .MuiDataGrid-root": {
              height: "100%",
            },
            "& .MuiCheckbox-root:hover": {
              backgroundColor: "transparent",
            },
          }}
          initialState={{
            pagination: {
              pageSize: pageSize,
            },
          }}
          {...props}
        />
      </div>
    </ThemeProvider>
  );
}

DataGrid.propTypes = {
  rows: PropTypes.arrayOf(PropTypes.object).isRequired,
  columns: PropTypes.arrayOf(
    PropTypes.shape({
      field: PropTypes.string.isRequired,
      headerName: PropTypes.string,
      width: PropTypes.number,
      flex: PropTypes.number,
      renderCell: PropTypes.func,
      renderHeader: PropTypes.func,
    })
  ).isRequired,
  loading: PropTypes.bool,
  pageSize: PropTypes.number,
  pageSizeOptions: PropTypes.arrayOf(PropTypes.number),
  pagination: PropTypes.bool,
  disableColumnFilter: PropTypes.bool,
  disableColumnMenu: PropTypes.bool,
  checkboxSelection: PropTypes.bool,
  onRowSelectionModelChange: PropTypes.func,
  rowSelectionModel: PropTypes.arrayOf(PropTypes.oneOfType([PropTypes.string, PropTypes.number])),
  onRowClick: PropTypes.func,
  emptyStateMessage: PropTypes.string,
  className: PropTypes.string,
  sx: PropTypes.object,
};

