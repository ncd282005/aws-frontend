import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useClient } from "../../contexts/ClientContext";
import {
  getQuestionnaire,
  updateQuestionnaire,
} from "../../services/api/nudgeQualityService";
import { useSnackbar } from "../../contexts/SnackbarContext";
import Modal from "../../components/ui/Modal";
import { IoIosArrowBack } from "react-icons/io";
import { HiPencil } from "react-icons/hi";
import { IoInformationCircleOutline } from "react-icons/io5";

export default function NudgeQuality() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { clientName } = useClient();
  const category = searchParams.get("category") || "";

  const [activeTab, setActiveTab] = useState("MCQ");
  const [questionnaireData, setQuestionnaireData] = useState(null);
  const [mcqData, setMcqData] = useState(null); // Store MCQ data for total products calculation
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [enabledFeatures, setEnabledFeatures] = useState({});
  const [comment, setComment] = useState("");
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingQuestionIndex, setEditingQuestionIndex] = useState(null);
  const [editingQuestionData, setEditingQuestionData] = useState(null);
  const [saving, setSaving] = useState(false);
  const { showSuccess, showError } = useSnackbar();

  // Load MCQ data once for total products calculation
  useEffect(() => {
    const loadMcqData = async () => {
      if (!clientName || !category) return;

      try {
        const response = await getQuestionnaire(clientName, category, "MCQ");
        if (response.status && response.data) {
          setMcqData(response.data);
        }
      } catch (err) {
        console.error("Error loading MCQ data:", err);
      }
    };

    loadMcqData();
  }, [clientName, category]);

  useEffect(() => {
    const loadQuestionnaire = async () => {
      if (!clientName || !category) {
        setError("Client name and category are required");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        const response = await getQuestionnaire(clientName, category, activeTab);

        if (response.status && response.data) {
          setQuestionnaireData(response.data);

          // Initialize all features as enabled by default
          const initialEnabled = {};
          if (response.data.questions) {
            response.data.questions.forEach((question, index) => {
              initialEnabled[index] = true;
            });
          }
          setEnabledFeatures(initialEnabled);
        } else {
          setError(response.message || "Failed to load questionnaire");
        }
      } catch (err) {
        console.error("Error loading questionnaire:", err);
        setError(
          err.response?.data?.message ||
            err.message ||
            "Failed to load questionnaire"
        );
      } finally {
        setLoading(false);
      }
    };

    loadQuestionnaire();
  }, [clientName, category, activeTab]);

  const handleToggleFeature = (index) => {
    setEnabledFeatures((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  const handleEdit = (questionIndex) => {
    if (
      !questionnaireData?.questions ||
      questionIndex >= questionnaireData.questions.length
    ) {
      showError("Invalid question index");
      return;
    }

    const question = questionnaireData.questions[questionIndex];
    setEditingQuestionIndex(questionIndex);
    
    if (activeTab === "DYK") {
      // DYK structure: heading, options (array of option strings)
      // Default to 3 static options if not present
      let optionsArray = [];
      if (question.options && Array.isArray(question.options) && question.options.length > 0) {
        // Convert options to strings (handle both string and object formats)
        optionsArray = question.options.map(opt => {
          if (typeof opt === "string") return opt;
          return opt?.value || opt?.label || "";
        });
      } else {
        // Default to 3 static options
        optionsArray = ["Yes", "No", "May be"];
      }
      setEditingQuestionData({
        heading: question.heading || "",
        options: optionsArray,
      });
    } else {
      // MCQ structure: question_text, options
      setEditingQuestionData({
        question_text: question.question_text || "",
        options: question.options ? [...question.options] : [],
      });
    }
    setIsEditModalOpen(true);
  };

  const handleCloseEditModal = () => {
    setIsEditModalOpen(false);
    setEditingQuestionIndex(null);
    setEditingQuestionData(null);
  };

  const handleUpdateOption = (optionIndex, field, value) => {
    setEditingQuestionData((prev) => {
      const newOptions = [...prev.options];
      if (!newOptions[optionIndex]) {
        newOptions[optionIndex] = {};
      }
      newOptions[optionIndex] = {
        ...newOptions[optionIndex],
        [field]: value,
      };
      return {
        ...prev,
        options: newOptions,
      };
    });
  };

  // Handle DYK option update (simple string array)
  const handleUpdateDYKOption = (optionIndex, value) => {
    setEditingQuestionData((prev) => {
      const newOptions = [...(prev.options || [])];
      newOptions[optionIndex] = value;
      return {
        ...prev,
        options: newOptions,
      };
    });
  };

  // Add DYK option (max 3)
  const handleAddDYKOption = () => {
    setEditingQuestionData((prev) => {
      const currentOptions = prev.options || [];
      if (currentOptions.length >= 3) {
        showError("Maximum 3 options allowed");
        return prev;
      }
      return {
        ...prev,
        options: [...currentOptions, ""],
      };
    });
  };

  // Remove DYK option (min 2)
  const handleRemoveDYKOption = (optionIndex) => {
    setEditingQuestionData((prev) => {
      const currentOptions = prev.options || [];
      if (currentOptions.length <= 2) {
        showError("Minimum 2 options required");
        return prev;
      }
      const newOptions = currentOptions.filter((_, index) => index !== optionIndex);
      return {
        ...prev,
        options: newOptions,
      };
    });
  };

  const handleSaveQuestion = async () => {
    if (!editingQuestionData || editingQuestionIndex === null) {
      showError("No question data to save");
      return;
    }

    if (activeTab === "DYK") {
      // Validate DYK fields: heading and options
      if (
        !editingQuestionData.heading ||
        editingQuestionData.heading.trim() === ""
      ) {
        showError("Question is required");
        return;
      }
      if (
        !editingQuestionData.options ||
        editingQuestionData.options.length < 2
      ) {
        showError("Minimum 2 display options required");
        return;
      }
      if (editingQuestionData.options.length > 3) {
        showError("Maximum 3 display options allowed");
        return;
      }
      // Validate all options are filled
      const emptyOptions = editingQuestionData.options.filter(
        (opt) => !opt || opt.trim() === ""
      );
      if (emptyOptions.length > 0) {
        showError("All display options must be filled");
        return;
      }
    } else {
      // Validate MCQ fields: question_text and options
      if (
        !editingQuestionData.question_text ||
        editingQuestionData.question_text.trim() === ""
      ) {
        showError("Question text is required");
        return;
      }

      // Validate options
      if (
        !editingQuestionData.options ||
        editingQuestionData.options.length === 0
      ) {
        showError("At least one option is required");
        return;
      }
    }

    try {
      setSaving(true);
      
      // Transform DYK data for saving
      let dataToSave = editingQuestionData;
      if (activeTab === "DYK") {
        // Convert options array to the format expected by backend
        // Backend expects: { heading, options: [string, string, ...] }
        dataToSave = {
          heading: editingQuestionData.heading,
          options: editingQuestionData.options || [],
        };
      }
      
      const response = await updateQuestionnaire(
        clientName,
        category,
        editingQuestionIndex,
        dataToSave,
        activeTab
      );

      if (response.status) {
        showSuccess("Question updated successfully");

        // Reload questionnaire to get updated data
        const updatedResponse = await getQuestionnaire(clientName, category, activeTab);
        if (updatedResponse.status && updatedResponse.data) {
          setQuestionnaireData(updatedResponse.data);
        }

        handleCloseEditModal();
      } else {
        showError(response.message || "Failed to update question");
      }
    } catch (err) {
      console.error("Error updating question:", err);
      showError(
        err.response?.data?.message ||
          err.message ||
          "Failed to update question"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = () => {
    // TODO: Implement submit functionality
    console.log("Submit with:", { enabledFeatures, comment });
    alert("Submit functionality coming soon");
  };

  const handleCancel = () => {
    navigate(-1);
  };

  // Calculate total products from MCQ questions (same for both tabs)
  const getTotalProducts = () => {
    // Always use MCQ data for total products calculation
    const dataToUse = mcqData || questionnaireData;
    if (
      !dataToUse?.questions ||
      dataToUse.questions.length === 0
    ) {
      return 0;
    }
    // Get the maximum count from all options in all questions
    let maxCount = 0;
    dataToUse.questions.forEach((question) => {
      if (question.options && question.options.length > 0) {
        question.options.forEach((option) => {
          if (option.count && option.count > maxCount) {
            maxCount = option.count;
          }
        });
      }
    });
    return maxCount;
  };

  // Calculate feature percentage (coverage)
  const getFeaturePercentage = (question) => {
    // DYK questions don't have percentages
    if (activeTab === "DYK") {
      return 0;
    }
    if (!question.options || question.options.length === 0) {
      return 0;
    }
    // Sum up all option counts
    const totalCount = question.options.reduce(
      (sum, option) => sum + (option.count || 0),
      0
    );
    const maxCount = getTotalProducts();
    if (maxCount === 0) return 0;
    return Math.round((totalCount / maxCount) * 100);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading questionnaire...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <button
            onClick={handleCancel}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            <IoIosArrowBack className="w-4 h-4" />
            Back
          </button>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
          <p className="text-red-800">{error}</p>
          <p className="text-sm text-red-600 mt-2">
            Please run the nudge quality script first to generate the
            questionnaire.
          </p>
        </div>
      </div>
    );
  }

  if (!questionnaireData || !questionnaireData.questions) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <button
            onClick={handleCancel}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            <IoIosArrowBack className="w-4 h-4" />
            Back
          </button>
        </div>
        <div className="text-center py-12">
          <p className="text-gray-600">No questionnaire data available</p>
        </div>
      </div>
    );
  }

  const totalProducts = getTotalProducts();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={handleCancel}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            <IoIosArrowBack className="w-4 h-4" />
            Back
          </button>
          <h1 className="text-xl font-semibold text-[#3D4344]">
            Nudge Quality
          </h1>
        </div>
      </div>

      {/* Tabs */}
      <div className="inline-flex gap-2 bg-white p-1 rounded-[14px]" style={{ boxShadow: "0px 0px 30px 0px #0000000D" }}>
        <button
          onClick={() => setActiveTab("MCQ")}
          className={`px-3 py-0.5 w-[120px] h-[34px] font-semibold text-sm transition-colors ${
            activeTab === "MCQ"
              ? "text-white bg-[#1994BE] rounded-[12px]"
              : "text-black font-semibold bg-transparent hover:text-black"
          }`}
        >
          MCQ
        </button>
        <button
          onClick={() => setActiveTab("DYK")}
          className={`px-3 py-0.5 w-[120px] h-[34px] font-semibold text-sm transition-colors ${
            activeTab === "DYK"
              ? "text-white bg-[#1994BE] rounded-[12px]"
              : "text-black bg-transparent hover:text-black"
          }`}
        >
          DYK
        </button>
      </div>

      {/* Category Header */}
      <div className="mt-6">
        <h2 className="text-xl font-semibold text-[#3D4344]">
          {category}{" "}
          <span className="font-[400]">
            ( Total Products{" "}
            <span className="text-[#1994BE] font-semibold">
              {totalProducts}
            </span>{" "}
            )
          </span>
        </h2>
      </div>

      {/* Questions */}
      <div className="space-y-6">
        {questionnaireData.questions.map((question, questionIndex) => {
          const isEnabled = enabledFeatures[questionIndex] !== false;
          const featurePercentage = getFeaturePercentage(question);
          const facetName =
            question.facet_to_ask?.replace("attr.", "") || "Unknown";

          return (
            <div
              key={questionIndex}
              className="bg-[#F7F9FE] rounded-lg border border-gray-200 p-6 shadow-sm"
            >
              {/* Feature Header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isEnabled}
                      onChange={() => handleToggleFeature(questionIndex)}
                      className="sr-only peer"
                    />
                    <div
                      className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-white after:peer-checked:bg-[#1994BE] after:peer-checked:border-[#1994BE]"
                      style={
                        isEnabled
                          ? { border: "1px solid rgba(25, 148, 190, 0.36)" }
                          : {}
                      }
                    ></div>
                  </label>
                  <span className="text-[15px] font-bold text-[#3D4344]">
                    {activeTab === "DYK" ? (
                      `DYK - ${questionIndex + 1}`
                    ) : (
                      <>
                        Feature - {facetName}
                      </>
                    )}
                  </span>
                </div>
                <button
                  onClick={() => handleEdit(questionIndex)}
                  className="text-[#188FB7] hover:text-[#147a9d] transition-colors"
                >
                  <HiPencil className="w-5 h-5" />
                </button>
              </div>

              {/* Question Content */}
              {activeTab === "DYK" ? (
                // DYK Display: Heading and Options
                <div className="mb-4">
                  <div className="flex items-start gap-2">
                    <div className="flex-shrink-0">
                      <span className="text-sm font-bold text-[#3D4344] block pt-3">
                        Question-{questionIndex + 1}
                      </span>
                      <span className="text-sm font-bold text-[#3D4344] block" style={{ paddingTop: 'calc(0.75rem + 22px)' }}>
                        Display
                      </span>
                    </div>
                    <div className="flex-1">
                      {/* Question Container */}
                      <div className="p-3 bg-white rounded-[10px] border border-gray-200 mb-3" style={{ boxShadow: "0px 0px 20px 0px #0000000D" }}>
                        <p className="text-[15px] font-bold text-[#3D4344]">
                          {question.heading || ""}
                        </p>
                      </div>
                      {/* Display Options Container */}
                      <div>
                        {(() => {
                          // Get options array or default to 3 static options
                          let displayOptions = [];
                          if (question.options && Array.isArray(question.options) && question.options.length > 0) {
                            displayOptions = question.options.map(opt => {
                              if (typeof opt === "string") return opt;
                              return opt?.value || opt?.label || "";
                            });
                          } else {
                            // Default to 3 static options if not present
                            displayOptions = ["Yes", "No", "May be"];
                          }
                          
                          return (
                            <div className="flex flex-wrap gap-2">
                              {displayOptions.map((option, optIdx) => (
                                <div
                                  key={optIdx}
                                  className="px-3 py-2 bg-white rounded-[10px] inline-flex"
                                  style={{ boxShadow: "0px 0px 20px 0px #0000000D" }}
                                >
                                  <span className="text-sm text-[#3D4344] whitespace-nowrap font-bold">{option}</span>
                                </div>
                              ))}
                            </div>
                          );
                        })()}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                // MCQ Display: Question and Options
                <div className="mb-4">
                  <div className="flex items-start gap-2">
                    <span className="text-sm font-bold text-[#3D4344] flex-shrink-0 pt-3">
                      Question-{questionIndex + 1}
                    </span>
                    <div className="flex-1">
                      <div className="p-3 bg-white rounded-lg border border-gray-200 mb-4">
                        <p className="text-[15px] font-bold text-[#3D4344]">
                          {question.question_text}
                        </p>
                      </div>

                      {/* Options */}
                      <div className="space-y-3">
                        {question.options?.map((option, optionIndex) => {
                          const percentage = option.percentage || "0%";
                          const label = option.label || option.value || "Unknown";
                          const description = option.description || "";

                          return (
                            <div
                              key={optionIndex}
                              className="flex items-start gap-4 p-3 bg-gray-50 rounded-lg border border-gray-200"
                            >
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1 text-[15px] font-bold">
                                  <span className="text-[#3D4344]">{label}</span>
                                  <span className="text-[#188FB7]">
                                    ({percentage})
                                  </span>
                                </div>
                                {description && (
                                  <div className="flex items-start gap-2 mt-2 p-2 bg-white rounded border border-gray-200">
                                    <IoInformationCircleOutline
                                      color="#1994BE"
                                      className="w-4 h-4 mt-0.5 flex-shrink-0"
                                    />
                                    <span className="text-sm text-[#000000]">
                                      {description}
                                    </span>
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Comment Section */}
      <div className="mt-8">
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Add a Comment..."
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#188FB7] focus:border-[#188FB7] resize-none"
          rows={4}
        />
      </div>

      {/* Action Buttons */}
      <div className="flex justify-center gap-4 mt-8 pb-6">
        <button
          onClick={handleCancel}
          className="px-8 py-3 bg-white border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors"
        >
          Cancel
        </button>
        <button
          onClick={handleSubmit}
          className="px-8 py-3 bg-[#188FB7] text-white font-medium rounded-lg hover:bg-[#147a9d] transition-colors"
        >
          Submit
        </button>
      </div>

      {/* Edit Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={handleCloseEditModal}
        title={
          activeTab === "DYK"
            ? category || "DYK"
            : editingQuestionIndex !== null &&
              questionnaireData?.questions?.[editingQuestionIndex]
            ? `Feature - ${
                questionnaireData.questions[
                  editingQuestionIndex
                ].facet_to_ask?.replace("attr.", "") || "Unknown"
              }`
            : "Edit Question"
        }
        size="7xl"
      >
        {editingQuestionData && (
          <div className="space-y-6">
            {activeTab === "DYK" ? (
              // DYK Edit Form: Question and Display Options
              <>
                <div>
                  <label className="block text-sm font-semibold text-[#3D4344] mb-2">
                    Question
                  </label>
                  <textarea
                    value={editingQuestionData.heading || ""}
                    onChange={(e) =>
                      setEditingQuestionData({
                        ...editingQuestionData,
                        heading: e.target.value,
                      })
                    }
                    className="w-full px-4 py-2 border border-[#188FB7] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#188FB7] text-[#3D4344] resize-none"
                    placeholder="Enter question"
                    rows={3}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-[#3D4344] mb-3">
                    Display
                  </label>
                  <div className="space-y-3">
                    {(editingQuestionData.options || []).map((option, optionIndex) => (
                      <div key={optionIndex} className="flex items-center gap-2">
                        <label className="block text-sm font-semibold text-[#3D4344] min-w-[120px]">
                          Display Option {optionIndex + 1}
                        </label>
                        <input
                          type="text"
                          value={option || ""}
                          onChange={(e) =>
                            handleUpdateDYKOption(optionIndex, e.target.value)
                          }
                          className="flex-1 px-4 py-2 border border-[#188FB7] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#188FB7] text-[#3D4344]"
                          placeholder="Enter option text"
                        />
                        <div className="flex gap-2">
                          {optionIndex === (editingQuestionData.options || []).length - 1 &&
                          (editingQuestionData.options || []).length < 3 && (
                            <button
                              type="button"
                              onClick={handleAddDYKOption}
                              className="w-8 h-8 bg-[#188FB7] text-white rounded flex items-center justify-center hover:bg-[#147a9d] transition-colors"
                            >
                              <span className="text-lg font-bold">+</span>
                            </button>
                          )}
                          {(editingQuestionData.options || []).length > 2 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveDYKOption(optionIndex)}
                              className="w-8 h-8 bg-[#292929] text-white rounded flex items-center justify-center hover:bg-[#1a1a1a] transition-colors"
                            >
                              <span className="text-lg font-bold">-</span>
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              // MCQ Edit Form: Question and Options
              <div className="space-y-4">
                {/* Question Text Field */}
                <div>
                  <label className="block text-sm font-semibold text-[#3D4344] mb-2">
                    Question
                  </label>
                  <textarea
                    value={editingQuestionData.question_text || ""}
                    onChange={(e) =>
                      setEditingQuestionData({
                        ...editingQuestionData,
                        question_text: e.target.value,
                      })
                    }
                    className="w-full px-4 py-2 border border-[#188FB7] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#188FB7] text-[#3D4344] resize-none"
                    placeholder="Enter question text"
                    rows={2}
                  />
                </div>
                
                {/* Options */}
                {editingQuestionData.options?.map((option, optionIndex) => (
                  <div key={optionIndex} className="space-y-2">
                    <div className="grid grid-cols-2 gap-4">
                      {/* Option Value */}
                      <div>
                        <label className="block text-sm font-semibold text-[#3D4344] mb-2">
                          Option
                        </label>
                        <input
                          type="text"
                          value={option.label || ""}
                          onChange={(e) =>
                            handleUpdateOption(
                              optionIndex,
                              "label",
                              e.target.value
                            )
                          }
                          className="w-full px-4 py-2 border border-[#188FB7] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#188FB7] text-[#3D4344]"
                          placeholder="Enter option label"
                        />
                      </div>
                      {/* Tool Tip */}
                      <div>
                        <label className="block text-sm font-semibold text-[#3D4344] mb-2">
                          Tooltip
                        </label>
                        <textarea
                          value={option.description || ""}
                          onChange={(e) =>
                            handleUpdateOption(
                              optionIndex,
                              "description",
                              e.target.value
                            )
                          }
                          className="w-full px-4 py-2 border border-[#188FB7] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#188FB7] text-[#3D4344]"
                          placeholder="Enter tooltip"
                          rows={3}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex justify-end gap-4 pt-4 border-t border-gray-200">
              <button
                onClick={handleCloseEditModal}
                disabled={saving}
                className="px-6 py-2 bg-[#292929] text-white font-medium rounded-[14px]"
              >
                Close
              </button>
              <button
                onClick={handleSaveQuestion}
                disabled={saving}
                className="px-6 py-2 bg-[#188FB7] text-white font-medium rounded-[14px]"
              >
                {saving ? "Saving..." : "Save"}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
