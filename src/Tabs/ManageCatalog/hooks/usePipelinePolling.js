import { useState, useEffect, useRef, useCallback } from "react";
import { fetchPipelineStatus } from "../../../services/api/catalogService";

const POLLING_INTERVAL = 10000; // 10 seconds

export const usePipelinePolling = (clientName) => {
  const [pipelineStatusState, setPipelineStatusState] = useState("idle");
  const [pipelineStatusDetails, setPipelineStatusDetails] = useState(null);
  const [isSyncingPipeline, setIsSyncingPipeline] = useState(false);
  const [lastPipelineCheck, setLastPipelineCheck] = useState(null);
  const pipelinePollingRef = useRef(null);

  const stopPipelinePolling = useCallback(() => {
    if (pipelinePollingRef.current) {
      console.log(`[PipelinePolling] Stopping pipeline polling`);
      clearInterval(pipelinePollingRef.current);
      pipelinePollingRef.current = null;
    }
  }, []);

  const fetchLatestPipelineStatus = useCallback(async () => {
    try {
      console.log(`[PipelinePolling] Fetching pipeline status for client: ${clientName}`);
      const response = await fetchPipelineStatus(clientName);
      const record = response?.data || null;

      console.log(`[PipelinePolling] Pipeline status response:`, { response, record });

      if (record) {
        setPipelineStatusDetails(record);
        if (response?.isSuccess) {
          console.log(`[PipelinePolling] Pipeline status: SUCCESS`);
          setPipelineStatusState("success");
          setIsSyncingPipeline(false);
          stopPipelinePolling();
        } else if (response?.isFailed) {
          console.log(`[PipelinePolling] Pipeline status: FAILED`);
          setPipelineStatusState("failed");
          setIsSyncingPipeline(false);
          stopPipelinePolling();
        } else {
          console.log(`[PipelinePolling] Pipeline status: SYNCING`);
          setPipelineStatusState("syncing");
          setIsSyncingPipeline(true);
        }
      } else {
        console.log(`[PipelinePolling] Pipeline status: PENDING (no record)`);
        setPipelineStatusDetails(null);
        setPipelineStatusState("pending");
        setIsSyncingPipeline(true); // Keep polling if no record yet
      }
    } catch (error) {
      if (error?.response?.status === 404) {
        console.log(`[PipelinePolling] Pipeline status: PENDING (404 - not found yet)`);
        setPipelineStatusDetails(null);
        setPipelineStatusState("pending");
        setIsSyncingPipeline(true); // Keep polling if 404 (files might not be processed yet)
      } else {
        console.error("[PipelinePolling] Failed to fetch pipeline status:", error);
        setIsSyncingPipeline(true); // Keep polling on other errors
      }
    } finally {
      setLastPipelineCheck(new Date().toISOString());
    }
  }, [clientName, stopPipelinePolling]);

  const startPipelinePolling = useCallback(() => {
    console.log(`[PipelinePolling] Starting pipeline polling for client: ${clientName}`);
    
    // Stop any existing polling first
    stopPipelinePolling();
    
    // Set initial state
    setIsSyncingPipeline(true);
    setPipelineStatusState("syncing");
    
    // Fetch immediately
    console.log(`[PipelinePolling] Fetching pipeline status immediately...`);
    fetchLatestPipelineStatus();
    
    // Set up interval for polling
    if (!pipelinePollingRef.current) {
      console.log(`[PipelinePolling] Setting up polling interval (${POLLING_INTERVAL}ms)`);
      pipelinePollingRef.current = setInterval(
        () => {
          console.log(`[PipelinePolling] Polling interval triggered, fetching status...`);
          fetchLatestPipelineStatus();
        },
        POLLING_INTERVAL
      );
    }
  }, [clientName, fetchLatestPipelineStatus, stopPipelinePolling]);

  const resetPipelineState = useCallback(() => {
    console.log(`[PipelinePolling] Resetting pipeline state`);
    stopPipelinePolling();
    setPipelineStatusState("idle");
    setPipelineStatusDetails(null);
    setLastPipelineCheck(null);
    setIsSyncingPipeline(false);
  }, [stopPipelinePolling]);

  useEffect(() => {
    return () => {
      stopPipelinePolling();
    };
  }, [stopPipelinePolling]);

  return {
    pipelineStatusState,
    pipelineStatusDetails,
    isSyncingPipeline,
    lastPipelineCheck,
    startPipelinePolling,
    stopPipelinePolling,
    resetPipelineState,
    fetchLatestPipelineStatus,
  };
};

