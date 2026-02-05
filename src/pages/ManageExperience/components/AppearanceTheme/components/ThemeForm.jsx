import React from 'react'
import Select from '../../../../../components/ui/Select'

const ThemeForm = ({ nudgeTheme, setNudgeTheme, cardTopLeftRadius, setCardTopLeftRadius, cardTopRightRadius, setCardTopRightRadius, fontFamily, setFontFamily, faqFontSize, setFaqFontSize, optionButtonFontSize, setOptionButtonFontSize, selectOptions }) => {
    return (
        <div className="flex-1 flex flex-col min-h-0">
            {/* Theme Configuration Section */}
            <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200 space-y-6 flex-1 overflow-y-auto">
                {/* Border Radius Configuration */}
                <div className="space-y-4">
                    <div className="space-y-4">
                        <div>
                            <label className="block text-[16px] font-semibold text-[#3D4344] mb-2">
                                Nudge background color
                            </label>
                            <Select
                                value={nudgeTheme}
                                onChange={(val) => {
                                    setNudgeTheme(val);
                                }}
                                options={selectOptions.nudgeTheme}
                                className="w-full"
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-[16px] font-semibold text-[#3D4344] mb-2">
                                    Card top left border
                                </label>
                                <Select
                                    value={cardTopLeftRadius}
                                    onChange={(val) => {
                                        setCardTopLeftRadius(val);
                                    }}
                                    options={selectOptions.cardTopLeftRadius}
                                    className="w-full"
                                />
                            </div>
                            <div>
                                <label className="block text-[16px] font-semibold text-[#3D4344] mb-2">
                                    Card top right border
                                </label>
                                <Select
                                    value={cardTopRightRadius}
                                    onChange={(val) => {
                                        setCardTopRightRadius(val);
                                    }}
                                    options={selectOptions.cardTopRightRadius}
                                    className="w-full"
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-[16px] font-semibold text-[#3D4344] mb-2">
                                Font Family (Recommended Default Font)
                            </label>
                            <Select
                                value={fontFamily}
                                onChange={(val) => {
                                    setFontFamily(val);
                                }}
                                options={selectOptions.fontFamily}
                                className="w-full"
                            />
                        </div>
                    </div>
                </div>

                {/* Typography Configuration */}
                <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-[16px] font-semibold text-[#3D4344] mb-2">
                                Heading Font Size
                            </label>
                            <Select
                                value={faqFontSize}
                                onChange={(val) => {
                                    setFaqFontSize(val);
                                }}
                                options={selectOptions.faqFontSize}
                                className="w-full"
                            />
                        </div>
                        <div>
                            <label className="block text-[16px] font-semibold text-[#3D4344] mb-2">
                                Button Font Size
                            </label>
                            <Select
                                value={optionButtonFontSize}
                                onChange={(val) => {
                                    setOptionButtonFontSize(val);
                                }}
                                options={selectOptions.optionButtonFontSize}
                                className="w-full"
                            />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default ThemeForm