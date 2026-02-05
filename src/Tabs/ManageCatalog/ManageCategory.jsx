import { React, useState, useMemo, useEffect } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { IoMdMore as MoreVertical } from "react-icons/io";
import DataGrid from "../../components/ui/DataGrid";
import {
  fetchGardeniaProducts,
  toggleProductStatus,
  getNudgeQualityData,
  getActiveProducts,
  runScripts,
} from "../../services/api/catalogService";
import { getSyncState } from "../../services/api/syncStateService";
import { useClient } from "../../contexts/ClientContext";
import { useSnackbar } from "../../contexts/SnackbarContext";
import { NudgeQualityIcon, ActivateIcon, DeactivateIcon } from "../../assets";
import Swal from "sweetalert2";

export default function ManageCategory() {
  const navigate = useNavigate();
  const { clientName } = useClient();
  const { showSuccess, showError } = useSnackbar();
  const [categoryQuery, setCategoryQuery] = useState("");
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [openCategoryMenuId, setOpenCategoryMenuId] = useState(null);
  const [togglingCategoryId, setTogglingCategoryId] = useState(null);
  const [togglingCategoryAction, setTogglingCategoryAction] = useState(null); // "ACTIVE" or "IN ACTIVE"
  const [categoryMenuAnchor, setCategoryMenuAnchor] = useState(null);
  const [runningNudgeQuality, setRunningNudgeQuality] = useState(false);
  const [processingCategories, setProcessingCategories] = useState(new Set()); // Track which categories are being processed
  const [activeProductIds, setActiveProductIds] = useState(new Set());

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
            return { status: false, data: { activeProductIds: [] } };
          }),
        ]);

        console.log("productsResponse", productsResponse);
        console.log("activeProductsResponse", activeProductsResponse);

        if (productsResponse.status && productsResponse.data) {
          setProducts(productsResponse.data);
        } else {
          setError(productsResponse.message || "Failed to load products");
        }

        // Set active product IDs
        if (activeProductsResponse.status && activeProductsResponse.data?.activeProductIds) {
          const activeIds = new Set(activeProductsResponse.data.activeProductIds);
          setActiveProductIds(activeIds);
        } else {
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

  // Check sync state on mount and when clientName changes to restore processing state
  useEffect(() => {
    const checkSyncState = async () => {
      if (!clientName) {
        setProcessingCategories(new Set());
        return;
      }

      try {
        const syncStateResponse = await getSyncState(clientName);
        if (syncStateResponse.status && syncStateResponse.data) {
          const syncState = syncStateResponse.data;
          
          // If scripts are running, restore processing state for selected categories
          if (syncState.isRunningScripts && syncState.selectedCategories && syncState.selectedCategories.length > 0) {
            const processingSet = new Set(syncState.selectedCategories);
            setProcessingCategories(processingSet);
            console.log("Restored processing state for categories:", Array.from(processingSet));
          } else {
            // Scripts are not running, clear processing state
            setProcessingCategories(new Set());
          }
        }
      } catch (error) {
        console.error("Error checking sync state:", error);
        // Don't set processing state if we can't check
      }
    };

    checkSyncState();

    // Poll sync state every 10 seconds to check if processing completed
    const pollInterval = setInterval(checkSyncState, 10000);

    return () => {
      clearInterval(pollInterval);
    };
  }, [clientName]);

  // Handler for toggling category status (activate/deactivate all products in category)
  const handleToggleCategoryStatus = async (category, newStatus) => {
    if (togglingCategoryId) {
      return;
    }

    if (!clientName) {
      setTogglingCategoryId(null);
      setTogglingCategoryAction(null);
      Swal.fire({
        icon: 'warning',
        title: 'Client Required',
        text: 'Please select a client first',
        confirmButtonText: 'OK'
      });
      return;
    }

    try {
      setTogglingCategoryId(category);
      setTogglingCategoryAction(newStatus);
      setOpenCategoryMenuId(null);
      setCategoryMenuAnchor(null);

      const normalizeCategory = (cat) => {
        if (!cat) return "";
        return String(cat)
          .toLowerCase()
          .trim()
          .replace(/_/g, " ")
          .replace(/\s+/g, " ");
      };

      const categoryNormalized = normalizeCategory(category);
      const categoryProducts = products.filter((product) => {
        if (!product.category) return false;
        const productCategoryNormalized = normalizeCategory(product.category);
        return productCategoryNormalized === categoryNormalized;
      });

      if (categoryProducts.length === 0) {
        setTogglingCategoryId(null);
        setTogglingCategoryAction(null);
        Swal.fire({
          icon: 'warning',
          title: 'No Products',
          text: 'No products found in this category',
          confirmButtonText: 'OK'
        });
        return;
      }

      const activeProductIds = categoryProducts.map((p) => p.id);
      const firstProduct = categoryProducts[0];
      const normalizedCategory = firstProduct.category;

      const categoryConfig = {
        texts_jsonl: `s3://my-researcher1-output-bucket-1761728264/${clientName}/artifacts/${normalizedCategory}/ProductCues.jsonl`,
        normalized_jsonl: `s3://researcher2/${clientName}/${normalizedCategory}.jsonl`,
        schema_spec: `s3://my-researcher1-output-bucket-1761728264/${clientName}/artifacts/${normalizedCategory}/bundle/SchemaSpec.json`,
        index: clientName,
        namespace_routing_field: "gender_target",
      };

      const togglePromises = categoryProducts.map((product) =>
        toggleProductStatus(
          product.id,
          newStatus,
          product.category,
          activeProductIds,
          categoryConfig
        )
      );

      await Promise.all(togglePromises);

      setProducts((prevProducts) =>
        prevProducts.map((p) => {
          const productCategoryNormalized = normalizeCategory(p.category);
          if (productCategoryNormalized === categoryNormalized) {
            return { ...p, ecommerce: newStatus };
          }
          return p;
        })
      );

      Swal.fire({
        icon: 'success',
        title: 'Success',
        text: `All products in "${category}" category ${
          newStatus === "ACTIVE" ? "activated" : "deactivated"
        } successfully.`,
        confirmButtonText: 'OK'
      });
    } catch (error) {
      console.error("Error toggling category status:", error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: `Failed to ${
          newStatus === "ACTIVE" ? "activate" : "deactivate"
        } category: ${error.message}`,
        confirmButtonText: 'OK'
      });
    } finally {
      setTogglingCategoryId(null);
      setTogglingCategoryAction(null);
    }
  };

  // Handler for category nudge quality
  const handleCategoryNudgeQuality = async (category) => {
    setOpenCategoryMenuId(null);
    setCategoryMenuAnchor(null);

    if (!clientName) {
      showError("Please select a client first");
      return;
    }

    try {
      const capitalizedCategory =
        category.charAt(0).toUpperCase() + category.slice(1);

      setRunningNudgeQuality(true);

      const response = await getNudgeQualityData(
        clientName,
        category
      );

      if (response.status && response.data) {
        showSuccess(
          `Nudge quality data loaded successfully for category "${capitalizedCategory}"`
        );
        navigate(
          `/manage-catalog/manage-products/nudge-quality?category=${encodeURIComponent(
            category
          )}`
        );
      } else {
        throw new Error(
          response.message || "Failed to fetch nudge quality data"
        );
      }
    } catch (error) {
      console.error("Error fetching nudge quality data:", error);
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Failed to fetch nudge quality data";

      if (error.response?.status === 404 || error.response?.status === 500) {
        showError(
          `Nudge quality data not found for category "${category}". Please ensure r2.sh has completed successfully.`
        );
      } else {
        showError(errorMessage);
      }
    } finally {
      setRunningNudgeQuality(false);
    }
  };

  // Handler to process a single category using the same backend scripts as "Process Now" in step 3
  const handleProcessCategory = async (category) => {
    setOpenCategoryMenuId(null);
    setCategoryMenuAnchor(null);

    if (!clientName) {
      showError("Please select a client first");
      return;
    }

    try {
      // Add category to processing set
      setProcessingCategories((prev) => new Set(prev).add(category));

      // Normalize category: spaces and special chars → underscore (e.g. "bedding accessories" → "bedding_accessories", "new & old" → "new_old")
      const normalizedCategory = category.replace(/[^a-zA-Z0-9]+/g, "_").replace(/^_+|_+$/g, "");
      const selectedCategories = [normalizedCategory];
      console.log("Processing single category via scripts:", selectedCategories);

      const response = await runScripts(clientName, selectedCategories);
      console.log("Single category scripts response:", response);

      showSuccess(
        response.message ||
          `Processing started for category "${category}". You can monitor progress from the sync status.`
      );
      
      // Note: Don't remove from processingCategories here - let the polling sync state check handle it
      // The backend will update sync state when scripts complete, and our polling will detect that
    } catch (error) {
      console.error("Error processing single category via scripts:", error);
      const errorData = error.response?.data || {};
      const errorMessage =
        errorData.message ||
        error.message ||
        `Failed to process category "${category}". Please try again.`;
      showError(errorMessage);
      
      // Remove from processing set on error
      setProcessingCategories((prev) => {
        const newSet = new Set(prev);
        newSet.delete(category);
        return newSet;
      });
    }
  };

  // Category table columns
  const categoryColumns = useMemo(
    () => [
      {
        field: "category",
        headerName: "Category",
        width: 250,
        flex: 1,
      },
      {
        field: "totalProducts",
        headerName: "Total Products",
        width: 150,
        flex: 0.8,
        renderCell: (params) => {
          return (
            <div className="px-2 py-1">
              <span className="font-medium">{params.value}</span>
            </div>
          );
        },
      },
      {
        field: "processedProducts",
        headerName: "Processed Products",
        width: 150,
        flex: 0.8,
        renderCell: (params) => {
          return (
            <div className="px-2 py-1">
              <span className="font-medium">{params.row.totalProducts}</span>
            </div>
          );
        },
      },
      {
        field: "actions",
        headerName: "Action",
        width: 150,
        flex: 0.8,
        sortable: false,
        filterable: false,
        renderCell: (params) => {
          const categoryId = params.row.id;
          const isOpen = openCategoryMenuId === categoryId;

          const handleButtonClick = (e) => {
            e.stopPropagation();
            e.preventDefault();
            const rect = e.currentTarget.getBoundingClientRect();
            setCategoryMenuAnchor({
              top: rect.bottom + 4,
              left: rect.right - 192,
              categoryId: categoryId,
            });
            setOpenCategoryMenuId(isOpen ? null : categoryId);
          };

          return (
            <div
              className="relative h-full flex items-center"
              onClick={(e) => {
                e.stopPropagation();
              }}
            >
              <button
                onClick={handleButtonClick}
                onMouseDown={(e) => {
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
    [openCategoryMenuId]
  );

  // Aggregate categories from products
  const categoryData = useMemo(() => {
    if (!products || products.length === 0) return [];

    const categoryMap = new Map();

    products.forEach((product) => {
      if (!product.category) return;

      const categoryName = product.category;
      if (!categoryMap.has(categoryName)) {
        categoryMap.set(categoryName, {
          category: categoryName,
          totalProducts: 0,
          activeProducts: 0,
          inactiveProducts: 0,
          unprocessedCount: 0,
        });
      }

      const categoryData = categoryMap.get(categoryName);
      categoryData.totalProducts += 1;

      if (activeProductIds.has(product.id)) {
        categoryData.activeProducts += 1;
      } else {
        categoryData.inactiveProducts += 1;
      }

      if (product.processing === "UNPROCESSED") {
        categoryData.unprocessedCount += 1;
      }
    });

    return Array.from(categoryMap.values()).map((cat, index) => ({
      ...cat,
      id: `category-${index}`,
      status:
        cat.inactiveProducts === 0
          ? "ACTIVE"
          : cat.activeProducts === 0
          ? "IN ACTIVE"
          : "MIXED",
    }));
  }, [products, activeProductIds]);

  // Filter categories based on search query
  const filteredCategoryData = useMemo(() => {
    if (!categoryQuery.trim()) {
      return categoryData;
    }
    const query = categoryQuery.toLowerCase();
    return categoryData.filter((cat) => {
      const categoryName = (cat.category || "").toString().toLowerCase();
      return categoryName.includes(query);
    });
  }, [categoryData, categoryQuery]);

  if (error && !loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-[20px] font-semibold text-gray-800">
            Manage Category
          </h1>
        </div>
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
              Error Loading Categories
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

  if (!loading && !error && products.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-[20px] font-semibold text-gray-800">
            Manage Category
          </h1>
        </div>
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
              No Categories Available
            </h3>
            <p className="text-gray-500 mb-8">
              It looks like you haven't synced your data yet. Please sync your data to view categories.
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
      {/* Loading Overlay for Category Toggle */}
      {togglingCategoryId &&
        createPortal(
          <div className="fixed inset-0 bg-black bg-opacity-50 z-[9998] flex items-center justify-center">
            <div className="bg-white rounded-lg p-8 flex flex-col items-center gap-4 shadow-xl">
              <div className="relative w-16 h-16">
                <div className="absolute inset-0 border-4 border-blue-200 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
              </div>
              <p className="text-gray-700 font-medium text-center">
                {togglingCategoryAction === "ACTIVE"
                  ? `Activating all products in "${togglingCategoryId}" category...`
                  : `Deactivating all products in "${togglingCategoryId}" category...`}
                <br />
                <span className="text-sm text-gray-500">
                  Please wait while we process your request
                </span>
              </p>
            </div>
          </div>,
          document.body
        )}

      {/* Loading Overlay for Nudge Quality */}
      {runningNudgeQuality &&
        createPortal(
          <div className="fixed inset-0 bg-black bg-opacity-50 z-[9998] flex items-center justify-center">
            <div className="bg-white rounded-lg p-8 flex flex-col items-center gap-4 shadow-xl">
              <div className="relative w-16 h-16">
                <div className="absolute inset-0 border-4 border-blue-200 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
              </div>
              <p className="text-gray-700 font-medium text-center">
                Loading nudge quality data...
                <br />
                <span className="text-sm text-gray-500">
                  Fetching from bucket
                </span>
              </p>
            </div>
          </div>,
          document.body
        )}

      <div className="mb-6">
        <h1 className="text-[20px] font-semibold text-gray-800">
          Manage Category
        </h1>
      </div>

      <div className="flex-1 min-h-0 flex flex-col">
        {/* Stat tiles */}

        <div className="relative rounded-2xl bg-white shadow-sm border border-gray-200 mb-6 flex flex-col p-6">
          {/* Search Bar */}
          <div className="mb-4">
            <div className="relative max-w-[345px]">
              <input
                type="text"
                placeholder="Search categories..."
                value={categoryQuery}
                onChange={(e) => setCategoryQuery(e.target.value)}
                className="w-full pl-4 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1994BE] focus:border-[#1994BE]"
              />
            </div>
          </div>

          <div>
            <DataGrid
              rows={filteredCategoryData}
              columns={categoryColumns}
              loading={loading}
              pageSize={10}
              pageSizeOptions={[10, 25, 50]}
              disableColumnFilter
              disableColumnMenu={false}
              autoHeight={true}
              sx={{
                "& .MuiDataGrid-root": {
                  border: "none",
                },
                "& .MuiDataGrid-cell:focus": {
                  outline: "none",
                },
                "& .MuiDataGrid-row:hover": {
                  cursor: "default",
                },
              }}
            />
          </div>

          {/* Category Action Menu Portal */}
          {openCategoryMenuId &&
            categoryMenuAnchor &&
            categoryMenuAnchor.categoryId === openCategoryMenuId &&
            createPortal(
              <>
                <div
                  className="fixed inset-0 z-[1000]"
                  onClick={() => {
                    setOpenCategoryMenuId(null);
                    setCategoryMenuAnchor(null);
                  }}
                  style={{ cursor: "default" }}
                />
                <div
                  className="fixed w-48 rounded-lg bg-white border border-gray-200 shadow-lg z-[1001]"
                  style={{
                    top: `${categoryMenuAnchor.top}px`,
                    left: `${categoryMenuAnchor.left}px`,
                  }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="py-1">
                    {(() => {
                      const categoryRow = categoryData.find(
                        (c) => c.id === openCategoryMenuId
                      );
                      console.log("categoryRow", categoryRow);
                      console.log("categoryData", categoryData);
                      if (!categoryRow) return null;

                      const hasUnprocessed =
                        (categoryRow.unprocessedCount || 0) > 0;

                      if (hasUnprocessed) {
                        const isProcessing = processingCategories.has(categoryRow.category);
                        return (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleProcessCategory(categoryRow.category);
                            }}
                            disabled={isProcessing}
                            className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {isProcessing ? "Processing..." : "Process"}
                          </button>
                        );
                      }

                      return (
                        <>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggleCategoryStatus(
                                categoryRow.category,
                                "ACTIVE"
                              );
                            }}
                            disabled={
                              togglingCategoryId === categoryRow.category
                            }
                            className="w-full text-left px-4 py-2 text-sm text-gray-700 bg-white hover:bg-green-100 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-3"
                          >
                            <div className="w-5 h-5 flex items-center justify-center flex-shrink-0">
                              <img src={ActivateIcon} alt="Activate" className="w-5 h-5 text-gray-500" />
                            </div>
                            <span className={togglingCategoryId === categoryRow.category ? "text-gray-500" : "text-gray-700"}>
                              {togglingCategoryId === categoryRow.category
                                ? "Activating..."
                                : "Activate"}
                            </span>
                          </button>
                          <div className="border-t border-gray-200 my-1"></div>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggleCategoryStatus(
                                categoryRow.category,
                                "IN ACTIVE"
                              );
                            }}
                            disabled={
                              togglingCategoryId === categoryRow.category
                            }
                            className="w-full text-left px-4 py-2 text-sm text-gray-700 bg-white hover:bg-red-100 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-3"
                          >
                            <div className="w-5 h-5 flex items-center justify-center flex-shrink-0">
                              <img src={DeactivateIcon} alt="Deactivate" className="w-5 h-5 text-gray-500" />
                            </div>
                            <span className={togglingCategoryId === categoryRow.category ? "text-gray-500" : "text-gray-700"}>
                              {togglingCategoryId === categoryRow.category
                                ? "Deactivating..."
                                : "Deactivate"}
                            </span>
                          </button>
                          <div className="border-t border-gray-200 my-1"></div>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCategoryNudgeQuality(
                                categoryRow.category
                              );
                            }}
                            disabled={runningNudgeQuality}
                            className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-3"
                          >
                            <div className="w-5 h-5 flex items-center justify-center flex-shrink-0">
                              <img src={NudgeQualityIcon} alt="Nudge Quality" className="w-5 h-5 text-gray-500" />
                            </div>
                            <span className={runningNudgeQuality ? "text-gray-500" : "text-gray-700"}>
                              {runningNudgeQuality
                                ? "Running..."
                                : "Nudge Quality"}
                            </span>
                          </button>
                        </>
                      );
                    })()}
                  </div>
                </div>
              </>,
              document.body
            )}
        </div>
      </div>
    </div>
  );
}
