import axios from "axios";

// Base API URL - update this with your backend URL
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "https://playground.mprompto.in:3000/api/v1";

// Create axios instance with default config
const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, // 30 seconds timeout for file uploads
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor - Add auth token if available (optional)
// Skip token for public endpoints like /upload-csv
axiosInstance.interceptors.request.use(
  (config) => {
    // Skip auth if explicitly set or if it's a public endpoint
    const skipAuth = config.skipAuth === true;
    
    // Only skip auth if explicitly set (e.g., for login endpoint)
    // All other endpoints require authentication
    if (!skipAuth) {
      const token = localStorage.getItem("adminToken") || localStorage.getItem("token");
      
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    
    // Remove skipAuth from config as it's not a valid axios option
    delete config.skipAuth;
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - Handle common errors
axiosInstance.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Handle common errors
    if (error.response) {
      // Server responded with error status
      switch (error.response.status) {
        case 401:
          // Unauthorized - clear auth and redirect to login
          console.error("Unauthorized access");
          localStorage.removeItem("adminToken");
          localStorage.removeItem("adminData");
          // Redirect to login page
          if (window.location.pathname !== "/login") {
            window.location.href = "/login";
          }
          break;
        case 403:
          console.error("Forbidden access");
          break;
        case 404:
          console.error("Resource not found");
          break;
        case 500:
          console.error("Server error");
          break;
        default:
          console.error("Request failed:", error.response.data);
      }
    } else if (error.request) {
      // Request was made but no response received
      console.error("No response received:", error.request);
    } else {
      // Error in setting up the request
      console.error("Error:", error.message);
    }
    
    return Promise.reject(error);
  }
);

export default axiosInstance;

