import { useState, useEffect, useRef, useCallback } from "react";
import { fetchSyncErrors } from "../../../services/api/catalogService";

export const useSyncErrors = (pipelineStatusState, clientName) => {
  const [syncErrorPayload, setSyncErrorPayload] = useState(null);
  const [isFetchingErrorLog, setIsFetchingErrorLog] = useState(false);
  const [lastErrorCheck, setLastErrorCheck] = useState(null);
  const hasFetchedSyncErrorsRef = useRef(false);

  const fetchLatestErrorLog = useCallback(async () => {
    if (!clientName) return;
    
    setIsFetchingErrorLog(true);
    try {
      const response = await fetchSyncErrors(clientName);
      const logData = response?.data;
      const errors = logData?.details?.errors;
      const stats = logData?.details?.stats;

      if (Array.isArray(errors) && errors.length > 0) {
        setSyncErrorPayload({
          errors,
          stats: stats || {},
          message:
            logData?.message ||
            response?.message ||
            "Catalog processing reported errors.",
          downloadUrl: response?.source?.url,
        });
      } else {
        setSyncErrorPayload(null);
      }
    } catch (error) {
      if (error?.response?.status === 404) {
        setSyncErrorPayload(null);
      } else {
        console.error("Failed to fetch sync errors:", error);
      }
    } finally {
      setIsFetchingErrorLog(false);
      setLastErrorCheck(new Date().toISOString());
    }
  }, [clientName]);

  useEffect(() => {
    if (pipelineStatusState === "success") {
      if (!hasFetchedSyncErrorsRef.current) {
        hasFetchedSyncErrorsRef.current = true;
        fetchLatestErrorLog();
      }
    } else {
      hasFetchedSyncErrorsRef.current = false;
    }
  }, [pipelineStatusState, fetchLatestErrorLog]);

  const clearSyncErrors = useCallback(() => {
    setSyncErrorPayload(null);
  }, []);

  return {
    syncErrorPayload,
    isFetchingErrorLog,
    lastErrorCheck,
    fetchLatestErrorLog,
    clearSyncErrors,
  };
};

