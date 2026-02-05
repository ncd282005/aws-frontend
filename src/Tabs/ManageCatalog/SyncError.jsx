import React from "react";
import Button from "../../components/ui/Button";
import { LuDownload as DownloadIcon } from "react-icons/lu";

export default function SyncError({ message, errors = [], stats = {}, lastCheckedAt, downloadUrl }) {
  return (
    <div className="space-y-6">
      {/* Error banner */}
      <div className="flex items-center gap-3 bg-rose-50 border border-rose-200 text-rose-800 px-4 py-3 rounded-xl">
        <div className="h-7 w-7 rounded-full text-white font-bold bg-[#E41E2E] flex items-center justify-center">
          !
        </div>
        <span className="font-medium text-[#3D4344]">Sync Errors Detected</span>
      </div>

      {/* Error card */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6">
          {/* Message */}
          {message && (
            <div className="mb-6">
              <p className="text-gray-800 font-medium">{message}</p>
              {lastCheckedAt && (
                <p className="text-sm text-gray-500 mt-1">
                  Last checked: {lastCheckedAt}
                </p>
              )}
            </div>
          )}

          {/* Stats */}
          {stats && Object.keys(stats).length > 0 && (
            <div className="mb-6 p-4 bg-gray-50 rounded-lg">
              <h3 className="text-sm font-semibold text-gray-700 mb-2">Statistics</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {Object.entries(stats).map(([key, value]) => (
                  <div key={key}>
                    <p className="text-xs text-gray-500 capitalize">{key.replace(/_/g, " ")}</p>
                    <p className="text-lg font-semibold text-gray-800">{value}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Download button */}
          {downloadUrl && (
            <div className="mb-6 flex justify-end">
              <Button
                className="bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 flex items-center justify-center"
                style={{
                  boxShadow: "0px 0px 7.2px 0px rgba(0, 0, 0, 0.1)",
                  color: "#188FB7",
                }}
                onClick={() => window.open(downloadUrl, "_blank")}
              >
                <span className="mr-2">Download Error Log</span>
                <DownloadIcon className="h-5 w-5 text-[#188FB7]" />
              </Button>
            </div>
          )}

          {/* Errors table */}
          {errors && errors.length > 0 && (
            <div className="rounded-xl border border-gray-200 overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr className="text-left text-gray-600">
                    <th className="px-6 py-3 text-sm font-medium">Product ID</th>
                    <th className="px-6 py-3 text-sm font-medium">Error</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-100">
                  {errors.map((error, index) => (
                    <tr key={index}>
                      <td className="px-6 py-3 text-gray-800">
                        {error.handle || error.id || error.productId || "-"}
                      </td>
                      <td className="px-6 py-3 text-gray-800">
                        {error.error || error.message || error.reason || JSON.stringify(error)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* No errors message */}
          {(!errors || errors.length === 0) && (
            <div className="text-center py-8 text-gray-500">
              No errors found
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
