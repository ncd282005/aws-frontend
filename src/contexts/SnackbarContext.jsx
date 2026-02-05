import React, { createContext, useContext, useState } from "react";
import Snackbar from "../components/ui/Snackbar";

const SnackbarContext = createContext();

export const useSnackbar = () => {
  const context = useContext(SnackbarContext);
  if (!context) {
    throw new Error("useSnackbar must be used within a SnackbarProvider");
  }
  return context;
};

export const SnackbarProvider = ({ children }) => {
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    type: "success",
  });

  const showSnackbar = (message, type = "success", duration = 4000) => {
    setSnackbar({
      open: true,
      message,
      type,
      duration,
    });
  };

  const hideSnackbar = () => {
    setSnackbar((prev) => ({ ...prev, open: false }));
  };

  const showSuccess = (message, duration) => {
    showSnackbar(message, "success", duration);
  };

  const showError = (message, duration) => {
    showSnackbar(message, "error", duration);
  };

  const value = {
    showSnackbar,
    showSuccess,
    showError,
    hideSnackbar,
  };

  return (
    <SnackbarContext.Provider value={value}>
      {children}
      <Snackbar
        open={snackbar.open}
        message={snackbar.message}
        type={snackbar.type}
        onClose={hideSnackbar}
        duration={snackbar.duration}
      />
    </SnackbarContext.Provider>
  );
};

