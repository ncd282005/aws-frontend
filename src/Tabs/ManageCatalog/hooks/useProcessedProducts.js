import { useState, useEffect, useCallback } from "react";
import {
  fetchProcessedProductsSummary,
  fetchProcessedCategoryDetails,
} from "../../../services/api";

export const useProcessedProducts = (pipelineStatusState, clientName) => {
  const [processedProducts, setProcessedProducts] = useState([]);
  const [fetchingProcessedProducts, setFetchingProcessedProducts] =
    useState(false);
  const [processedProductsError, setProcessedProductsError] = useState(null);
  const [categoryProducts, setCategoryProducts] = useState([]);
  const [isFetchingCategoryProducts, setIsFetchingCategoryProducts] =
    useState(false);
  const [categoryProductsError, setCategoryProductsError] = useState(null);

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
    if (
      pipelineStatusState === "success" &&
      processedProducts.length === 0 &&
      !fetchingProcessedProducts
    ) {
      loadProcessedProducts();
    }
  }, [
    pipelineStatusState,
    processedProducts.length,
    fetchingProcessedProducts,
    loadProcessedProducts,
  ]);

  const resetProcessedProducts = useCallback(() => {
    setProcessedProducts([]);
    setProcessedProductsError(null);
    setCategoryProducts([]);
    setCategoryProductsError(null);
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

