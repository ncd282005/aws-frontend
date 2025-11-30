import Button from "../../../components/ui/Button";

export default function ActionButtons({
  showCancelButton,
  activeStep,
  isPrimaryActionDisabled,
  primaryActionLabel,
  onCancel,
  onNext,
}) {
  return (
    <div className="fixed bottom-0 left-[260px] right-0 bg-white border-t border-gray-200 px-6 py-4 shadow-lg">
      <div className="max-w-7xl mx-auto flex justify-center space-x-4">
        {showCancelButton && (
          <Button
            onClick={onCancel}
            className="px-8 py-2 border border-gray-300 text-gray-700 bg-white hover:bg-gray-50 rounded-lg"
          >
            {activeStep === 1 ? "Cancel" : "Previous"}
          </Button>
        )}
        <Button
          disabled={isPrimaryActionDisabled}
          onClick={onNext}
          className={`px-8 py-2 bg-[#188FB7] hover:bg-[#188FB7] text-white rounded-lg ${
            isPrimaryActionDisabled ? "opacity-50 cursor-not-allowed" : ""
          }`}
        >
          {primaryActionLabel}
        </Button>
      </div>
    </div>
  );
}

