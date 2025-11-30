import CatalogTable from "../../../../components/ui/CatalogTable";
import Button from "../../../../components/ui/Button";

export default function CategoryListing({
  processedProducts,
  setProcessedProducts,
  fetchingProcessedProducts,
  processedProductsError,
  loadProcessedProducts,
}) {
  const processedCategoryColumns = [
    {
      key: "category",
      header: "Category",
      render: (row) => (
        <span className="capitalize">
          {(row.category || "").toString().replace(/_/g, " ")}
        </span>
      ),
    },
    {
      key: "totalProducts",
      header: "Total Products",
      render: (row) => row.totalProducts || 0,
    },
  ];

  const allCategoriesSelectedValue =
    processedProducts.length > 0 &&
    processedProducts.every((item) => item._selected);

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-800">
            Processed Categories
          </h3>
          <p className="text-sm text-gray-500">
            Latest catalog snapshot from processed S3 hierarchy
          </p>
        </div>
        {loadProcessedProducts && (
          <Button
            onClick={loadProcessedProducts}
            disabled={fetchingProcessedProducts}
            className={`px-4 py-2 text-sm ${
              fetchingProcessedProducts
                ? "opacity-50 cursor-not-allowed"
                : ""
            }`}
          >
            {fetchingProcessedProducts ? "Refreshing..." : "Refresh"}
          </Button>
        )}
      </div>

      {processedProductsError && (
        <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {processedProductsError}
        </div>
      )}

      {fetchingProcessedProducts && processedProducts.length === 0 && (
        <p className="text-sm text-gray-500">Loading processed categories…</p>
      )}

      {!fetchingProcessedProducts &&
        processedProducts.length === 0 &&
        !processedProductsError && (
          <p className="text-sm text-gray-500">
            No processed category data available yet. Click refresh to try
            again.
          </p>
        )}

      {processedProducts.length > 0 && (
        <CatalogTable
          data={processedProducts}
          columns={processedCategoryColumns}
          selectable
          selectAllChecked={allCategoriesSelectedValue}
          onSelectAllChange={(checked) =>
            setProcessedProducts((prev) =>
              prev.map((item) => ({
                ...item,
                _selected: checked,
              }))
            )
          }
          onRowSelect={(row, _rowIndex, checked) =>
            setProcessedProducts((prev) =>
              prev.map((item) =>
                item.category === row.category
                  ? { ...item, _selected: checked }
                  : item
              )
            )
          }
          isRowSelected={(row) => !!row._selected}
          getRowId={(row) => row.category}
        />
      )}
    </div>
  );
}

