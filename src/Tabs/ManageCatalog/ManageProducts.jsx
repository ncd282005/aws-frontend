import { React, useState, useMemo, useEffect } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { BsSliders as Sliders } from "react-icons/bs";
import { IoMdMore as MoreVertical } from "react-icons/io";
import { RxCross2 as XIcon } from "react-icons/rx";
import { IoCheckmarkCircle as CheckIcon } from "react-icons/io5";
import { HiOutlineBookOpen as BookIcon } from "react-icons/hi";
import DataGrid from "../../components/ui/DataGrid";
import Factsheet from "./FactSheet";
import {
  fetchGardeniaProducts,
  toggleProductStatus,
  getActiveProducts,
} from "../../services/api/catalogService";
import { useClient } from "../../contexts/ClientContext";
import { useSnackbar } from "../../contexts/SnackbarContext";
import { ActivateIcon, FactsheetIcon, DeactivateIcon } from "../../assets";
import Swal from "sweetalert2";

export default function ManageProducts() {
  const navigate = useNavigate();
  const { clientName } = useClient();
  const { showSuccess, showError } = useSnackbar();
  const [query, setQuery] = useState("");
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showFactsheet, setShowFactsheet] = useState(false);
  const [openMenuId, setOpenMenuId] = useState(null);
  const [togglingProductId, setTogglingProductId] = useState(null);
  const [togglingAction, setTogglingAction] = useState(null); // "ACTIVE" or "IN ACTIVE"
  const [selectedRows, setSelectedRows] = useState([]);
  const [menuAnchor, setMenuAnchor] = useState(null);
  const [activeProductIds, setActiveProductIds] = useState(new Set());
  const [showFilterPanel, setShowFilterPanel] = useState(false);
  const [filterAnchor, setFilterAnchor] = useState(null);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [selectedStatus, setSelectedStatus] = useState("all"); // "all", "ACTIVE", "INACTIVE"

  // Removed localStorage category loading - now showing all products from API

  useEffect(() => {
    const loadProducts = async () => {
      try {
        if (!clientName) {
          setLoading(false);
          setError("Please select a client first");
          setProducts([]);
          return;
        }

        setLoading(true);
        setError(null);
        
        // Fetch products and active products in parallel
        const [productsResponse, activeProductsResponse] = await Promise.all([
          fetchGardeniaProducts(clientName),
          getActiveProducts(clientName).catch((err) => {
            console.error("Error fetching active products:", err);
            // Return empty list if active products fetch fails
            return { status: false, data: { activeProductIds: [] } };
          }),
        ]);

        if (productsResponse.status && productsResponse.data) {
          // Show all products from API without filtering
          console.log("Total products fetched:", productsResponse.data.length);
          setProducts(productsResponse.data);
        } else {
          setError(productsResponse.message || "Failed to load products");
        }

        // Set active product IDs
        if (activeProductsResponse.status && activeProductsResponse.data?.activeProductIds) {
          const activeIds = new Set(activeProductsResponse.data.activeProductIds);
          setActiveProductIds(activeIds);
          console.log("Active products loaded:", activeIds.size);
        } else {
          console.warn("Failed to load active products, using empty set");
          setActiveProductIds(new Set());
        }
      } catch (err) {
        console.error("Error fetching products:", err);
        setError(err.message || "Failed to load products");
      } finally {
        setLoading(false);
      }
    };

    loadProducts();
  }, [clientName]);

  // Handler for toggling product status
  const handleToggleProductStatus = async (product, newStatus) => {
    if (togglingProductId) {
      return; // Prevent multiple simultaneous toggles
    }

    try {
      setTogglingProductId(product.id);
      setTogglingAction(newStatus);
      setOpenMenuId(null);

      // Send only the product ID that is being toggled
      const activeProductIds = [product.id];

      // Normalize category name for config
      const normalizedCategory = product.category;

      if (!clientName) {
        setTogglingProductId(null);
        setTogglingAction(null);
        Swal.fire({
          icon: 'warning',
          title: 'Client Required',
          text: 'Please select a client first',
          confirmButtonText: 'OK'
        });
        return;
      }

      // Prepare category config with S3 paths
      // TODO: Replace these with actual S3 paths from your pipeline/config
      // For now using placeholder structure - update with real paths
      const categoryConfig = {
        texts_jsonl: `s3://my-researcher1-output-bucket-1761728264/${clientName}/artifacts/${normalizedCategory}/ProductCues.jsonl`,
        normalized_jsonl: `s3://researcher2/${clientName}/${normalizedCategory}.jsonl`,
        schema_spec: `s3://my-researcher1-output-bucket-1761728264/${clientName}/artifacts/${normalizedCategory}/bundle/SchemaSpec.json`,
        index: clientName,
        namespace_routing_field: "gender_target",
      };

      // Call API to toggle status and run vector script
      const response = await toggleProductStatus(
        product.id,
        newStatus,
        product.category,
        activeProductIds,
        categoryConfig
      );

      if (response.status) {
        // Update local state
        setProducts((prevProducts) =>
          prevProducts.map((p) =>
            p.id === product.id ? { ...p, ecommerce: newStatus } : p
          )
        );

        // Show success message
        Swal.fire({
          icon: 'success',
          title: 'Success',
          text: `Product ${
            newStatus === "ACTIVE" ? "activated" : "deactivated"
          } successfully.`,
          confirmButtonText: 'OK'
        });
      } else {
        throw new Error(response.message || "Failed to toggle product status");
      }
    } catch (error) {
      console.error("Error toggling product status:", error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: `Failed to ${
          newStatus === "ACTIVE" ? "activate" : "deactivate"
        } product: ${error.message}`,
        confirmButtonText: 'OK'
      });
    } finally {
      setTogglingProductId(null);
      setTogglingAction(null);
    }
  };

  const columns = useMemo(
    () => [
      {
        field: "id",
        headerName: "Product ID",
        width: 150,
        flex: 0.5,
      },
      {
        field: "product",
        headerName: "Product",
        width: 200,
        flex: 1,
      },
      {
        field: "category",
        headerName: "Category",
        width: 180,
        flex: 1,
      },
      {
        field: "processing",
        headerName: "Processing Status",
        width: 180,
        flex: 0.8,
        renderCell: (params) => {
          const status = params.value || "UNKNOWN";
          const isProcessed = status === "PROCESSED";
          return (
            <div className="px-2 py-1">
              <span
                className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
                  isProcessed
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-yellow-100 text-yellow-800"
                }`}
              >
                {status}
              </span>
            </div>
          );
        },
      },
      {
        field: "ecommerce",
        headerName: "mPrompto Status",
        width: 180,
        flex: 0.8,
        renderCell: (params) => {
          const productId = params.row.id;
          // Check if product ID is in the active products set
          const isActive = activeProductIds.has(productId);
          return isActive ? (
            <span className="inline-flex items-center rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
              ACTIVE
            </span>
          ) : (
            <span className="inline-flex items-center rounded-full bg-rose-100 px-3 py-1 text-xs font-semibold text-rose-700">
              INACTIVE
            </span>
          );
        },
      },
      {
        field: "actions",
        headerName: "Action",
        width: 100,
        flex: 0.5,
        sortable: false,
        filterable: false,
        renderCell: (params) => {
          const product = params.row;
          const productId = product.id;
          const isUnprocessed = product.processing === "UNPROCESSED";
          const isOpen = openMenuId === productId;

          // For unprocessed products, show only "Process" button
          if (isUnprocessed) {
            const handleProcessClick = (e) => {
              e.stopPropagation();
              e.preventDefault();
              console.log("Process button clicked for product:", product);
            };

            return (
              <div
                className="relative h-full flex items-center"
                onClick={(e) => {
                  // Prevent row click event from firing
                  e.stopPropagation();
                }}
              >
                <button
                  onClick={handleProcessClick}
                  onMouseDown={(e) => {
                    // Prevent focus on the cell which might trigger row click
                    e.stopPropagation();
                    e.preventDefault();
                  }}
                  className="px-3 py-1.5 rounded-lg border border-gray-200 text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 flex items-center justify-center"
                  style={{
                    backgroundColor: "white",
                    color: "#374151",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  Process
                </button>
              </div>
            );
          }

          // For processed products, show the menu button
          const handleButtonClick = (e) => {
            e.stopPropagation();
            e.preventDefault();
            const rect = e.currentTarget.getBoundingClientRect();
            setMenuAnchor({
              top: rect.bottom + 4,
              left: rect.right - 192, // menu width is 192px (w-48)
              productId: productId,
            });
            setOpenMenuId(isOpen ? null : productId);
          };

          return (
            <div
              className="relative h-full flex items-center"
              onClick={(e) => {
                // Prevent row click event from firing
                e.stopPropagation();
              }}
            >
              <button
                onClick={handleButtonClick}
                onMouseDown={(e) => {
                  // Prevent focus on the cell which might trigger row click
                  e.stopPropagation();
                  e.preventDefault();
                }}
                className="relative h-9 w-9 rounded-lg border border-gray-200 text-gray-500 hover:!bg-gray-50 flex items-center justify-center"
                style={{
                  backgroundColor: "white",
                  color: "#6b7280",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <MoreVertical
                  className="h-4 w-4"
                  style={{
                    color: "#6b7280",
                    display: "block",
                    flexShrink: 0,
                  }}
                />
              </button>
            </div>
          );
        },
      },
    ],
    [
      openMenuId,
      setOpenMenuId,
      togglingProductId,
      handleToggleProductStatus,
      activeProductIds,
    ]
  );

  // Get unique categories from products
  const uniqueCategories = useMemo(() => {
    const categories = new Set();
    products.forEach((product) => {
      if (product.category) {
        categories.add(product.category);
      }
    });
    return Array.from(categories).sort();
  }, [products]);

  // Filter products based on search query, category, and status
  const filteredProducts = useMemo(() => {
    let filtered = products;

    // Filter out unprocessed products
    filtered = filtered.filter((product) => product.processing !== "UNPROCESSED");

    // Filter by search query
    if (query.trim()) {
      const lowerQuery = query.toLowerCase();
      filtered = filtered.filter(
        (product) =>
          product.product?.toLowerCase().includes(lowerQuery) ||
          product.category?.toLowerCase().includes(lowerQuery) ||
          product.id?.toLowerCase().includes(lowerQuery)
      );
    }

    // Filter by category
    if (selectedCategories.length > 0) {
      filtered = filtered.filter((product) =>
        selectedCategories.includes(product.category)
      );
    }

    // Filter by mPrompto Status
    if (selectedStatus !== "all") {
      filtered = filtered.filter((product) => {
        const isActive = activeProductIds.has(product.id);
        return selectedStatus === "ACTIVE" ? isActive : !isActive;
      });
    }

    return filtered;
  }, [products, query, selectedCategories, selectedStatus, activeProductIds]);

  // Calculate stats from products (excluding unprocessed)
  const calculatedStats = useMemo(() => {
    // Filter out unprocessed products for stats calculation
    const processedProducts = products.filter((p) => p.processing !== "UNPROCESSED");
    const total = processedProducts.length;
    const active = processedProducts.filter((p) => activeProductIds.has(p.id)).length;
    const inactive = processedProducts.filter((p) => !activeProductIds.has(p.id)).length;

    return [
      {
        id: "all",
        label: "All Product",
        value: total.toString(),
        active: true,
      },
      { id: "unprocessed", label: "Un-Processed", value: "0" },
      { id: "inactive", label: "Inactive Product", value: inactive.toString() },
      { id: "active", label: "Active Product", value: active.toString()       },
    ];
  }, [products, activeProductIds]);

  // Prepare rows with id field for MUI DataGrid
  const rowsWithId = useMemo(() => {
    return filteredProducts.map((product, index) => ({
      ...product,
      id: product.id || `row-${index}`, // MUI DataGrid requires id field
    }));
  }, [filteredProducts]);

  // Removed category selection check - now showing all products from API
  // Show "No Products Found" only when there's an error or no products after loading
  if (error && !loading) {
    return (
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-[20px] font-semibold text-gray-800">
            Manage Products
          </h1>
        </div>

        {/* Error State */}
        <div className="flex flex-col items-center justify-center py-24 px-4">
          <div className="text-center max-w-md">
            <div className="mb-6">
              <svg
                className="mx-auto h-24 w-24 text-gray-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
                />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Error Loading Products
            </h3>
            <p className="text-gray-500 mb-8">{error}</p>
            <button
              onClick={() => navigate("/manage-catalog/sync")}
              className="inline-flex items-center px-6 py-3 rounded-full bg-[#188FB7] text-white font-medium hover:bg-[#147a9d] transition-colors"
            >
              Sync Now
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Show "No Products Available" when no products are found and not loading
  if (!loading && !error && products.length === 0) {
    return (
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-[20px] font-semibold text-gray-800">
            Manage Products
          </h1>
        </div>

        {/* No Products State */}
        <div className="flex flex-col items-center justify-center py-24 px-4">
          <div className="text-center max-w-md">
            <div className="mb-6">
              <svg
                className="mx-auto h-24 w-24 text-gray-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
                />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No Products Available
            </h3>
            <p className="text-gray-500 mb-8">
              It looks like you haven't synced your data yet. Please sync your data to view products.
            </p>
            <button
              onClick={() => navigate("/manage-catalog/sync")}
              className="inline-flex items-center px-6 py-3 rounded-full bg-[#188FB7] text-white font-medium hover:bg-[#147a9d] transition-colors"
            >
              Sync Now
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col relative">
      {/* Loading Overlay for Product Toggle */}
      {togglingProductId &&
        createPortal(
          <div className="fixed inset-0 bg-black bg-opacity-50 z-[9998] flex items-center justify-center">
            <div className="bg-white rounded-lg p-8 flex flex-col items-center gap-4 shadow-xl">
              <div className="relative w-16 h-16">
                <div className="absolute inset-0 border-4 border-blue-200 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
              </div>
              <p className="text-gray-700 font-medium text-center">
                {togglingAction === "ACTIVE" ? "Activating product..." : "Deactivating product..."}
                <br />
                <span className="text-sm text-gray-500">
                  Please wait while we process your request
                </span>
              </p>
            </div>
          </div>,
          document.body
        )}

      {/* Header */}
      {!showFactsheet && (
        <div className="mb-6">
          <h1 className="text-[20px] font-semibold text-gray-800">
            Manage Products
          </h1>
        </div>
      )}

      {/* Factsheet - shown conditionally */}
      {showFactsheet && selectedProduct && (
        <div className="mb-6">
          <Factsheet
            productData={selectedProduct}
            onClose={() => {
              setShowFactsheet(false);
              setSelectedProduct(null);
            }}
          />
        </div>
      )}

      {/* Filter Panel Portal */}
      {showFilterPanel &&
        filterAnchor &&
        createPortal(
          <>
            <div
              className="fixed inset-0 z-[998]"
              onClick={() => {
                setShowFilterPanel(false);
                setFilterAnchor(null);
              }}
              style={{ cursor: "default" }}
            />
            <div
              className="fixed w-80 rounded-lg bg-white border border-gray-200 shadow-lg z-[999]"
              style={{
                top: `${filterAnchor.top}px`,
                right: `${filterAnchor.right}px`,
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-800">Filters</h3>
                  <button
                    onClick={() => {
                      setShowFilterPanel(false);
                      setFilterAnchor(null);
                    }}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <XIcon className="h-5 w-5" />
                  </button>
                </div>

                {/* Category Filter */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category
                  </label>
                  <div className="max-h-48 overflow-y-auto border border-gray-200 rounded-lg p-2">
                    {uniqueCategories.length === 0 ? (
                      <p className="text-sm text-gray-500 py-2">No categories available</p>
                    ) : (
                      uniqueCategories.map((category) => (
                        <label
                          key={category}
                          className="flex items-center px-3 py-2 hover:bg-gray-50 rounded cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={selectedCategories.includes(category)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedCategories([...selectedCategories, category]);
                              } else {
                                setSelectedCategories(
                                  selectedCategories.filter((c) => c !== category)
                                );
                              }
                            }}
                            className="h-4 w-4 rounded border-gray-300 text-[#1994BE] focus:ring-[#1994BE]"
                          />
                          <span className="ml-3 text-sm text-gray-700">{category}</span>
                        </label>
                      ))
                    )}
                  </div>
                  {selectedCategories.length > 0 && (
                    <button
                      onClick={() => setSelectedCategories([])}
                      className="mt-2 text-sm text-[#1994BE] hover:text-[#147a9d]"
                    >
                      Clear categories
                    </button>
                  )}
                </div>

                {/* mPrompto Status Filter */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    mPrompto Status
                  </label>
                  <div className="space-y-2">
                    <label className="flex items-center px-3 py-2 hover:bg-gray-50 rounded cursor-pointer">
                      <input
                        type="radio"
                        name="status"
                        value="all"
                        checked={selectedStatus === "all"}
                        onChange={(e) => setSelectedStatus(e.target.value)}
                        className="h-4 w-4 border-gray-300 text-[#1994BE] focus:ring-[#1994BE]"
                      />
                      <span className="ml-3 text-sm text-gray-700">All</span>
                    </label>
                    <label className="flex items-center px-3 py-2 hover:bg-gray-50 rounded cursor-pointer">
                      <input
                        type="radio"
                        name="status"
                        value="ACTIVE"
                        checked={selectedStatus === "ACTIVE"}
                        onChange={(e) => setSelectedStatus(e.target.value)}
                        className="h-4 w-4 border-gray-300 text-[#1994BE] focus:ring-[#1994BE]"
                      />
                      <span className="ml-3 text-sm text-gray-700">Active</span>
                    </label>
                    <label className="flex items-center px-3 py-2 hover:bg-gray-50 rounded cursor-pointer">
                      <input
                        type="radio"
                        name="status"
                        value="INACTIVE"
                        checked={selectedStatus === "INACTIVE"}
                        onChange={(e) => setSelectedStatus(e.target.value)}
                        className="h-4 w-4 border-gray-300 text-[#1994BE] focus:ring-[#1994BE]"
                      />
                      <span className="ml-3 text-sm text-gray-700">Inactive</span>
                    </label>
                  </div>
                </div>

                {/* Clear All Filters Button */}
                {(selectedCategories.length > 0 || selectedStatus !== "all") && (
                  <div className="pt-4 border-t border-gray-200">
                    <button
                      onClick={() => {
                        setSelectedCategories([]);
                        setSelectedStatus("all");
                      }}
                      className="w-full px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                    >
                      Clear All Filters
                    </button>
                  </div>
                )}
              </div>
            </div>
          </>,
          document.body
        )}

      {/* Action Menu Portal */}
      {openMenuId &&
        menuAnchor &&
        menuAnchor.productId === openMenuId &&
        createPortal(
          <>
            <div
              className="fixed inset-0 z-[1000]"
              onClick={() => {
                setOpenMenuId(null);
                setMenuAnchor(null);
              }}
              style={{ cursor: "default" }}
            />
            <div
              className="fixed w-48 rounded-lg bg-white border border-gray-200 shadow-lg z-[1001]"
              style={{
                top: `${menuAnchor.top}px`,
                left: `${menuAnchor.left}px`,
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="py-1">
                {(() => {
                  const product = rowsWithId.find((p) => p.id === openMenuId);
                  if (!product) return null;
                  const isProductActive = activeProductIds.has(product.id);
                  return isProductActive ? (
                    <>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleProductStatus(product, "IN ACTIVE");
                          setOpenMenuId(null);
                          setMenuAnchor(null);
                        }}
                        disabled={togglingProductId === product.id}
                        className="w-full text-left px-4 py-2 text-sm text-gray-700 bg-white hover:bg-red-100 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-3"
                      >
                        <div className="w-5 h-5 flex items-center justify-center flex-shrink-0">
                          <img src={DeactivateIcon} alt="Deactivate" className="w-5 h-5 text-gray-500" />
                        </div>
                        <span className={togglingProductId === product.id ? "text-gray-500" : "text-gray-700"}>
                          {togglingProductId === product.id
                            ? "Deactivating..."
                            : "Deactivate"}
                        </span>
                      </button>
                      <div className="border-t border-gray-200 my-1"></div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          const product = rowsWithId.find((p) => p.id === openMenuId);
                          if (product) {
                            setSelectedProduct(product);
                            setShowFactsheet(true);
                          }
                          setOpenMenuId(null);
                          setMenuAnchor(null);
                        }}
                        className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-3"
                      >
                        <div className="w-5 h-5 flex items-center justify-center flex-shrink-0">
                          <img src={FactsheetIcon} alt="Factsheet" className="w-5 h-5 text-gray-500" />
                        </div>
                        <span>Factsheet</span>
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleProductStatus(product, "ACTIVE");
                          setOpenMenuId(null);
                          setMenuAnchor(null);
                        }}
                        disabled={togglingProductId === product.id}
                        className="w-full text-left px-4 py-2 text-sm text-gray-700 bg-white hover:bg-green-100 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-3"
                      >
                        <div className="w-5 h-5 flex items-center justify-center flex-shrink-0">
                          <img src={ActivateIcon} alt="Activate" className="w-5 h-5 text-gray-500" />
                        </div>
                        <span className={togglingProductId === product.id ? "text-gray-500" : "text-gray-700"}>
                          {togglingProductId === product.id
                            ? "Activating..."
                            : "Activate"}
                        </span>
                      </button>
                      <div className="border-t border-gray-200 my-1"></div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          const product = rowsWithId.find((p) => p.id === openMenuId);
                          if (product) {
                            setSelectedProduct(product);
                            setShowFactsheet(true);
                          }
                          setOpenMenuId(null);
                          setMenuAnchor(null);
                        }}
                        className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-3"
                      >
                        <img src={FactsheetIcon} alt="Factsheet" className="w-5 h-5 text-gray-500 flex-shrink-0" />
                        <span>Factsheet</span>
                      </button>
                    </>
                  );
                })()}
              </div>
            </div>
          </>,
          document.body
        )}

      {/* Stat tiles, Search bar, and Table - hidden when factsheet is shown */}
      {!showFactsheet && (
        <div className="flex-1 min-h-0 flex flex-col">
          {/* Stat tiles */}
          <div className="flex gap-6 flex-shrink-0 mb-4">
            {calculatedStats.map((s) => (
              <div
                key={s.id}
                className={`relative rounded-xl ${
                  s.active
                    ? "bg-gray-800 text-white"
                    : "bg-white text-gray-800"
                } shadow-sm border ${
                  s.active ? "border-gray-800" : "border-gray-200"
                } px-6 py-4 w-[260px] max-w-full`}
              >
                <div
                  className={`text-sm ${
                    s.active ? "text-white/80" : "text-gray-500"
                  }`}
                >
                  {s.label}
                </div>
                <div
                  className={`mt-1 text-3xl font-bold ${
                    s.active ? "text-white" : "text-gray-900"
                  }`}
                >
                  {s.value}
                </div>
                {s.active && (
                  <div className="absolute left-1/2 -bottom-1.5 h-3 w-3 -translate-x-1/2 rotate-45 rounded-sm bg-gray-800" />
                )}
              </div>
            ))}
          </div>

          {/* Search and filter bar */}
          <div
            className="relative rounded-2xl bg-white p-4 shadow-sm border border-gray-200"
            style={{ overflow: "visible" }}
          >
            <div className="flex items-center justify-between">
              <div className="relative max-w-[350px] w-[350px]">
                <input
                  type="text"
                  placeholder="Search"
                  className="w-full h-12 rounded-lg border border-gray-300 px-4 outline-none focus:ring-2 focus:ring-[#1994BE] focus:border-[#1994BE]"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
              <div className="relative">
                <button
                  onClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    setFilterAnchor({
                      top: rect.bottom + 4,
                      right: window.innerWidth - rect.right,
                    });
                    setShowFilterPanel(!showFilterPanel);
                  }}
                  className={`relative h-10 w-10 rounded-full border ${
                    selectedCategories.length > 0 || selectedStatus !== "all"
                      ? "border-[#1994BE] bg-[#1994BE]"
                      : "border-gray-200 !bg-white"
                  } text-gray-500 hover:!bg-gray-50`}
                  title="Filters"
                  style={{
                    backgroundColor:
                      selectedCategories.length > 0 || selectedStatus !== "all"
                        ? "#1994BE"
                        : "white",
                    color: "#6b7280",
                  }}
                >
                  <Sliders
                    size={16}
                    color={
                      selectedCategories.length > 0 || selectedStatus !== "all"
                        ? "white"
                        : "#6b7280"
                    }
                    style={{
                      position: "absolute",
                      top: "50%",
                      left: "50%",
                      transform: "translate(-50%, -50%)",
                    }}
                  />
                  {(selectedCategories.length > 0 || selectedStatus !== "all") && (
                    <span
                      className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-red-500 text-white text-xs flex items-center justify-center"
                      style={{ fontSize: "10px", lineHeight: "1" }}
                    >
                      {selectedCategories.length + (selectedStatus !== "all" ? 1 : 0)}
                    </span>
                  )}
                </button>
              </div>
            </div>

            {/* Products Table */}
            <div className="mt-4 flex-1 min-h-0 flex flex-col">
              {error ? (
                <div className="bg-white rounded-xl border border-gray-200 p-12 flex items-center justify-center">
                  <div className="text-red-500">Error: {error}</div>
                </div>
              ) : (
                <div className="flex-1 min-h-0">
                  <DataGrid
                    rows={rowsWithId}
                    columns={columns}
                    loading={loading}
                    pageSize={10}
                    pageSizeOptions={[10, 25, 50]}
                    disableColumnFilter
                    disableColumnMenu={false}
                    checkboxSelection={true}
                    rowSelectionModel={selectedRows}
                    onRowSelectionModelChange={(newSelection) => {
                      setSelectedRows(newSelection);
                    }}
                    onRowClick={(params, event) => {
                      // Prevent row click when clicking on action menu
                      if (
                        event.target.closest(
                          '.MuiDataGrid-cell[data-field="actions"]'
                        )
                      ) {
                        return;
                      }
                    }}
                    emptyStateMessage={
                      query || selectedCategories.length > 0 || selectedStatus !== "all"
                        ? "No records found."
                        : "No products available."
                    }
                    sx={{
                      "& .MuiDataGrid-root": {
                        border: "none",
                        minHeight: "200px",
                      },
                      "& .MuiDataGrid-virtualScroller": {
                        minHeight: "200px",
                      },
                      "& .MuiDataGrid-cell:focus": {
                        outline: "none",
                      },
                      "& .MuiDataGrid-row:hover": {
                        cursor: "pointer",
                      },
                      "& .MuiDataGrid-row.Mui-selected": {
                        backgroundColor: "#EFF6FF",
                        "&:hover": {
                          backgroundColor: "#DBEAFE",
                        },
                      },
                      "& .MuiDataGrid-cell[data-field='actions']": {
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "flex-start",
                        "& > div": {
                          width: "100%",
                        },
                      },
                    }}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
