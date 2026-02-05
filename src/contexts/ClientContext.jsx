import React, { createContext, useContext, useState, useEffect } from "react";
import { getAllClients, createClient } from "../services/api/clientService";

const ClientContext = createContext();

export const useClient = () => {
  const context = useContext(ClientContext);
  if (!context) {
    throw new Error("useClient must be used within a ClientProvider");
  }
  return context;
};

export const ClientProvider = ({ children }) => {
  const [clients, setClients] = useState([]);
  const [selectedClient, setSelectedClient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Load clients on mount
  useEffect(() => {
    loadClients();
  }, []);

  // Load selected client from localStorage on mount
  useEffect(() => {
    const storedClient = localStorage.getItem("selectedClient");
    if (storedClient) {
      try {
        const client = JSON.parse(storedClient);
        setSelectedClient(client);
      } catch (err) {
        console.error("Error parsing stored client:", err);
      }
    }
  }, []);

  // Save selected client to localStorage when it changes
  useEffect(() => {
    if (selectedClient) {
      localStorage.setItem("selectedClient", JSON.stringify(selectedClient));
    }
  }, [selectedClient]);

  const loadClients = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getAllClients();
      if (response.status && response.data) {
        setClients(response.data);
        
        // If no client is selected, select the first one or the stored one
        if (!selectedClient && response.data.length > 0) {
          const storedClient = localStorage.getItem("selectedClient");
          if (storedClient) {
            try {
              const parsed = JSON.parse(storedClient);
              // Check if stored client still exists in the list
              const found = response.data.find(c => c.name === parsed.name);
              if (found) {
                setSelectedClient(found);
              } else if (response.data.length > 0) {
                setSelectedClient(response.data[0]);
              }
            } catch (err) {
              setSelectedClient(response.data[0]);
            }
          } else if (response.data.length > 0) {
            setSelectedClient(response.data[0]);
          }
        }
      } else {
        setError(response.message || "Failed to load clients");
      }
    } catch (err) {
      console.error("Error loading clients:", err);
      setError(err.message || "Failed to load clients");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateClient = async (name) => {
    try {
      setError(null);
      const response = await createClient(name);
      if (response.status && response.data) {
        // Reload clients to get the new one
        console.log("response.data", response.data);
        
        await loadClients();
        // Select the newly created client - use the full response data
        setSelectedClient(response.data);
        return { success: true, data: response.data };
      } else {
        const errorMsg = response.message || "Failed to create client";
        setError(errorMsg);
        return { success: false, error: errorMsg };
      }
    } catch (err) {
      console.error("Error creating client:", err);
      const errorMsg = err.response?.data?.message || err.message || "Failed to create client";
      setError(errorMsg);
      return { success: false, error: errorMsg };
    }
  };

  const handleSelectClient = (client) => {
    setSelectedClient(client);
  };

  const value = {
    clients,
    selectedClient,
    loading,
    error,
    loadClients,
    createClient: handleCreateClient,
    selectClient: handleSelectClient,
    clientName: `${selectedClient?.s3BucketName}` || null,
    s3BucketName: `${selectedClient?.s3BucketName}` || null,
  };

  return <ClientContext.Provider value={value}>{children}</ClientContext.Provider>;
};

