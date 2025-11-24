import { useState } from "react";
import { LuDownload as DownloadIcon } from "react-icons/lu";
import { CiFileOn as FileIcon } from "react-icons/ci";
import { IoIosCheckmarkCircleOutline as CheckIcon } from "react-icons/io";
import { FaCheck as CheckIcon2 } from "react-icons/fa";
import { RxCross2 as XIcon } from "react-icons/rx";
import { MdKeyboardDoubleArrowRight as ArrowIcon } from "react-icons/md";
import Papa from "papaparse";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import MapData from "./MapData";
import SyncCompleted from "./SyncCompleted";
import { uploadCsvToS3, uploadJsonConfig } from "../../services/api";

export default function SyncData() {
  const [urlType, setUrlType] = useState("single");
  const [activeStep, setActiveStep] = useState(1);
  const [url, setUrl] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [csvFile, setCsvFile] = useState(null);
  const [csvColumns, setCsvColumns] = useState([]);
  const [csvFirstRowData, setCsvFirstRowData] = useState({});
  const [lastSyncDate, setLastSyncDate] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState(null);
  const [uploadSuccess, setUploadSuccess] = useState(null);
  const [fieldMappings, setFieldMappings] = useState({});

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
      actionTitle: "Process Now",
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

  const parseCSVFile = (file) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        if (results.errors.length > 0) {
          console.error("CSV parsing errors:", results.errors);
          alert("Error parsing CSV file. Please check the file format.");
          return;
        }

        // Extract column headers from the first row
        const headers = results.meta.fields || [];
        const columns = headers.map((header) => ({
          value: header,
          label: header,
        }));

        // Extract first row data (excluding header)
        const firstRowData = results.data.length > 0 ? results.data[0] : {};

        setCsvColumns(columns);
        setCsvFirstRowData(firstRowData);
        setCsvFile(file);
      },
      error: (error) => {
        console.error("CSV parsing error:", error);
        alert(
          "Error reading CSV file. Please make sure it's a valid CSV file."
        );
      },
    });
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      parseCSVFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (e) => {
    if (e.target.files && e.target.files[0]) {
      parseCSVFile(e.target.files[0]);
    }
  };

  // Function to determine data type based on system field key
  const getDataType = (fieldKey) => {
    const fieldKeyLower = fieldKey.toLowerCase();
    if (fieldKeyLower.includes("price") || fieldKeyLower.includes("cost")) {
      return "double";
    }
    if (fieldKeyLower.includes("available") || fieldKeyLower.includes("active") || fieldKeyLower.includes("enabled")) {
      return "boolean";
    }
    return "string";
  };

  // Function to create JSON configuration from field mappings
  const createJsonConfig = (mappings) => {
    const columns = {};
    let categoryColumn = null;

    // Map system fields to CSV columns
    Object.entries(mappings).forEach(([systemField, csvColumn]) => {
      if (csvColumn && csvColumn.trim() !== "") {
        columns[csvColumn] = {
          target: systemField,
          dtype: getDataType(systemField),
        };
        
        // Identify category column
        if (systemField === "category" || systemField === "product_category") {
          categoryColumn = csvColumn;
        }
      }
    });

    return {
      dataset: "product",
      columns: columns,
      category_column: categoryColumn || null,
    };
  };

  const handleNext = async () => {
    // If we're on step 2 (Map Data), upload CSV and JSON to S3 before proceeding
    if (activeStep === 2 && csvFile) {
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
          const jsonFileName = csvResponse.data.fileName.replace(".csv", ".json");
          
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

            // Proceed to next step only after successful upload
            setActiveStep(activeStep + 1);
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
    } else {
      // For other steps, just proceed normally
      setActiveStep(activeStep + 1);
    }
  };

  const handleCancel = () => {
    setActiveStep(activeStep - 1);
  };

  const handleSampleCSVDownload = () => {
    // Create a link element to trigger download
    const link = document.createElement("a");
    link.href = "/sample-catalog.csv";
    link.download = "sample-catalog.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const formatFileSize = (size) => {
    if (size < 1024) {
      return `${size} B`;
    }
    if (size < 1024 * 1024) {
      return `${(size / 1024).toFixed(2)} KB`;
    }
    if (size < 1024 * 1024 * 1024) {
      return `${(size / (1024 * 1024)).toFixed(2)} MB`;
    }
    return `${(size / (1024 * 1024 * 1024)).toFixed(2)} GB`;
  };

  const showCancelButton = (activeStep === 1 && lastSyncDate) || activeStep > 1;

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
                <CheckIcon2 className="w-4 h-4 text-white" />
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
            <button
              // onClick={handleStartSync}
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
        <div className="flex items-center justify-between mb-8">
          {steps.map((step, index) => (
            <div key={step.id} className="flex items-center flex-1">
              <div
                className={`flex items-center w-full p-4 rounded-lg border-2 ${
                  step.active
                    ? "bg-[#188FB7] text-white border-[#188FB7]"
                    : "bg-gray-100 text-gray-500 border-gray-200"
                }`}
              >
                <div className="flex items-center">
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center font-medium">
                      <div
                        className={`w-6 h-6 rounded-full bg-[#188FB7] border border-white flex items-center justify-center mr-3 ${
                          step.active || step.id < activeStep
                            ? "bg-[#188FB7] border-[#188FB7]"
                            : "bg-gray-300 border-gray-300"
                        }`}
                      >
                        {step.id < activeStep ? (
                          <CheckIcon2 className="w-3 h-3 text-white" />
                        ) : (
                          <div className="w-2 h-2 rounded-full bg-white"></div>
                        )}
                      </div>
                      {step.title}
                    </div>
                    <div className="text-xs opacity-75">{step.subtitle}</div>
                  </div>
                </div>
              </div>
              {index < steps.length - 1 && (
                <div className="flex items-center px-4">
                  <ArrowIcon
                    className={`w-8 h-8 ${
                      step.id < activeStep ? "text-[#188FB7]" : "text-gray-300"
                    }`}
                  />
                </div>
              )}
            </div>
          ))}
        </div>

        {activeStep === 1 && (
          <>
            {/* Upload CSV Section */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                {csvFile ? (
                  <h2 className="text-xl font-semibold text-[#19BE3D] flex items-center gap-2">
                    <CheckIcon className="h-6 w-6 text-[#19BE3D]" />
                    {uploadSuccess
                      ? "File Uploaded to S3 Successfully"
                      : "File Selected"}
                  </h2>
                ) : (
                  <h2 className="text-xl font-semibold text-gray-800">
                    Upload a CSV file
                  </h2>
                )}
                <Button
                  onClick={handleSampleCSVDownload}
                  className="flex gap-2 text-center items-center bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 text-sm"
                >
                  Sample CSV
                  <DownloadIcon className="h-4 w-4 mr-2 text-[#188FB7]" />
                </Button>
              </div>

              <Card>
                <div
                  className={`p-12 border-2 border-dashed rounded-lg text-center ${
                    dragActive
                      ? "border-blue-500 bg-blue-50"
                      : "border-gray-300"
                  }`}
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                >
                  <div className="space-y-2">
                    <p className="text-gray-600">
                      Drag & Drop or{" "}
                      <label className="text-[#188FB7] cursor-pointer hover:text-blue-600">
                        Choose file
                        <input
                          type="file"
                          className="hidden"
                          accept=".csv"
                          onChange={handleFileSelect}
                        />
                      </label>{" "}
                      to upload
                    </p>
                    <p className="text-sm text-gray-500">Max size: 10mb</p>
                  </div>
                </div>
              </Card>
              {csvFile && (
                <div className="text-gray-700 flex items-center justify-between">
                  <div className="flex items-center gap-2 flex-1">
                    <FileIcon className="h-10 w-10 mr-2 text-[#188FB7] bg-[#1994BE26] rounded-full p-2" />
                    <div className="flex flex-col flex-1">
                      <p className="font-bold">{csvFile.name}</p>
                      <p>Size: {formatFileSize(csvFile.size)}</p>
                      {uploading && (
                        <p className="text-sm text-blue-600 mt-1">
                          Uploading to S3...
                        </p>
                      )}
                      {uploadSuccess && (
                        <p className="text-sm text-green-600 mt-1">
                          ✓ {uploadSuccess.message}
                        </p>
                      )}
                      {uploadError && (
                        <p className="text-sm text-red-600 mt-1">
                          ✗ {uploadError}
                        </p>
                      )}
                    </div>
                  </div>
                  <Button
                    onClick={() => {
                      setCsvFile(null);
                      setCsvColumns([]);
                      setCsvFirstRowData({});
                      setUploadError(null);
                      setUploadSuccess(null);
                    }}
                    className="text-white"
                  >
                    <XIcon className="h-6 w-6 text-[#E41E2E]" />
                  </Button>
                </div>
              )}
            </div>
            {/* API Section */}
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-gray-800">
                API (Connect via API for real-time sync)
              </h2>
              <div>
                <Button className="bg-[#188FB7] hover:bg-[#188FB7] text-white">
                  Configure API
                </Button>
              </div>
            </div>

            {/* URL Section */}
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-gray-800">
                URL (Provide a URL)
              </h2>

              <div className="space-y-4">
                <div className="flex items-center">
                  <p className="text-gray-700">
                    What is the URL of your external support content?
                  </p>

                  {/* URL Type Toggle */}
                  <div className="flex items-center space-x-2 ml-auto">
                    <button
                      className={`px-4 py-2 rounded-lg text-sm font-medium ${
                        urlType === "single"
                          ? "bg-black text-white"
                          : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                      }`}
                      onClick={() => setUrlType("single")}
                    >
                      Single url
                    </button>
                    <button
                      className={`px-4 py-2 rounded-lg text-sm font-medium ${
                        urlType === "multiple"
                          ? "bg-black text-white"
                          : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                      }`}
                      onClick={() => setUrlType("multiple")}
                    >
                      Multiple url
                    </button>
                  </div>
                </div>

                {/* URL Input */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Enter URL
                  </label>
                  <input
                    type="url"
                    placeholder="Example: https://myapi.example.com/sync/catalog"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                  />
                </div>
              </div>
            </div>
          </>
        )}

        {activeStep === 2 && (
          <MapData 
            csvColumns={csvColumns} 
            csvFirstRowData={csvFirstRowData}
            onFieldMappingsChange={setFieldMappings}
          />
        )}

        {activeStep === 3 && <SyncCompleted />}
      </div>

      {/* Sticky Action Buttons */}
      <div className="fixed bottom-0 left-[260px] right-0 bg-white border-t border-gray-200 px-6 py-4 shadow-lg">
        <div className="max-w-7xl mx-auto flex justify-center space-x-4">
          {showCancelButton && (
            <Button
              onClick={handleCancel}
              className="px-8 py-2 border border-gray-300 text-gray-700 bg-white hover:bg-gray-50 rounded-lg"
            >
              {activeStep === 1 ? "Cancel" : "Previous"}
            </Button>
          )}
          <Button
            disabled={steps[activeStep - 1].disableAction || uploading}
            onClick={handleNext}
            className={`px-8 py-2 bg-[#188FB7] hover:bg-[#188FB7] text-white rounded-lg ${
              steps[activeStep - 1].disableAction || uploading
                ? "opacity-50 cursor-not-allowed"
                : ""
            }`}
          >
            {uploading ? "Uploading..." : steps[activeStep - 1].actionTitle}
          </Button>
        </div>
      </div>
    </div>
  );
}
