import { useState, useEffect, useRef, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  uploadCsvToS3,
  uploadJsonConfig,
  runScripts,
} from "../../services/api/catalogService";
import {
  getSyncState,
  saveSyncState,
} from "../../services/api/syncStateService";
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
import { useClient } from "../../contexts/ClientContext";
import { useSnackbar } from "../../contexts/SnackbarContext";
import Swal from "sweetalert2";

// System fields that need to be mapped (matching Step2.jsx)
const systemFields = [
  "handle",
  "tags",
  "price",
  "title",
  "product_category",
  "body_html",
  "vendor",
  "product_type",
  "variant_title",
  "compare_at_price",
  "available",
  "seo_description",
];

export default function ManageCatalog() {
  const navigate = useNavigate();
  const { clientName, s3BucketName } = useClient();
  const { showError } = useSnackbar();
  const [urlType, setUrlType] = useState("single");
  const [activeStep, setActiveStep] = useState(1);
  const [url, setUrl] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [lastSyncDate, setLastSyncDate] = useState(null);
  const [loadingSyncState, setLoadingSyncState] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState(null);
  const [uploadSuccess, setUploadSuccess] = useState(null);
  const [fieldMappings, setFieldMappings] = useState({});
  const [isRunningScripts, setIsRunningScripts] = useState(false);
  const [scriptsError, setScriptsError] = useState(null);
  const [scriptsSuccess, setScriptsSuccess] = useState(null);
  const [scriptErrorPayload, setScriptErrorPayload] = useState(null); // For r1/r2 failures in SyncError format
  const redirectInitiatedRef = useRef(false);

  // Custom hooks
  const { csvFile, csvColumns, csvFirstRowData, handleParseCsv, clearCsvFile } =
    useCsvFile();

  const {
    pipelineStatusState,
    isSyncingPipeline,
    startPipelinePolling,
    resetPipelineState,
  } = usePipelinePolling(s3BucketName, null);

  const { syncErrorPayload, lastErrorCheck, clearSyncErrors } = useSyncErrors(
    pipelineStatusState,
    s3BucketName
  );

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
  } = useProcessedProducts(pipelineStatusState, s3BucketName);

  // Check if all field mappings are filled
  const areAllMappingsFilled = useMemo(() => {
    // Check if CSV file is uploaded
    if (!csvFile || csvColumns.length === 0) {
      return false;
    }

    console.log("fieldMappings", fieldMappings);
    console.log("systemFields", systemFields);
    console.log(
      "result",
      systemFields.every((fieldKey) => {
        const mapping = fieldMappings[fieldKey];
        return mapping && mapping.target && mapping.target.trim() !== "";
      })
    );

    // Check if all system fields have a non-empty target mapping
    return systemFields.every((fieldKey) => {
      const mapping = fieldMappings[fieldKey];
      return mapping && mapping.target && mapping.target.trim() !== "";
    });
  }, [csvFile, csvColumns, fieldMappings]);

  const steps = useMemo(
    () => [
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
        disableAction: !areAllMappingsFilled,
      },
      {
        id: 3,
        title: "Sync Completed",
        subtitle: "All records are now up to date",
        active: activeStep === 3,
        actionTitle: "Next",
        disableAction: false,
      },
    ],
    [activeStep, csvFile, areAllMappingsFilled]
  );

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
        if (!clientName || !s3BucketName) {
          alert("Please select a client first");
          return;
        }

        // Save sync state - user clicked "Sync Now" on step 2
        try {
          await saveSyncState({
            clientName,
            currentStep: 2,
            status: "in_progress",
            fieldMappings,
          });
        } catch (syncError) {
          console.error("Error saving sync state:", syncError);
          // Continue even if sync state save fails
        }

        // Upload CSV first
        const csvResponse = await uploadCsvToS3(csvFile, s3BucketName);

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
            csvResponse.data.uploadDate,
            s3BucketName
          );

          if (jsonResponse.status) {
            setUploadSuccess({
              message: "CSV and configuration uploaded successfully",
              s3Url: csvResponse.data?.s3Url,
              fileName: csvResponse.data?.fileName,
            });
            console.log("JSON config uploaded to S3:", jsonResponse.data);

            // Save sync state - moved to step 3
            try {
              await saveSyncState({
                clientName,
                currentStep: 3,
                status: "in_progress",
                fieldMappings,
                pipelineStatus: "pending",
              });
            } catch (syncError) {
              console.error("Error saving sync state:", syncError);
            }

            // Ensure processed products are cleared before starting new pipeline
            resetProcessedProducts();

            // Proceed to step 3 and start pipeline polling
            console.log(
              "[ManageCatalog] Both CSV and JSON uploaded successfully. Starting pipeline polling..."
            );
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
      // If script errors are showing, clicking "Next" should clear errors and go to step 1
      if (scriptErrorPayload) {
        console.log("Clearing script errors and moving to step 1");
        setScriptErrorPayload(null);
        // Reset sync state to step 1 after user acknowledges error
        try {
          await saveSyncState({
            clientName,
            currentStep: 1,
            status: "pending",
            isRunningScripts: false,
            pipelineStatus: null,
            selectedCategories: [],
          });
        } catch (syncError) {
          console.error("Error resetting sync state:", syncError);
        }
        setActiveStep(1);
        resetPipelineState();
        resetProcessedProducts();
        return;
      }

      // If sync errors are showing, clicking "Next" should clear errors and proceed
      if (syncErrorPayload) {
        console.log("Clearing sync errors");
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
        console.log("Pipeline is syncing or pending");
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
        console.log(
          "Pipeline succeeded, show categories - proceed to products view"
        );
        const selectedCategories = processedProducts
          .filter((item) => item._selected)
          .map((item) => item.category);
        console.log("Selected categories:", selectedCategories);

        if (selectedCategories.length === 0) {
          alert("Select at least one category to process.");
          return;
        }

        loadCategoryProducts(selectedCategories);
        return;
      }

      // Phase 3: Products are showing - this is "Process Now"
      if (categoryProducts.length > 0) {
        console.log("Products are showing - proceed to process now");
        console.log("categories:", categoryProducts);
        // Get selected categories from processedProducts
        const selectedCategories = processedProducts
          .filter((item) => item._selected)
          .map((item) => item.category);
        console.log("Selected categories 2:", selectedCategories);

        if (selectedCategories.length === 0) {
          alert("Please select at least one category to process.");
          return;
        }

        // Run the scripts
        setIsRunningScripts(true);
        setScriptsError(null);
        setScriptsSuccess(null);

        // Save sync state - scripts are running
        try {
          const syncStateData = {
            clientName,
            currentStep: 3,
            status: "in_progress",
            isRunningScripts: true,
            scriptsStartedAt: new Date().toISOString(),
            selectedCategories,
          };
          console.log(
            "Saving sync state with isRunningScripts=true:",
            syncStateData
          );
          const saveResponse = await saveSyncState(syncStateData);
          console.log("Sync state saved successfully:", saveResponse);
        } catch (syncError) {
          console.error("Error saving sync state:", syncError);
        }

        try {
          if (!clientName) {
            alert("Please select a client first");
            return;
          }

          console.log("Running scripts");
          // Normalize categories: spaces and special chars → underscore (e.g. "bedding accessories" → "bedding_accessories")
          const normalizedCategories = selectedCategories.map((cat) =>
            cat.replace(/[^a-zA-Z0-9]+/g, "_").replace(/^_+|_+$/g, "")
          );
          const response = await runScripts(clientName, normalizedCategories);
          console.log("Scripts response:", response);

          // Scripts completed - backend already updated sync state
          setIsRunningScripts(false);

          // Show success message regardless of response status
          setScriptsSuccess({
            message: response.message || "Scripts executed successfully",
          });

          // Redirect will be handled by the scriptsSuccess useEffect
        } catch (error) {
          console.error("Error running scripts:", error);

          // Update local state
          setIsRunningScripts(false);
          setScriptsError(null);
          setScriptsSuccess(null);

          // Format error for SyncError component
          const errorData = error.response?.data || {};
          const errorMessage =
            errorData.message ||
            error.message ||
            "Product processing failed. Please reupload your CSV file and try again.";

          // Create error payload in SyncError format
          const errors = [];
          if (errorData.error || errorData.stderr) {
            errors.push({
              error:
                errorData.error ||
                errorData.stderr ||
                "Script execution failed",
              message:
                errorData.error ||
                errorData.stderr ||
                "Script execution failed",
              reason: errorData.message || "Unknown error",
            });
          }

          const stats = {};
          if (errorData.r1Completed !== undefined) {
            stats.r1_completed = errorData.r1Completed ? "Yes" : "No";
          }
          if (errorData.stdout) {
            stats.stdout = errorData.stdout;
          }

          setScriptErrorPayload({
            message: errorMessage,
            errors:
              errors.length > 0
                ? errors
                : [{ error: errorMessage, message: errorMessage }],
            stats: Object.keys(stats).length > 0 ? stats : {},
            lastCheckedAt: new Date().toISOString(),
            downloadUrl: null,
          });

          // Don't reset sync state here - let user acknowledge error first
          // Stay on step 3 to show the error
        } finally {
          // Clear scripts running state after completion (only if not already cleared)
          if (isRunningScripts) {
            try {
              await saveSyncState({
                clientName,
                isRunningScripts: false,
              });
            } catch (syncError) {
              console.error("Error clearing scripts state:", syncError);
            }
          }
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
      // If script errors are showing, button should say "OK" or "Acknowledge"
      if (scriptErrorPayload) {
        return "OK";
      }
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
      // Script errors - button should be enabled for user to acknowledge
      if (scriptErrorPayload) {
        return false;
      }
      // Phase 1: Allow "Next" during syncing (button enabled)
      if (
        isSyncingPipeline ||
        pipelineStatusState === "syncing" ||
        pipelineStatusState === "pending"
      ) {
        return false; // Enabled during syncing
      }
      // Phase 2: Disable if loading categories, no categories available, or no categories selected
      if (pipelineStatusState === "success" && categoryProducts.length === 0) {
        const hasSelectedCategory = processedProducts.some(
          (item) => item._selected
        );
        return (
          fetchingProcessedProducts ||
          processedProducts.length === 0 ||
          !hasSelectedCategory
        );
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

  // Load sync state on mount and when client changes
  useEffect(() => {
    const loadSyncState = async () => {
      if (!clientName) {
        setLoadingSyncState(false);
        return;
      }

      // Reset all state when client changes
      setActiveStep(1);
      setLastSyncDate(null);
      setFieldMappings({});
      setUploadError(null);
      setUploadSuccess(null);
      setIsRunningScripts(false);
      setScriptsError(null);
      setScriptsSuccess(null);
      setScriptErrorPayload(null);
      clearCsvFile();
      resetPipelineState();
      resetProcessedProducts();

      try {
        setLoadingSyncState(true);
        const response = await getSyncState(clientName);

        if (response.status && response.data) {
          const syncState = response.data;

          // Set last sync date if available
          if (syncState.lastSyncDate) {
            setLastSyncDate(new Date(syncState.lastSyncDate));
          }

          // If sync is completed, show the completed screen
          if (syncState.status === "completed") {
            // Already set lastSyncDate above, will show completed screen
            setLoadingSyncState(false);
            return;
          }

          // If sync failed, show error on step 3 until user acknowledges it
          // Backend sets currentStep to 1 on failure, but we show error on step 3
          if (syncState.status === "failed") {
            console.log(
              "Sync state shows failed status - showing error on step 3"
            );
            setActiveStep(3);
            setIsRunningScripts(false);
            // Format error for SyncError component
            setScriptErrorPayload({
              message:
                "Script execution failed. Please check the error details below.",
              errors: [
                {
                  error: "Script execution failed",
                  message:
                    "r1.sh or r2.sh script execution failed during processing",
                  reason: "Check backend logs for detailed error information",
                },
              ],
              stats: {},
              lastCheckedAt: new Date().toISOString(),
              downloadUrl: null,
            });
            // Restore field mappings if available (so user can see what they had)
            if (
              syncState.fieldMappings &&
              Object.keys(syncState.fieldMappings).length > 0
            ) {
              setFieldMappings(syncState.fieldMappings);
            }
            setLoadingSyncState(false);
            return;
          }

          // If sync is in progress, restore to the appropriate step
          if (syncState.status === "in_progress" && syncState.currentStep) {
            console.log("Restoring sync state:", {
              currentStep: syncState.currentStep,
              isRunningScripts: syncState.isRunningScripts,
              status: syncState.status,
            });

            setActiveStep(syncState.currentStep);

            // Restore field mappings if available
            if (
              syncState.fieldMappings &&
              Object.keys(syncState.fieldMappings).length > 0
            ) {
              setFieldMappings(syncState.fieldMappings);
            }

            // If scripts are running, restore that state
            if (syncState.isRunningScripts === true) {
              console.log("Restoring isRunningScripts to true");
              setIsRunningScripts(true);
            }

            // If we're on step 3, start pipeline polling (unless scripts are running)
            if (syncState.currentStep === 3 && !syncState.isRunningScripts) {
              startPipelinePolling();
            }
          }
        }
      } catch (error) {
        console.error("Error loading sync state:", error);
        // Continue with default state if loading fails
      } finally {
        setLoadingSyncState(false);
      }
    };

    loadSyncState();
  }, [
    clientName,
    startPipelinePolling,
    clearCsvFile,
    resetPipelineState,
    resetProcessedProducts,
  ]);

  // Handle redirect when scripts complete successfully
  useEffect(() => {
    if (scriptsSuccess && activeStep === 3) {
      if (redirectInitiatedRef.current) {
        console.log("[ManageCatalog] Redirect already initiated, skipping...");
        return;
      }

      console.log(
        "[ManageCatalog] scriptsSuccess detected, setting up redirect...",
        {
          scriptsSuccess,
          activeStep,
          redirectInitiated: redirectInitiatedRef.current,
        }
      );
      redirectInitiatedRef.current = true;

      const redirectTimer = setTimeout(() => {
        console.log("[ManageCatalog] Executing redirect to manage-products");
        // Use window.location for more reliable redirect
        window.location.href = "/manage-catalog/manage-products";
      }, 2000);

      return () => {
        clearTimeout(redirectTimer);
      };
    }
  }, [scriptsSuccess, activeStep]);

  // Poll for scripts completion ONLY when scripts are running on step 3
  useEffect(() => {
    if (
      !clientName ||
      !isRunningScripts ||
      activeStep !== 3 ||
      scriptsSuccess
    ) {
      return; // Only poll when scripts are running on step 3 and no success yet
    }

    let pollingInterval;
    let isMounted = true;

    const checkScriptsCompletion = async () => {
      try {
        const response = await getSyncState(clientName);

        if (response.status && response.data) {
          const syncState = response.data;

          // If scripts failed, handle the failure
          if (
            syncState.isRunningScripts === false &&
            syncState.status === "failed" &&
            isMounted
          ) {
            console.log("[ManageCatalog] Scripts failed detected via polling");
            clearInterval(pollingInterval);
            setIsRunningScripts(false);
            setScriptsError(null);
            setScriptsSuccess(null);

            // Format error for SyncError component
            const errorMessage =
              "Script execution failed. Please check the error details below.";
            setScriptErrorPayload({
              message: errorMessage,
              errors: [
                {
                  error: "Script execution failed",
                  message:
                    "r1.sh or r2.sh script execution failed during processing",
                  reason: "Check backend logs for detailed error information",
                },
              ],
              stats: {},
              lastCheckedAt: new Date().toISOString(),
              downloadUrl: null,
            });

            // Don't reset sync state here - let user acknowledge error first
            // Stay on step 3 to show the error
            return;
          }

          // If scripts are no longer running and status is completed, scripts have finished
          if (
            syncState.isRunningScripts === false &&
            syncState.status === "completed" &&
            isMounted
          ) {
            console.log(
              "[ManageCatalog] Scripts completed detected via polling"
            );
            clearInterval(pollingInterval);
            setIsRunningScripts(false);
            setScriptsSuccess({
              message:
                "Scripts executed successfully. Redirecting to Manage Products...",
            });
            // Redirect will be handled by the scriptsSuccess useEffect above
          }
        }
      } catch (error) {
        console.error(
          "[ManageCatalog] Error checking scripts completion:",
          error
        );
        // Continue polling on error
      }
    };

    // Check immediately, then every 5 seconds
    checkScriptsCompletion();
    pollingInterval = setInterval(checkScriptsCompletion, 5000);

    return () => {
      isMounted = false;
      if (pollingInterval) {
        clearInterval(pollingInterval);
      }
    };
  }, [
    clientName,
    isRunningScripts,
    activeStep,
    scriptsSuccess,
    showError,
    resetPipelineState,
    resetProcessedProducts,
  ]);

  // Save selected categories to localStorage whenever they change
  useEffect(() => {
    if (processedProducts.length > 0) {
      const selectedCategories = processedProducts
        .filter((item) => item._selected)
        .map((item) => item.category);

      if (selectedCategories.length > 0) {
        localStorage.setItem(
          "gardenia_selected_categories",
          JSON.stringify(selectedCategories)
        );
      }
    }
  }, [processedProducts]);

  // Also save when scripts are run successfully
  useEffect(() => {
    if (scriptsSuccess) {
      const selectedCategories = processedProducts
        .filter((item) => item._selected)
        .map((item) => item.category);

      if (selectedCategories.length > 0) {
        localStorage.setItem(
          "gardenia_selected_categories",
          JSON.stringify(selectedCategories)
        );
      }
    }
  }, [scriptsSuccess, processedProducts]);

  // Show message if no client is selected
  if (!clientName) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-gray-800">Sync Data</h1>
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
                  d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
                />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No Client Selected
            </h3>
            <p className="text-gray-500">
              Please select a client from the dropdown in the header to
              continue.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Show loading state while fetching sync state
  if (loadingSyncState) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-gray-800">Sync Data</h1>
        </div>
        <div className="flex items-center justify-center py-24">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Loading sync state...</p>
          </div>
        </div>
      </div>
    );
  }

  // Show completed sync screen if last sync date exists
  if (lastSyncDate) {
    const formattedDate = lastSyncDate.toLocaleString("en-US", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });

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
                    {formattedDate}
                  </span>
                </p>
              </div>
            </div>
            <button
              onClick={() => {
                setLastSyncDate(null);
                setActiveStep(1);
              }}
              className="rounded-full bg-cyan-600 px-6 py-2 text-sm font-medium text-white shadow-sm hover:bg-cyan-700"
            >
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
            <button
              onClick={() => {
                setLastSyncDate(null);
                setActiveStep(1);
              }}
              className="rounded-full border border-cyan-600 px-6 py-2 text-sm font-medium text-cyan-600 hover:bg-cyan-50"
            >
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

        {activeStep === 2 && !syncErrorPayload && !scriptErrorPayload && (
          <Step2
            csvColumns={csvColumns}
            csvFirstRowData={csvFirstRowData}
            onFieldMappingsChange={setFieldMappings}
          />
        )}

        {activeStep === 3 && !syncErrorPayload && !scriptErrorPayload && (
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

        {scriptErrorPayload && (
          <div className="mt-8">
            <SyncError
              message={scriptErrorPayload.message}
              errors={scriptErrorPayload.errors}
              stats={scriptErrorPayload.stats}
              lastCheckedAt={
                scriptErrorPayload.lastCheckedAt
                  ? new Date(scriptErrorPayload.lastCheckedAt).toLocaleString()
                  : undefined
              }
              downloadUrl={scriptErrorPayload.downloadUrl}
            />
          </div>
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

      {/* Sticky Action Buttons - Hide during loading/syncing states */}
      {/* Show button when script errors exist so user can acknowledge */}
      {!(
        (isSyncingPipeline ||
          pipelineStatusState === "syncing" ||
          pipelineStatusState === "pending" ||
          isRunningScripts ||
          scriptsSuccess) &&
        !scriptErrorPayload
      ) && (
        <ActionButtons
          showCancelButton={showCancelButton}
          activeStep={activeStep}
          isPrimaryActionDisabled={isPrimaryActionDisabled()}
          primaryActionLabel={getPrimaryActionLabel()}
          onCancel={handleCancel}
          onNext={handleNext}
        />
      )}
    </div>
  );
}
