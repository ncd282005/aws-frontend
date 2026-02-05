import { useState, useMemo } from "react";
import CatalogTable from "../../../../components/ui/CatalogTable";

export default function ProductListing({
  categoryProductsError,
  isFetchingCategoryProducts,
  categoryProducts,
  allProductsSelected,
  setCategoryProducts,
}) {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredProducts = useMemo(() => {
    if (!searchQuery.trim()) {
      return categoryProducts;
    }
    const query = searchQuery.toLowerCase();
    return categoryProducts.filter((item) => {
      const title = (
        item.title ||
        item.product ||
        item.product_name ||
        item.productName ||
        item.product_title ||
        item.handle ||
        ""
      )
        .toString()
        .toLowerCase();
      const category = (item.category || "").toString().toLowerCase();
      const url = (item.url || "").toString().toLowerCase();
      return (
        title.includes(query) ||
        category.includes(query) ||
        url.includes(query)
      );
    });
  }, [categoryProducts, searchQuery]);
  const categoryProductColumns = [
    {
      key: "title",
      header: "Product Name",
      width: 400,
      render: (row) => row.title || row.product || row.product_name || row.productName || row.product_title || row.handle || "Untitled Product",
    },
    {
      key: "category",
      header: "Category",
      width: 300,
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
      width: 300,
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
    filteredProducts.length > 0 &&
    filteredProducts.every((item) => item._selected);

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
      {/* Search Bar */}
      <div className="mb-4">
        <div className="relative max-w-[345px]">
          <input
            type="text"
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-4 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1994BE] focus:border-[#1994BE]"
          />
        </div>
      </div>

      {filteredProducts.length > 0 && (
        <CatalogTable
          className="mt-4"
          data={filteredProducts}
          columns={categoryProductColumns}
          // selectable
          // selectAllChecked={allProductsSelectedValue}
          // onSelectAllChange={(checked) =>
          //   setCategoryProducts((prev) =>
          //     prev.map((item) => ({
          //       ...item,
          //       _selected: checked,
          //     }))
          //   )
          // }
          onRowSelect={(_row, rowIndex, checked) => {
            const filteredIndex = filteredProducts.findIndex(
              (item, idx) => idx === rowIndex
            );
            if (filteredIndex !== -1) {
              const actualItem = filteredProducts[filteredIndex];
              setCategoryProducts((prev) =>
                prev.map((item) =>
                  (item._id && item._id === actualItem._id) ||
                  (item.category === actualItem.category &&
                    (item.title || item.product || item.product_name) ===
                      (actualItem.title ||
                        actualItem.product ||
                        actualItem.product_name))
                    ? { ...item, _selected: checked }
                    : item
                )
              );
            }
          }}
          isRowSelected={(row) => !!row._selected}
          getRowId={(row, index) =>
            row._id || `${row.category || "cat"}-${index}`
          }
        />
      )}
      {filteredProducts.length === 0 && categoryProducts.length > 0 && (
        <div className="text-center py-8 text-gray-500">
          No products found matching "{searchQuery}"
        </div>
      )}
    </div>
  );
}

