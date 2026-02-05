import ProductListing from "./ProductListing";
import CategoryListing from "./CategoryListing";
import loaderImage from "../../../../assets/loader-skeleton.gif";
import { FiAlertTriangle as AlertIcon } from "react-icons/fi";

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
            <div className="w-8 h-8 bg-[#FFA500] rounded-full flex items-center justify-center mr-3">
              <AlertIcon className="w-5 h-5 text-white" />
            </div>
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

  // Show scripts running state - only loader, no table
  if (isRunningScripts) {
    return (
      <div className="space-y-8">
        <div className="bg-[#FFA5001A] border border-orange-200 rounded-lg p-4">
          <div className="flex items-center">
            <div className="w-8 h-8 bg-[#FFA500] rounded-full flex items-center justify-center mr-3">
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            </div>
            <span className="text-[#3D4344] font-medium">
              Products are being processed, please do not refresh the page. This may take several minutes.
            </span>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center space-y-4">
          <img
            src={loaderImage}
            alt="Products are being processed"
            className="w-96 h-96 object-cover"
          />
          <p className="text-sm text-gray-600">
            Running product processing tasks...
          </p>
        </div>
      </div>
    );
  }

  // Show success message for scripts completion (before redirect)
  if (scriptsSuccess) {
    return (
      <div className="space-y-8">
        <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-6">
          <div className="flex items-center">
            <div className="w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center mr-3">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <div>
              <span className="text-emerald-800 font-semibold text-base">
                {scriptsSuccess.message}
              </span>
              <p className="text-emerald-700 text-sm mt-1">
                Redirecting to Manage Products...
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center space-y-4">
          <div className="w-16 h-16 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  // Show success state with category/products listing
  // Only show category listing when pipeline is actually successful AND not syncing
  // This ensures we don't show old data when a new CSV is uploaded
  if (!isSyncingPipeline && pipelineStatusState === "success" && !isRunningScripts) {
    return (
      <div className="space-y-6">
        {categoryProducts.length === 0 && (
          <>
            {/* Success Badge */}
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center">
              <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center mr-3 flex-shrink-0">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div className="flex items-center gap-2 flex-1">
                <div className="flex items-center gap-1">
                  <span className="text-xl">🎉</span>
                </div>
                <span className="text-gray-700 font-medium">
                  Data synchronization finished. You may now verify the data and continue your process.
                </span>
              </div>
            </div>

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
          </>
        )}

        {categoryProducts.length > 0 && (
          <>
            {/* Success Badge */}
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center">
              <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center mr-3 flex-shrink-0">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div className="flex items-center gap-2 flex-1">
                <div className="flex items-center gap-1">
                  <span className="text-xl">🎉</span>
                </div>
                <span className="text-gray-700 font-medium">
                  Data synchronization finished. You may now verify the data and continue your process.
                </span>
              </div>
            </div>

            <ProductListing
              categoryProductsError={categoryProductsError}
              isFetchingCategoryProducts={isFetchingCategoryProducts}
              categoryProducts={categoryProducts}
              allProductsSelected={allProductsSelected}
              setCategoryProducts={setCategoryProducts}
            />
          </>
        )}
      </div>
    );
  }

  return null;
}

