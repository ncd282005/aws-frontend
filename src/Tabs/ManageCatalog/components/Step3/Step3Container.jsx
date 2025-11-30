import ProductListing from "./ProductListing";
import CategoryListing from "./CategoryListing";
import loaderImage from "../../../../assets/loader-skeleton.gif";

export default function Step3Container({
  isSyncingPipeline,
  pipelineStatusState,
  processedProducts,
  fetchingProcessedProducts,
  processedProductsError,
  loadProcessedProducts,
  categoryProducts,
  isFetchingCategoryProducts,
  categoryProductsError,
  allCategoriesSelected,
  allProductsSelected,
  setProcessedProducts,
  setCategoryProducts,
  isRunningScripts,
  scriptsError,
  scriptsSuccess,
}) {
  // Show loading/syncing state
  if (
    isSyncingPipeline ||
    pipelineStatusState === "syncing" ||
    pipelineStatusState === "pending"
  ) {
    return (
      <div className="space-y-8">
        <div className="bg-[#FFA5001A] border border-orange-200 rounded-lg p-4">
          <div className="flex items-center">
            <div className="w-8 h-8 bg-[#FFA500] rounded-full flex items-center justify-center mr-3"></div>
            <span className="text-[#3D4344] font-medium">
              Data is syncing, please do not refresh the page.
            </span>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center space-y-4">
          <img
            src={loaderImage}
            alt="Data is syncing"
            className="w-96 h-96 object-cover"
          />
        </div>

        {categoryProducts.length > 0 && (
          <ProductListing
            categoryProductsError={categoryProductsError}
            isFetchingCategoryProducts={isFetchingCategoryProducts}
            categoryProducts={categoryProducts}
            allProductsSelected={allProductsSelected}
            setCategoryProducts={setCategoryProducts}
          />
        )}
      </div>
    );
  }

  // Show scripts running state
  if (isRunningScripts) {
    return (
      <div className="space-y-8">
        <div className="bg-[#FFA5001A] border border-orange-200 rounded-lg p-4">
          <div className="flex items-center">
            <div className="w-8 h-8 bg-[#FFA500] rounded-full flex items-center justify-center mr-3">
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            </div>
            <span className="text-[#3D4344] font-medium">
              Scripts are running, please do not refresh the page. This may take several minutes.
            </span>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center space-y-4">
          <img
            src={loaderImage}
            alt="Scripts are running"
            className="w-96 h-96 object-cover"
          />
          <p className="text-sm text-gray-600">
            Running r1.sh and r2 scripts...
          </p>
        </div>

        {categoryProducts.length > 0 && (
          <ProductListing
            categoryProductsError={categoryProductsError}
            isFetchingCategoryProducts={isFetchingCategoryProducts}
            categoryProducts={categoryProducts}
            allProductsSelected={allProductsSelected}
            setCategoryProducts={setCategoryProducts}
          />
        )}
      </div>
    );
  }

  // Show success/error messages for scripts
  if (scriptsError || scriptsSuccess) {
    return (
      <div className="space-y-6">
        {scriptsError && (
          <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {scriptsError}
          </div>
        )}

        {scriptsSuccess && (
          <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            {scriptsSuccess.message}
          </div>
        )}

        {categoryProducts.length === 0 && (
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
            {processedProducts.length > 0 && (
              <CategoryListing
                processedProducts={processedProducts}
                allCategoriesSelected={allCategoriesSelected}
                setProcessedProducts={setProcessedProducts}
                fetchingProcessedProducts={fetchingProcessedProducts}
                processedProductsError={processedProductsError}
                loadProcessedProducts={loadProcessedProducts}
              />
            )}
          </div>
        )}

        {categoryProducts.length > 0 && (
          <ProductListing
            categoryProductsError={categoryProductsError}
            isFetchingCategoryProducts={isFetchingCategoryProducts}
            categoryProducts={categoryProducts}
            allProductsSelected={allProductsSelected}
            setCategoryProducts={setCategoryProducts}
          />
        )}
      </div>
    );
  }

  // Show success state with category/products listing
  if (!isSyncingPipeline && pipelineStatusState === "success") {
    return (
      <div className="space-y-6">
        {categoryProducts.length === 0 && (
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
            {processedProducts.length > 0 && (
              <CategoryListing
                processedProducts={processedProducts}
                allCategoriesSelected={allCategoriesSelected}
                setProcessedProducts={setProcessedProducts}
                fetchingProcessedProducts={fetchingProcessedProducts}
                processedProductsError={processedProductsError}
                loadProcessedProducts={loadProcessedProducts}
              />
            )}
          </div>
        )}

        {categoryProducts.length > 0 && (
          <ProductListing
            categoryProductsError={categoryProductsError}
            isFetchingCategoryProducts={isFetchingCategoryProducts}
            categoryProducts={categoryProducts}
            allProductsSelected={allProductsSelected}
            setCategoryProducts={setCategoryProducts}
          />
        )}
      </div>
    );
  }

  return null;
}

