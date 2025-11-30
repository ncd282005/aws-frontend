import CatalogTable from "../../../../components/ui/CatalogTable";

export default function ProductListing({
  categoryProductsError,
  isFetchingCategoryProducts,
  categoryProducts,
  allProductsSelected,
  setCategoryProducts,
}) {
  const categoryProductColumns = [
    {
      key: "productName",
      header: "Product Name",
      render: (row) => row.productName || "Untitled Product",
    },
    {
      key: "category",
      header: "Category",
      render: (row) => (
        <span className="capitalize">
          {(row.category || "")
            .toString()
            .replace(/_/g, " ")}
        </span>
      ),
    },
    {
      key: "url",
      header: "Urls",
      render: (row) => {
        const displayUrl = row.url || "-";
        const isClickable =
          typeof displayUrl === "string" &&
          /^(https?:)?\/\//i.test(displayUrl);
        const normalizedUrl = isClickable
          ? displayUrl.startsWith("http")
            ? displayUrl
            : `https://${displayUrl.replace(/^(https?:)?\/\//i, "")}`
          : null;

        return normalizedUrl ? (
          <a
            href={normalizedUrl}
            target="_blank"
            rel="noreferrer"
            className="text-blue-600 hover:underline"
          >
            {displayUrl}
          </a>
        ) : (
          displayUrl
        );
      },
    },
  ];

  const allProductsSelectedValue =
    categoryProducts.length > 0 &&
    categoryProducts.every((item) => item._selected);

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-800">
            Selected Category Products
          </h3>
          <p className="text-sm text-gray-500">
            Products fetched from the selected hierarchy folders
          </p>
        </div>
      </div>

      {categoryProductsError && (
        <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {categoryProductsError}
        </div>
      )}

      {isFetchingCategoryProducts && categoryProducts.length === 0 && (
        <p className="text-sm text-gray-500">
          Fetching selected category products…
        </p>
      )}

      {!isFetchingCategoryProducts &&
        categoryProducts.length === 0 &&
        !categoryProductsError && (
          <p className="text-sm text-gray-500">
            Select categories above and click &quot;Process Now&quot; to load
            detailed products.
          </p>
        )}

      {categoryProducts.length > 0 && (
        <CatalogTable
          className="mt-4"
          data={categoryProducts}
          columns={categoryProductColumns}
          selectable
          selectAllChecked={allProductsSelectedValue}
          onSelectAllChange={(checked) =>
            setCategoryProducts((prev) =>
              prev.map((item) => ({
                ...item,
                _selected: checked,
              }))
            )
          }
          onRowSelect={(_row, rowIndex, checked) =>
            setCategoryProducts((prev) =>
              prev.map((item, itemIndex) =>
                itemIndex === rowIndex
                  ? { ...item, _selected: checked }
                  : item
              )
            )
          }
          isRowSelected={(row) => !!row._selected}
          getRowId={(row, index) =>
            row._id || `${row.category || "cat"}-${index}`
          }
        />
      )}
    </div>
  );
}

