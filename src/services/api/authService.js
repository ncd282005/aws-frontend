import axiosInstance from "./axiosConfig";

/**
 * Admin login
 * @param {string} email - Admin email
 * @param {string} password - Admin password
 * @returns {Promise} - Response with token and admin data
 */
export const adminLogin = async (email, password) => {
  const response = await axiosInstance.post(
    "/admin/login",
    { email, password },
    {
      skipAuth: true,
    }
  );
  return response.data;
};

/**
 * Admin logout
 * @returns {Promise} - Response with logout status
 */
export const adminLogout = async () => {
  const response = await axiosInstance.post("/admin/admin-logout", {});
  return response.data;
};

