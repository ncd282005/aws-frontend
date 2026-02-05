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
            variant="outline"
            size="lg"
            onClick={onCancel}
            className="px-8"
          >
            {activeStep === 1 ? "Cancel" : "Previous"}
          </Button>
        )}
        <Button
          variant="primary"
          size="lg"
          // disabled={isPrimaryActionDisabled}
          onClick={onNext}
          className="px-8"
        >
          {primaryActionLabel}
        </Button>
      </div>
    </div>
  );
}

