import { LuDownload as DownloadIcon } from "react-icons/lu";
import { CiFileOn as FileIcon } from "react-icons/ci";
import { IoIosCheckmarkCircleOutline as CheckIcon } from "react-icons/io";
import { RxCross2 as XIcon } from "react-icons/rx";
import Card from "../../../../components/ui/Card";
import Button from "../../../../components/ui/Button";

export default function Step1({
  csvFile,
  uploadSuccess,
  uploadError,
  uploading,
  dragActive,
  urlType,
  url,
  formatFileSize,
  onSampleCsvDownload,
  onDrag,
  onDrop,
  onFileSelect,
  onClearFile,
  onUrlTypeChange,
  onUrlChange,
}) {
  return (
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
            onClick={onSampleCsvDownload}
            variant="ghost"
            className="flex gap-2 text-center items-center bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 text-sm"
          >
            Sample CSV
            <DownloadIcon className="h-4 w-4 mr-2 text-[#188FB7]" />
          </Button>
        </div>

        <Card>
          <div
            className={`p-12 border-2 border-dashed rounded-lg text-center ${
              dragActive ? "border-blue-500 bg-blue-50" : "border-gray-300"
            }`}
            onDragEnter={onDrag}
            onDragLeave={onDrag}
            onDragOver={onDrag}
            onDrop={onDrop}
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
                    onChange={onFileSelect}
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
                  <p className="text-sm text-red-600 mt-1">✗ {uploadError}</p>
                )}
              </div>
            </div>
            <Button onClick={onClearFile} className="bg-white hover:bg-white">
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
                onClick={() => onUrlTypeChange("single")}
              >
                Single url
              </button>
              <button
                className={`px-4 py-2 rounded-lg text-sm font-medium ${
                  urlType === "multiple"
                    ? "bg-black text-white"
                    : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                }`}
                onClick={() => onUrlTypeChange("multiple")}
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
              onChange={(e) => onUrlChange(e.target.value)}
            />
          </div>
        </div>
      </div>
    </>
  );
}

