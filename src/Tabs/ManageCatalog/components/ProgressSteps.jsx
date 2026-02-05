import { FaCheck as CheckIcon2 } from "react-icons/fa";
import { MdKeyboardDoubleArrowRight as ArrowIcon } from "react-icons/md";

export default function ProgressSteps({ steps, activeStep }) {
  return (
    <div className="flex items-center justify-between mb-8">
      {steps.map((step, index) => (
        <div key={step.id} className="flex items-center flex-1">
          <div
            className={`flex items-center w-full p-4 rounded-[16px] border-2 ${
              step.active
                ? "bg-[#188FB7] text-white border-[#188FB7]"
                : "bg-gray-100 text-gray-500 border-gray-200"
            }`}
          >
            <div className="flex items-center">
              <div className="flex flex-col gap-1">
                <div className="flex items-center font-medium">
                  <div
                    className={`w-6 h-6 rounded-full bg-[#188FB7] border border-white flex items-center justify-center mr-3 ${
                      step.active || step.id < activeStep
                        ? "bg-[#188FB7] border-[#188FB7]"
                        : "bg-gray-300 border-gray-300"
                    }`}
                  >
                    {step.id < activeStep ? (
                      <CheckIcon2 className="w-3 h-3 text-white" />
                    ) : (
                      <div className="w-2 h-2 rounded-full bg-white"></div>
                    )}
                  </div>
                  {step.title}
                </div>
                <div className="text-xs opacity-75">{step.subtitle}</div>
              </div>
            </div>
          </div>
          {index < steps.length - 1 && (
            <div className="flex items-center px-4">
              <ArrowIcon
                className={`w-8 h-8 ${
                  step.id < activeStep ? "text-[#188FB7]" : "text-gray-300"
                }`}
              />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

