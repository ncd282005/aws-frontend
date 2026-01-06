import { useState, useEffect, useCallback, useRef } from "react";
import {
  fetchProcessedProductsSummary,
  fetchProcessedCategoryDetails,
} from "../../../services/api/catalogService";

export const useProcessedProducts = (pipelineStatusState, clientName) => {
  const [processedProducts, setProcessedProducts] = useState([]);
  const [fetchingProcessedProducts, setFetchingProcessedProducts] =
    useState(false);
  const [processedProductsError, setProcessedProductsError] = useState(null);
  const [categoryProducts, setCategoryProducts] = useState([]);
  const [isFetchingCategoryProducts, setIsFetchingCategoryProducts] =
    useState(false);
  const [categoryProductsError, setCategoryProductsError] = useState(null);
  const lastPipelineStatusRef = useRef(null);
  const hasLoadedForCurrentSuccessRef = useRef(false);

  const loadProcessedProducts = useCallback(async () => {
    setFetchingProcessedProducts(true);
    setProcessedProductsError(null);
    setCategoryProducts([]);
    setCategoryProductsError(null);
    try {
      const response = await fetchProcessedProductsSummary(clientName);
      if (response?.status && Array.isArray(response?.data)) {
        setProcessedProducts(
          response.data.map((item) => ({
            ...item,
            _selected: false,
          }))
        );
      } else {
        throw new Error(response?.message || "Failed to fetch processed data");
      }
    } catch (error) {
      console.error("Failed to fetch processed products:", error);
      setProcessedProductsError(
        error.response?.data?.message ||
          error.message ||
          "Unable to fetch processed products summary."
      );
    } finally {
      setFetchingProcessedProducts(false);
    }
  }, [clientName]);

  const loadCategoryProducts = useCallback(
    async (selectedCategories) => {
      setCategoryProducts([]);
      setCategoryProductsError(null);
      setIsFetchingCategoryProducts(true);

      try {
        const response = await fetchProcessedCategoryDetails(
          selectedCategories,
          clientName
        );

        if (response?.status && Array.isArray(response?.data)) {
          setCategoryProducts(
            response.data.map((item, index) => ({
              ...item,
              _selected: false,
              _id: `${item.category || "cat"}-${index}`,
            }))
          );
        } else {
          throw new Error(
            response?.message || "Failed to fetch category products."
          );
        }

        if (response?.missingCategories?.length) {
          setCategoryProductsError(
            `Unable to load products for: ${response.missingCategories.join(
              ", "
            )}`
          );
        }
      } catch (error) {
        console.error("Failed to fetch category products:", error);
        setCategoryProductsError(
          error.response?.data?.message ||
            error.message ||
            "Unable to fetch selected category products."
        );
      } finally {
        setIsFetchingCategoryProducts(false);
      }
    },
    [clientName]
  );

  useEffect(() => {
    // Clear processed products when pipeline status changes from "success" to something else
    // This ensures old data is cleared when starting a new pipeline run
    if (
      lastPipelineStatusRef.current === "success" &&
      pipelineStatusState !== "success"
    ) {
      console.log("[useProcessedProducts] Pipeline status changed from success to " + pipelineStatusState + ", clearing processed products");
      setProcessedProducts([]);
      setCategoryProducts([]);
      setProcessedProductsError(null);
      setCategoryProductsError(null);
      hasLoadedForCurrentSuccessRef.current = false; // Reset the loaded flag
    }
    
    // Also clear data when pipeline status changes from any state to "idle" or "pending"
    // This handles the case when a new CSV is uploaded and pipeline is reset
    if (
      (pipelineStatusState === "idle" || pipelineStatusState === "pending") &&
      lastPipelineStatusRef.current !== null &&
      lastPipelineStatusRef.current !== "idle" &&
      lastPipelineStatusRef.current !== "pending"
    ) {
      console.log("[useProcessedProducts] Pipeline reset to " + pipelineStatusState + ", clearing processed products");
      setProcessedProducts([]);
      setCategoryProducts([]);
      setProcessedProductsError(null);
      setCategoryProductsError(null);
      hasLoadedForCurrentSuccessRef.current = false; // Reset the loaded flag
    }
    
    // Update the ref to track the current status
    lastPipelineStatusRef.current = pipelineStatusState;
    
    // Load processed products when pipeline status becomes "success"
    // Only load if we haven't already loaded for this success state (prevents infinite loops)
    // This ensures we get fresh data after each pipeline run, but only once per success state
    if (
      pipelineStatusState === "success" &&
      !hasLoadedForCurrentSuccessRef.current &&
      !fetchingProcessedProducts
    ) {
      console.log("[useProcessedProducts] Pipeline success detected, loading processed products from bucket...");
      hasLoadedForCurrentSuccessRef.current = true;
      loadProcessedProducts();
    }
  }, [
    pipelineStatusState,
    fetchingProcessedProducts,
    loadProcessedProducts,
  ]);

  const resetProcessedProducts = useCallback(() => {
    console.log("[useProcessedProducts] Resetting processed products - clearing data and resetting flags");
    setProcessedProducts([]);
    setProcessedProductsError(null);
    setCategoryProducts([]);
    setCategoryProductsError(null);
    // Reset the loaded flag so that when new pipeline completes, fresh data will be loaded
    hasLoadedForCurrentSuccessRef.current = false;
    // Reset the last pipeline status ref to ensure proper state tracking
    lastPipelineStatusRef.current = null;
  }, []);

  return {
    processedProducts,
    fetchingProcessedProducts,
    processedProductsError,
    categoryProducts,
    isFetchingCategoryProducts,
    categoryProductsError,
    loadProcessedProducts,
    loadCategoryProducts,
    setProcessedProducts,
    setCategoryProducts,
    resetProcessedProducts,
  };
};

