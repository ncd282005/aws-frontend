import axiosInstance from "./axiosConfig";

export async function getJourneyDashboardData(params = {}) {
  const response = await axiosInstance.get("/admin/journey-dashboard", {
    params,
  });
  return response.data;
}

