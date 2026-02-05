import axiosInstance from "./axiosConfig";

/**
 * Get all clients
 * @returns {Promise} - Response with clients data
 */
export const getAllClients = async () => {
  const response = await axiosInstance.get("/admin/clients");
  return response.data;
};

/**
 * Create a new client
 * @param {Object} clientData - Client data object
 * @param {string} clientData.domain - Client domain
 * @param {string} clientData.companyName - Company name
 * @param {string} clientData.name - Contact name
 * @param {string} clientData.email - Email address
 * @param {string} clientData.mobile - Mobile number
 * @param {File} clientData.logo - Logo file (optional)
 * @returns {Promise} - Response with created client data
 */
export const createClient = async (clientData) => {
  const formData = new FormData();
  
  formData.append("domain", clientData.domain);
  formData.append("companyName", clientData.companyName);
  formData.append("name", clientData.name);
  formData.append("email", clientData.email);
  formData.append("mobile", clientData.mobile);
  
  // Append logo file if provided
  if (clientData.logo) {
    formData.append("logo", clientData.logo);
  }

  const response = await axiosInstance.post("/admin/clients", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
};

