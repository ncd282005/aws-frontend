import { useState } from "react";
import { uploadCsvToS3, uploadJsonConfig, runScripts } from "../../services/api";
import { useCsvFile } from "./hooks/useCsvFile";
import { usePipelinePolling } from "./hooks/usePipelinePolling";
import { useSyncErrors } from "./hooks/useSyncErrors";
import { useProcessedProducts } from "./hooks/useProcessedProducts";
import { createJsonConfig } from "./utils/configUtils";
import { formatFileSize } from "./utils/csvUtils";
import Step1 from "./components/Step1/Step1";
import Step2 from "./components/Step2/Step2";
import Step3Container from "./components/Step3/Step3Container";
import ProgressSteps from "./components/ProgressSteps";
import ActionButtons from "./components/ActionButtons";
import SyncError from "./SyncError";

const PIPELINE_CLIENT_NAME = "gardenia";

export default function ManageCatalog() {
  const [urlType, setUrlType] = useState("single");
  const [activeStep, setActiveStep] = useState(1);
  const [url, setUrl] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [lastSyncDate] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState(null);
  const [uploadSuccess, setUploadSuccess] = useState(null);
  const [fieldMappings, setFieldMappings] = useState({});
  const [isRunningScripts, setIsRunningScripts] = useState(false);
  const [scriptsError, setScriptsError] = useState(null);
  const [scriptsSuccess, setScriptsSuccess] = useState(null);

  // Custom hooks
  const { csvFile, csvColumns, csvFirstRowData, handleParseCsv, clearCsvFile } =
    useCsvFile();

  const {
    pipelineStatusState,
    isSyncingPipeline,
    startPipelinePolling,
    resetPipelineState,
  } = usePipelinePolling(PIPELINE_CLIENT_NAME);

  const { syncErrorPayload, lastErrorCheck, clearSyncErrors } =
    useSyncErrors(pipelineStatusState);

  const {
    processedProducts,
    fetchingProcessedProducts,
    processedProductsError,
    loadProcessedProducts,
    categoryProducts,
    isFetchingCategoryProducts,
    categoryProductsError,
    loadCategoryProducts,
    setProcessedProducts,
    setCategoryProducts,
    resetProcessedProducts,
  } = useProcessedProducts(pipelineStatusState, PIPELINE_CLIENT_NAME);

  const steps = [
    {
      id: 1,
      title: "Choose Sync Method",
      subtitle: "Select how you want to sync your data",
      active: activeStep === 1,
      actionTitle: "Next: Map Data",
      disableAction: !csvFile,
    },
    {
      id: 2,
      title: "Map Data",
      subtitle: "Match your fields with the catalog format",
      active: activeStep === 2,
      actionTitle: "Sync Now",
      disableAction: false,
    },
    {
      id: 3,
      title: "Sync Completed",
      subtitle: "All records are now up to date",
      active: activeStep === 3,
      actionTitle: "Next",
      disableAction: false,
    },
  ];

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleParseCsv(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleParseCsv(e.target.files[0]);
    }
  };

  const handleSampleCSVDownload = () => {
    const link = document.createElement("a");
    link.href = "/sample-catalog.csv";
    link.download = "sample-catalog.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleClearSelectedFile = () => {
    clearCsvFile();
    setUploadError(null);
    setUploadSuccess(null);
  };

  const handleNext = async () => {
    // Step 2: Upload CSV and JSON to S3, then start pipeline polling
    if (activeStep === 2 && csvFile) {
      resetPipelineState();
      resetProcessedProducts();
      setUploading(true);
      setUploadError(null);
      setUploadSuccess(null);

      try {
        // Upload CSV first
        const csvResponse = await uploadCsvToS3(csvFile);

        if (csvResponse.status) {
          console.log("CSV uploaded to S3:", csvResponse.data);

          // Create and upload JSON configuration
          const jsonConfig = createJsonConfig(fieldMappings);
          const jsonFileName = csvResponse.data.fileName.replace(
            ".csv",
            ".json"
          );

          const jsonResponse = await uploadJsonConfig(
            jsonConfig,
            jsonFileName,
            csvResponse.data.uploadDate
          );

          if (jsonResponse.status) {
            setUploadSuccess({
              message: "CSV and configuration uploaded successfully",
              s3Url: csvResponse.data?.s3Url,
              fileName: csvResponse.data?.fileName,
            });
            console.log("JSON config uploaded to S3:", jsonResponse.data);

            // Proceed to step 3 and start pipeline polling
            console.log("[ManageCatalog] Both CSV and JSON uploaded successfully. Starting pipeline polling...");
            setActiveStep(3);
            // Start pipeline polling immediately after successful upload
            startPipelinePolling();
          } else {
            throw new Error(jsonResponse.message || "JSON upload failed");
          }
        } else {
          throw new Error(csvResponse.message || "Upload failed");
        }
      } catch (error) {
        console.error("Error uploading files:", error);
        setUploadError(
          error.response?.data?.message ||
            error.message ||
            "Failed to upload files. Please try again."
        );
        alert(
          error.response?.data?.message ||
            error.message ||
            "Failed to upload files. Please try again."
        );
      } finally {
        setUploading(false);
      }
      return;
    }

    // Step 3: Handle different phases
    if (activeStep === 3) {
      // If sync errors are showing, clicking "Next" should clear errors and proceed
      if (syncErrorPayload) {
        clearSyncErrors();
        // After clearing errors, proceed based on pipeline status
        // If pipeline is successful, categories will show automatically
        return;
      }

      // Phase 1: Pipeline is syncing - clicking "Next" should proceed to categories view
      // (categories will be shown once pipeline succeeds, or user can proceed)
      if (
        isSyncingPipeline ||
        pipelineStatusState === "syncing" ||
        pipelineStatusState === "pending"
      ) {
        // Allow proceeding - categories will show when pipeline succeeds
        // The pipeline polling will continue in background
        return;
      }

      // Phase 2: Pipeline succeeded, show categories - proceed to products view
      // Only check for category selection when categories are actually visible (no errors showing)
      if (
        pipelineStatusState === "success" &&
        categoryProducts.length === 0 &&
        !syncErrorPayload &&
        processedProducts.length > 0
      ) {
        const selectedCategories = processedProducts
          .filter((item) => item._selected)
          .map((item) => item.category);

        if (selectedCategories.length === 0) {
          alert("Select at least one category to process.");
          return;
        }

        loadCategoryProducts(selectedCategories);
        return;
      }

      // Phase 3: Products are showing - this is "Process Now"
      if (categoryProducts.length > 0) {
        // Get selected categories from processedProducts
        const selectedCategories = processedProducts
          .filter((item) => item._selected)
          .map((item) => item.category);

        if (selectedCategories.length === 0) {
          alert("Please select at least one category to process.");
          return;
        }

        // Run the scripts
        setIsRunningScripts(true);
        setScriptsError(null);
        setScriptsSuccess(null);

        try {
          const response = await runScripts(PIPELINE_CLIENT_NAME, selectedCategories);
          
          if (response.status) {
            setScriptsSuccess({
              message: response.message || "Scripts executed successfully",
            });
            alert("Scripts executed successfully!");
          } else {
            throw new Error(response.message || "Script execution failed");
          }
        } catch (error) {
          console.error("Error running scripts:", error);
          const errorMessage =
            error.response?.data?.message ||
            error.message ||
            "Failed to run scripts. Please try again.";
          setScriptsError(errorMessage);
          alert(errorMessage);
        } finally {
          setIsRunningScripts(false);
        }
        return;
      }
    }

    // For other steps, just proceed normally
    setActiveStep((prev) => prev + 1);
  };

  const handleCancel = () => {
    if (activeStep === 3) {
      resetPipelineState();
      resetProcessedProducts();
    }
    setActiveStep((prev) => Math.max(1, prev - 1));
  };

  // Determine button text and disabled state
  const getPrimaryActionLabel = () => {
    if (uploading) {
      return "Uploading...";
    }
    if (activeStep === 3) {
      // If sync errors are showing, button should say "Next"
      if (syncErrorPayload) {
        return "Next";
      }
      // Phase 1: Pipeline is syncing
      if (
        isSyncingPipeline ||
        pipelineStatusState === "syncing" ||
        pipelineStatusState === "pending"
      ) {
        return "Next";
      }
      // Phase 2: Pipeline succeeded, showing categories
      if (pipelineStatusState === "success" && categoryProducts.length === 0) {
        if (fetchingProcessedProducts) {
          return "Loading Categories...";
        }
        return "Next";
      }
      // Phase 3: Products are showing
      if (categoryProducts.length > 0) {
        if (isFetchingCategoryProducts) {
          return "Fetching Products...";
        }
        if (isRunningScripts) {
          return "Processing...";
        }
        return "Process Now";
      }
    }
    return steps[activeStep - 1].actionTitle;
  };

  const isPrimaryActionDisabled = () => {
    const currentStep = steps[activeStep - 1];

    if (currentStep.disableAction || uploading) {
      return true;
    }

    if (activeStep === 3) {
      // Phase 1: Allow "Next" during syncing (button enabled)
      if (
        isSyncingPipeline ||
        pipelineStatusState === "syncing" ||
        pipelineStatusState === "pending"
      ) {
        return false; // Enabled during syncing
      }
      // Phase 2: Disable if loading categories or no categories available yet
      if (pipelineStatusState === "success" && categoryProducts.length === 0) {
        return fetchingProcessedProducts || processedProducts.length === 0;
      }
      // Phase 3: Disable if fetching products or running scripts
      if (categoryProducts.length > 0) {
        return isFetchingCategoryProducts || isRunningScripts;
      }
    }

    return false;
  };

  const showCancelButton = (activeStep === 1 && lastSyncDate) || activeStep > 1;

  const allCategoriesSelected =
    processedProducts.length > 0 &&
    processedProducts.every((item) => item._selected);

  const allProductsSelected =
    categoryProducts.length > 0 &&
    categoryProducts.every((item) => item._selected);

  if (lastSyncDate) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-gray-800">Sync</h1>
        </div>
        <div className="space-y-4">
          <div className="flex items-center justify-between rounded-full border border-gray-200 bg-white px-6 py-4 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center mr-3">
                <span className="text-white text-sm">✓</span>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">
                  Last Synced CSV By ·{" "}
                  <span className="font-semibold text-gray-900">
                    2025-09-15 12:45 PM
                  </span>
                </p>
              </div>
            </div>
            <button className="rounded-full bg-cyan-600 px-6 py-2 text-sm font-medium text-white shadow-sm hover:bg-cyan-700">
              Upload CSV
            </button>
          </div>

          <div className="flex items-center justify-between rounded-3xl border border-gray-200 bg-white px-6 py-6 shadow-sm">
            <div>
              <h3 className="text-base font-semibold text-gray-800">
                Do you need to sync as a new?
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Select the layout where this file&apos;s records will be stored.
              </p>
            </div>
            <button className="rounded-full border border-cyan-600 px-6 py-2 text-sm font-medium text-cyan-600 hover:bg-cyan-50">
              Start Sync Process
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      <div className="flex-1 space-y-6 pb-24">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-semibold text-gray-800 mb-6">
            Sync Data
          </h1>
        </div>

        {/* Progress Steps */}
        <ProgressSteps steps={steps} activeStep={activeStep} />

        {/* Step Content */}
        {activeStep === 1 && (
          <Step1
            csvFile={csvFile}
            uploadSuccess={uploadSuccess}
            uploadError={uploadError}
            uploading={uploading}
            dragActive={dragActive}
            urlType={urlType}
            url={url}
            formatFileSize={formatFileSize}
            onSampleCsvDownload={handleSampleCSVDownload}
            onDrag={handleDrag}
            onDrop={handleDrop}
            onFileSelect={handleFileSelect}
            onClearFile={handleClearSelectedFile}
            onUrlTypeChange={setUrlType}
            onUrlChange={setUrl}
          />
        )}

        {activeStep === 2 && !syncErrorPayload && (
          <Step2
            csvColumns={csvColumns}
            csvFirstRowData={csvFirstRowData}
            onFieldMappingsChange={setFieldMappings}
          />
        )}

        {activeStep === 3 && !syncErrorPayload && (
          <Step3Container
            isSyncingPipeline={isSyncingPipeline}
            pipelineStatusState={pipelineStatusState}
            processedProducts={processedProducts}
            fetchingProcessedProducts={fetchingProcessedProducts}
            processedProductsError={processedProductsError}
            loadProcessedProducts={loadProcessedProducts}
            categoryProducts={categoryProducts}
            isFetchingCategoryProducts={isFetchingCategoryProducts}
            categoryProductsError={categoryProductsError}
            allCategoriesSelected={allCategoriesSelected}
            allProductsSelected={allProductsSelected}
            setProcessedProducts={setProcessedProducts}
            setCategoryProducts={setCategoryProducts}
            isRunningScripts={isRunningScripts}
            scriptsError={scriptsError}
            scriptsSuccess={scriptsSuccess}
          />
        )}

        {syncErrorPayload && (
          <div className="mt-8">
            <SyncError
              message={syncErrorPayload.message}
              errors={syncErrorPayload.errors}
              stats={syncErrorPayload.stats}
              lastCheckedAt={
                lastErrorCheck
                  ? new Date(lastErrorCheck).toLocaleString()
                  : undefined
              }
              downloadUrl={syncErrorPayload.downloadUrl}
            />
          </div>
        )}
      </div>

      {/* Sticky Action Buttons */}
      <ActionButtons
        showCancelButton={showCancelButton}
        activeStep={activeStep}
        isPrimaryActionDisabled={isPrimaryActionDisabled()}
        primaryActionLabel={getPrimaryActionLabel()}
        onCancel={handleCancel}
        onNext={handleNext}
      />
    </div>
  );
}
