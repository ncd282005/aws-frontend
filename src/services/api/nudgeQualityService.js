import axiosInstance from "./axiosConfig";

/**
 * Get questionnaire data
 * @param {string} clientName - Client name
 * @param {string} category - Category name
 * @param {string} type - Type: "MCQ" or "DYK" (defaults to "MCQ")
 * @returns {Promise} - Response with questionnaire data
 */
export const getQuestionnaire = async (clientName, category, type = "MCQ") => {
  const response = await axiosInstance.get("/admin/nudge-quality/questionnaire", {
    params: { clientName, category, type },
  });
  return response.data;
};

/**
 * Update questionnaire data
 * @param {string} clientName - Client name
 * @param {string} category - Category name
 * @param {number} questionIndex - Index of the question to update
 * @param {object} questionData - Updated question data
 * @param {string} type - Type: "MCQ" or "DYK" (defaults to "MCQ")
 * @returns {Promise} - Response with updated question data
 */
export const updateQuestionnaire = async (clientName, category, questionIndex, questionData, type = "MCQ") => {
  const response = await axiosInstance.put(
    "/admin/nudge-quality/questionnaire",
    {
      clientName,
      category,
      questionIndex,
      questionData,
      type,
    }
  );
  return response.data;
};

