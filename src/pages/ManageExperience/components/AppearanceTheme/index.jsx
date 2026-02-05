import { useState, useMemo, useEffect } from "react";
import Button from "../../../../components/ui/Button";
import { useClient } from "../../../../contexts/ClientContext";
import { useSnackbar } from "../../../../contexts/SnackbarContext";
import {
    getThemeConfig,
    saveThemeConfig,
    resetThemeConfig,
} from "../../../../services/api/themeConfigService";
import ThemeForm from "./components/ThemeForm";
import ThemePreview from "./components/ThemePreview";

// Helper function to convert pixel value back to pattern name (for backward compatibility)
const convertPxToPattern = (pxValue) => {
    if (!pxValue || typeof pxValue !== 'string') return "rounded";

    // If already a pattern name, return as is
    if (['none', 'small', 'normal', 'rounded', 'wide'].includes(pxValue)) {
        return pxValue;
    }

    // Extract numeric value from px string
    const numValue = parseInt(pxValue.replace('px', ''));
    if (isNaN(numValue)) return "rounded";

    // Convert to closest pattern
    if (numValue === 0) return "none";
    if (numValue <= 4) return "small";
    if (numValue <= 12) return "normal";
    if (numValue <= 20) return "rounded";
    return "wide";
};

// Helper function to convert font size pattern to pixel value
const getHeadingFontSizeValue = (pattern) => {
    const patternMap = {
        small: "14px",
        medium: "16px",
        large: "18px",
        xlarge: "20px",
    };
    return patternMap[pattern] || patternMap.medium;
};

const getButtonFontSizeValue = (pattern) => {
    const patternMap = {
        small: "12px",
        medium: "14px",
        large: "16px",
        xlarge: "18px",
    };
    return patternMap[pattern] || patternMap.medium;
};

// Helper function to convert pixel value back to pattern name (for backward compatibility)
const convertPxToHeadingPattern = (pxValue) => {
    if (!pxValue || typeof pxValue !== 'string') return "medium";
    if (['small', 'medium', 'large', 'xlarge'].includes(pxValue)) return pxValue;
    const numValue = parseInt(pxValue.replace('px', ''));
    if (isNaN(numValue)) return "medium";
    if (numValue <= 14) return "small";
    if (numValue <= 16) return "medium";
    if (numValue <= 18) return "large";
    return "xlarge";
};

const convertPxToButtonPattern = (pxValue) => {
    if (!pxValue || typeof pxValue !== 'string') return "medium";
    if (['small', 'medium', 'large', 'xlarge'].includes(pxValue)) return pxValue;
    const numValue = parseInt(pxValue.replace('px', ''));
    if (isNaN(numValue)) return "medium";
    if (numValue <= 12) return "small";
    if (numValue <= 14) return "medium";
    if (numValue <= 16) return "large";
    return "xlarge";
};

// Default theme values
const DEFAULT_THEME = {
    nudgeTheme: "dark",
    cardTopLeftRadius: "rounded",
    cardTopRightRadius: "rounded",
    cardBottomLeftRadius: "rounded",
    cardBottomRightRadius: "rounded",
    fontFamily: "Arial",
    faqFontSize: "medium",
    optionButtonFontSize: "medium",
};

// Fixed values for selected option buttons (not editable)
const SELECTED_BUTTON_COLOR = "#EEEEEE";
const SELECTED_BUTTON_FONT_COLOR = "#1F2937";

