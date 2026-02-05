import { useState, useMemo } from "react";
import CatalogTable from "../../../../components/ui/CatalogTable";
import Button from "../../../../components/ui/Button";

export default function CategoryListing({
  processedProducts,
  setProcessedProducts
}) {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredProducts = useMemo(() => {
    if (!searchQuery.trim()) {
      return processedProducts;
    }
    const query = searchQuery.toLowerCase();
    return processedProducts.filter((item) => {
      const category = (item.category || "").toString().toLowerCase();
      return category.includes(query);
    });
  }, [processedProducts, searchQuery]);
  const processedCategoryColumns = [
    {
      key: "category",
      header: "Category",
      width: "70%",
      render: (row) => (
        <span className="capitalize">
          {(row.category || "").toString().replace(/_/g, " ")}
        </span>
      ),
    },
    {
      key: "totalProducts",
      header: "Total Products",
      width: "30%",
      render: (row) => row.totalProducts || 0,
    },
  ];

  const allCategoriesSelectedValue =
    filteredProducts.length > 0 &&
    filteredProducts.every((item) => item._selected);

  return (
    <div>
      {/* Search Bar */}
      <div className="mb-4">
        <div className="relative max-w-[345px]">
          <input
            type="text"
            placeholder="Search categories..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-4 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1994BE] focus:border-[#1994BE]"
          />
        </div>
      </div>

      {filteredProducts.length > 0 && (
        <CatalogTable
          data={filteredProducts}
          columns={processedCategoryColumns}
          selectable
          selectAllChecked={allCategoriesSelectedValue}
          pageSize={10}
          onSelectAllChange={(checked) =>
            setProcessedProducts((prev) =>
              prev.map((item) => {
                const isInFiltered = filteredProducts.some(
                  (filtered) => filtered.category === item.category
                );
                return isInFiltered ? { ...item, _selected: checked } : item;
              })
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
      {filteredProducts.length === 0 && processedProducts.length > 0 && (
        <div className="text-center py-8 text-gray-500">
          No categories found matching "{searchQuery}"
        </div>
      )}
    </div>
  );
}

