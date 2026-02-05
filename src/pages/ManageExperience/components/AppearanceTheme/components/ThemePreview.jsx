/**
 * ThemePreview Component
 * Displays a live preview of the nudge UI with theme customization settings
 * 
 * @param {Object} themeSettings - All theme settings to preview
 */
export default function ThemePreview({ themeSettings }) {
    const {
        nudgeTheme,
        cardTopLeftRadius,
        cardTopRightRadius,
        faqFontSize,
        optionButtonFontSize,
        selectedOptionButtonColor,
        selectedOptionButtonFontColor,
        fontFamily,
    } = themeSettings;

    // Helper function to convert border radius pattern to pixel value
    const convertBorderRadius = (pattern) => {
        const patternMap = {
            none: "0px",
            small: "8px",
            normal: "16px",
            rounded: "24px",
            wide: "32px",
        };
        // If already in px format (backward compatibility), return as is
        if (pattern?.includes('px')) {
            return pattern;
        }
        return patternMap[pattern] || patternMap.normal;
    };

    // Calculate border radius for the popup container (only top corners)
    const topLeftRadius = convertBorderRadius(cardTopLeftRadius);
    const topRightRadius = convertBorderRadius(cardTopRightRadius);
    const popupBorderRadius = `${topLeftRadius} ${topRightRadius} 0 0`;

    // Get background color based on nudge theme
    const getNudgeBackgroundColor = () => {
        switch (nudgeTheme?.toLowerCase()) {
            case 'grey':
            case 'gray':
                return '#CECECECC';
            case 'light':
                return '#FFFFFFCC';
            case 'dark':
            default:
                return '#1F2937CC';
        }
    };

    // Get text color based on nudge theme (black for grey/light, white for dark)
    const getTextColor = () => {
        switch (nudgeTheme?.toLowerCase()) {
            case 'grey':
            case 'gray':
            case 'light':
                return '#000000';
            case 'dark':
            default:
                return '#ffffff';
        }
    };

    const nudgeBackgroundColor = getNudgeBackgroundColor();
    const defaultTextColor = getTextColor();

    return (
        <div className="w-full lg:w-[375px] flex-shrink-0 flex items-center justify-center min-h-0">
            <div className="relative w-full flex items-start justify-center">
                {/* Mobile Screen Frame */}
                <div
                    className="relative bg-black rounded-[2.5rem] p-2 shadow-2xl"
                    style={{
                        width: '375px',
                        height: '667px',
                        aspectRatio: '375/667',
                    }}
                >
                    {/* Mobile Screen Content */}
                    <div className="relative w-full h-full bg-white rounded-[2rem] overflow-hidden">
                        {/* Background Content (blurred) */}
                        <div
                            className="absolute inset-0 bg-cover bg-center"
                            style={{
                                backgroundImage: 'url("/product-image-background.jpg")',
                                filter: 'blur(3px)',
                                zIndex: 1,
                            }}
                            aria-hidden="true"
                        />

                        {/* Overlay Background - Dark blurred overlay */}
                        <div
                            className="absolute inset-0 bg-black/50 backdrop-blur-[3px]"
                            style={{
                                zIndex: 9998,
                            }}
                        />

                        {/* Nudge Popup Container - Bottom Sheet */}
                        <div
                            className="absolute bottom-0 left-0 right-0 w-full p-5 shadow-[0_-4px_20px_rgba(0,0,0,0.3)]"
                            style={{
                                backgroundColor: nudgeBackgroundColor,
                                borderRadius: popupBorderRadius,
                                fontFamily: fontFamily,
                                WebkitFontSmoothing: 'antialiased',
                                MozOsxFontSmoothing: 'grayscale',
                                zIndex: 10000,
                            }}
                        >
                            {/* Popup Header with Info, Progress, and Close */}
                            <div className="relative mb-4">
                                {/* Info Button (Left) */}
                                <button
                                    className="absolute top-[-18px] left-[-12px] w-8 h-8 flex items-center bg-transparent text-[#9ca3af] hover:text-white transition-colors text-2xl"
                                    type="button"
                                    aria-label="Info"
                                >
                                    <svg width="17" height="17" viewBox="0 0 17 17" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M8.5 11.7V8.5M8.5 5.3H8.508M16.5 8.5C16.5 12.9183 12.9183 16.5 8.5 16.5C4.08172 16.5 0.5 12.9183 0.5 8.5C0.5 4.08172 4.08172 0.5 8.5 0.5C12.9183 0.5 16.5 4.08172 16.5 8.5Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                </button>

                                {/* Progress Indicators (Center) */}
                                <div className="flex justify-center items-center gap-2">
                                    <div className="w-10 h-1 bg-white rounded-sm" />
                                    <div className="w-10 h-1 bg-white rounded-sm" />
                                    <div className="w-10 h-1 bg-[#5a6270] rounded-sm" />
                                    <div className="w-10 h-1 bg-[#5a6270] rounded-sm" />
                                </div>

                                {/* Close Button (Right) */}
                                <button
                                    className="absolute top-[-18px] right-[-18px] w-2 h-8 flex items-center bg-transparent text-[#9ca3af] hover:text-white transition-colors text-2xl"
                                    type="button"
                                    aria-label="Close"
                                >
                                    ×
                                </button>
                            </div>

                            {/* Question Title */}
                            <h2
                                className="preference-question-preview font-semibold mb-5 leading-tight cursor-pointer select-none"
                                style={{
                                    fontSize: faqFontSize,
                                    color: defaultTextColor,
                                    lineHeight: 1.4,
                                    marginTop: '0',
                                    marginBottom: '20px',
                                }}
                            >
                                Which camera options do you prefer?
                            </h2>

                            {/* Options Container */}
                            <div className="preference-options-preview flex gap-3 flex-wrap mb-6">
                                {['Option 1', 'Option 2', 'Option 3'].map((optionLabel, index) => {
                                    const isSelected = index === 0;
                                    return (
                                        <button
                                            key={index}
                                            className="preference-btn-preview flex-1 min-w-[calc(33.333%-8px)] border-[1.5px] font-semibold py-3 px-4 min-h-[48px] rounded-lg cursor-pointer transition-all duration-200 whitespace-normal break-words text-center flex items-center justify-center leading-tight"
                                            style={{
                                                fontSize: optionButtonFontSize,
                                                lineHeight: 1.4,
                                                backgroundColor: isSelected ? selectedOptionButtonColor : 'transparent',
                                                color: isSelected ? selectedOptionButtonFontColor : defaultTextColor,
                                                borderColor: '#6b7280',
                                            }}
                                        >
                                            {optionLabel}
                                        </button>
                                    );
                                })}
                            </div>

                            {/* Opt-out Section */}
                            <div className="flex items-center justify-between pt-4 border-t border-[#4a5361]">
                                <div className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        className="opt-out-checkbox-preview w-4 h-4 cursor-pointer border rounded-sm"
                                        style={{ borderColor: defaultTextColor }}
                                        aria-label="Opt-out"
                                    />
                                    <label className="text-sm cursor-pointer select-none" style={{ fontSize: '13px', color: defaultTextColor }}>
                                        Opt-out
                                    </label>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Inline styles matching nudge-script.js */}
                <style>{`
                .preference-question-preview {
                    cursor: pointer;
                    transition: color 0.2s ease;
                    user-select: none;
                }
                
                .preference-options-preview {
                    display: flex;
                    gap: 12px;
                    transition: opacity 0.4s ease, max-height 0.4s ease, margin 0.4s ease;
                }
                
                .preference-btn-preview {
                    word-wrap: break-word;
                    overflow-wrap: break-word;
                    hyphens: auto;
                }
                
                .preference-btn-preview:hover {
                    background: #EEEEEE !important;
                    color: #1F2937 !important;
                    border-color: #6b7280 !important;
                }
                
                .preference-btn-preview:active {
                    background: #EEEEEE !important;
                    color: #1F2937 !important;
                    border-color: #6b7280 !important;
                    transform: scale(0.98);
                }
                
                .opt-out-checkbox-preview {
                    appearance: none;
                    -webkit-appearance: none;
                    -moz-appearance: none;
                    background-color: transparent !important;
                    border: 1px solid;
                    border-radius: 2px;
                    position: relative;
                }
                
                .opt-out-checkbox-preview:checked {
                    background-color: #6b7280 !important;
                }
                
                .opt-out-checkbox-preview:checked::after {
                    content: '✓';
                    position: absolute;
                    top: 50%;
                    left: 50%;
                    transform: translate(-50%, -50%);
                    color: #fff;
                    font-size: 10px;
                    font-weight: bold;
                }
            `}</style>
            </div>
        </div>
    );
}