export default function AppearanceTheme() {
    const { clientName: selectedClient } = useClient();
    const { showSuccess, showError } = useSnackbar();

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [resetting, setResetting] = useState(false);

    const [nudgeTheme, setNudgeTheme] = useState(DEFAULT_THEME.nudgeTheme);
    const [cardTopLeftRadius, setCardTopLeftRadius] = useState(
        DEFAULT_THEME.cardTopLeftRadius
    );
    const [cardTopRightRadius, setCardTopRightRadius] = useState(
        DEFAULT_THEME.cardTopRightRadius
    );
    const [cardBottomLeftRadius, setCardBottomLeftRadius] = useState(
        DEFAULT_THEME.cardBottomLeftRadius
    );
    const [cardBottomRightRadius, setCardBottomRightRadius] = useState(
        DEFAULT_THEME.cardBottomRightRadius
    );
    const [faqFontSize, setFaqFontSize] = useState(DEFAULT_THEME.faqFontSize);
    const [optionButtonFontSize, setOptionButtonFontSize] = useState(
        DEFAULT_THEME.optionButtonFontSize
    );
    const [fontFamily, setFontFamily] = useState(DEFAULT_THEME.fontFamily);

    // Load theme configuration on mount and when client changes
    useEffect(() => {
        const loadThemeConfig = async () => {
            if (!selectedClient) {
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                const response = await getThemeConfig(selectedClient);

                if (response.status && response.data) {
                    const config = response.data;
                    setNudgeTheme(config.nudgeTheme || DEFAULT_THEME.nudgeTheme);
                    setCardTopLeftRadius(
                        convertPxToPattern(config.cardTopLeftRadius) || DEFAULT_THEME.cardTopLeftRadius
                    );
                    setCardTopRightRadius(
                        convertPxToPattern(config.cardTopRightRadius) || DEFAULT_THEME.cardTopRightRadius
                    );
                    setCardBottomLeftRadius(
                        convertPxToPattern(config.cardBottomLeftRadius) || DEFAULT_THEME.cardBottomLeftRadius
                    );
                    setCardBottomRightRadius(
                        convertPxToPattern(config.cardBottomRightRadius) || DEFAULT_THEME.cardBottomRightRadius
                    );
                    setFontFamily(config.fontFamily || DEFAULT_THEME.fontFamily);
                    setFaqFontSize(
                        convertPxToHeadingPattern(config.faqFontSize) || DEFAULT_THEME.faqFontSize
                    );
                    setOptionButtonFontSize(
                        convertPxToButtonPattern(config.optionButtonFontSize) || DEFAULT_THEME.optionButtonFontSize
                    );
                }
            } catch (error) {
                console.error("Error loading theme configuration:", error);
                showError(
                    error.response?.data?.message ||
                    "Failed to load theme configuration"
                );
            } finally {
                setLoading(false);
            }
        };

        loadThemeConfig();
    }, [selectedClient, showError]);

    // Memoized theme settings object for backend (with pattern names)
    const themeSettings = useMemo(
        () => ({
            nudgeTheme,
            cardTopLeftRadius,
            cardTopRightRadius,
            cardBottomLeftRadius,
            cardBottomRightRadius,
            faqFontSize, // Keep as pattern name for backend
            optionButtonFontSize, // Keep as pattern name for backend
            selectedOptionButtonColor: SELECTED_BUTTON_COLOR,
            selectedOptionButtonFontColor: SELECTED_BUTTON_FONT_COLOR,
            fontFamily,
        }),
        [
            nudgeTheme,
            cardTopLeftRadius,
            cardTopRightRadius,
            cardBottomLeftRadius,
            cardBottomRightRadius,
            faqFontSize,
            optionButtonFontSize,
            fontFamily,
        ]
    );

    // Memoized preview settings object (converts pattern names to px for display)
    const previewSettings = useMemo(
        () => ({
            ...themeSettings,
            faqFontSize: getHeadingFontSizeValue(faqFontSize), // Convert pattern to px for preview
            optionButtonFontSize: getButtonFontSizeValue(optionButtonFontSize), // Convert pattern to px for preview
        }),
        [themeSettings, faqFontSize, optionButtonFontSize]
    );

    const handleReset = async () => {
        if (!selectedClient) {
            showError("Please select a client first");
            return;
        }

        try {
            setResetting(true);
            const response = await resetThemeConfig(selectedClient);

            if (response.status && response.data) {
                const config = response.data;
                setNudgeTheme(config.nudgeTheme || DEFAULT_THEME.nudgeTheme);
                setCardTopLeftRadius(
                    convertPxToPattern(config.cardTopLeftRadius) || DEFAULT_THEME.cardTopLeftRadius
                );
                setCardTopRightRadius(
                    convertPxToPattern(config.cardTopRightRadius) || DEFAULT_THEME.cardTopRightRadius
                );
                setCardBottomLeftRadius(
                    convertPxToPattern(config.cardBottomLeftRadius) || DEFAULT_THEME.cardBottomLeftRadius
                );
                setCardBottomRightRadius(
                    convertPxToPattern(config.cardBottomRightRadius) || DEFAULT_THEME.cardBottomRightRadius
                );
                setFontFamily(config.fontFamily || DEFAULT_THEME.fontFamily);
                setFaqFontSize(
                    convertPxToHeadingPattern(config.faqFontSize) || DEFAULT_THEME.faqFontSize
                );
                setOptionButtonFontSize(
                    convertPxToButtonPattern(config.optionButtonFontSize) || DEFAULT_THEME.optionButtonFontSize
                );

                showSuccess("Theme configuration reset to default successfully");
            }
        } catch (error) {
            console.error("Error resetting theme configuration:", error);
            showError(
                error.response?.data?.message ||
                "Failed to reset theme configuration"
            );
        } finally {
            setResetting(false);
        }
    };

    const handleUpdate = async () => {
        if (!selectedClient) {
            showError("Please select a client first");
            return;
        }

        try {
            setSaving(true);
            const updateData = {
                clientName: selectedClient,
                ...themeSettings,
            };

            const response = await saveThemeConfig(updateData);

            if (response.status) {
                showSuccess("Theme configuration saved successfully");
            }
        } catch (error) {
            console.error("Error saving theme configuration:", error);
            showError(
                error.response?.data?.message || "Failed to save theme configuration"
            );
        } finally {
            setSaving(false);
        }
    };

    // Select input options - defined outside component or memoized for better performance
    const selectOptions = {
        nudgeTheme: [
            { value: "dark", label: "Dark" },
            { value: "light", label: "Light" },
            { value: "grey", label: "Grey" },
        ],
        cardTopLeftRadius: [
            { value: "none", label: "None" },
            { value: "small", label: "Small" },
            { value: "normal", label: "Normal" },
            { value: "rounded", label: "Rounded" },
            { value: "wide", label: "Wide" },
        ],
        cardTopRightRadius: [
            { value: "none", label: "None" },
            { value: "small", label: "Small" },
            { value: "normal", label: "Normal" },
            { value: "rounded", label: "Rounded" },
            { value: "wide", label: "Wide" },
        ],
        faqFontSize: [
            { value: "small", label: "Small" },
            { value: "medium", label: "Medium" },
            { value: "large", label: "Large" },
            { value: "xlarge", label: "Extra Large" },
        ],
        optionButtonFontSize: [
            { value: "small", label: "Small" },
            { value: "medium", label: "Medium" },
            { value: "large", label: "Large" },
            { value: "xlarge", label: "Extra Large" },
        ],
        fontFamily: [
            { value: "Inter", label: "Inter" },
            { value: "Roboto", label: "Roboto" },
            { value: "Arial", label: "Arial" },
            { value: "sans-serif", label: "sans-serif" },
            { value: "serif", label: "serif" },
            { value: "monospace", label: "monospace" },
        ],
    };

    if (loading) {
        return (
            <div className="space-y-6">
                <h1 className="text-xl font-semibold text-gray-800">
                    Appearance & Theme
                </h1>
                <div className="flex items-center justify-center py-12">
                    <div className="text-gray-500">Loading theme configuration...</div>
                </div>
            </div>
        );
    }

    if (!selectedClient) {
        return (
            <div className="space-y-6">
                <h1 className="text-xl font-semibold text-gray-800">
                    Appearance & Theme
                </h1>
                <div className="flex items-center justify-center py-12">
                    <div className="text-gray-500">Please select a client first</div>
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-full">
            <h1 className="text-xl font-semibold text-gray-800 mb-6">
                Appearance & Theme
            </h1>

            <div className="flex flex-col lg:flex-row gap-8 flex-1 items-stretch min-h-0">
                {/* Left Column: Form */}
                <ThemeForm nudgeTheme={nudgeTheme} setNudgeTheme={setNudgeTheme} cardTopLeftRadius={cardTopLeftRadius} setCardTopLeftRadius={setCardTopLeftRadius} cardTopRightRadius={cardTopRightRadius} setCardTopRightRadius={setCardTopRightRadius} fontFamily={fontFamily} setFontFamily={setFontFamily} faqFontSize={faqFontSize} setFaqFontSize={setFaqFontSize} optionButtonFontSize={optionButtonFontSize} setOptionButtonFontSize={setOptionButtonFontSize} selectOptions={selectOptions} />

                {/* Right Column: Preview UI - Fixed at mobile width */}
                <ThemePreview themeSettings={previewSettings} />
            </div>

            {/* Action Buttons - Middle Bottom Footer */}
            <div className="flex justify-center space-x-4 pt-6 mt-6 border-t border-gray-200">
                <Button
                    variant="outline"
                    onClick={handleReset}
                    disabled={loading || saving || resetting || !selectedClient}
                >
                    {resetting ? "Resetting..." : "Reset"}
                </Button>
                <Button
                    variant="primary"
                    onClick={handleUpdate}
                    disabled={loading || saving || resetting || !selectedClient}
                >
                    {saving ? "Saving..." : "Update"}
                </Button>
            </div>
        </div>
    );
}
