import { useState, useEffect, useMemo } from "react";
import { IoIosArrowBack } from "react-icons/io";

export default function Factsheet({ productData, onClose, onSubmit }) {
  const [comment, setComment] = useState("");
  const [enabledFeatures, setEnabledFeatures] = useState({});

  // Extract product information
  const { category, productName, productLink, attributes } = useMemo(() => {
    if (!productData) {
      return {
        category: "",
        productName: "",
        productLink: "",
        attributes: {},
      };
    }

    // Get category
    const cat = productData.category || "";

    // Get product name - try title, name, or id
    const name =
      productData.title ||
      productData.name ||
      productData.product_name ||
      productData.id ||
      "";

    // Get product URL/link
    const url = productData.url || productData.product_url || "";

    // Get attributes
    const attrs = productData.attributes || {};

    return {
      category: cat,
      productName: name,
      productLink: url,
      attributes: attrs,
    };
  }, [productData]);

  // Initialize enabled features - all enabled by default
  useEffect(() => {
    if (attributes && Object.keys(attributes).length > 0) {
      const initialEnabled = {};
      Object.keys(attributes).forEach((key) => {
        initialEnabled[key] = true;
      });
      setEnabledFeatures(initialEnabled);
    }
  }, [attributes]);

  // Format attribute value for display
  const formatAttributeValue = (value) => {
    if (value === null || value === undefined) return "";
    if (Array.isArray(value)) {
      return value.join(" , ");
    }
    return String(value);
  };

  // Format attribute key to Title Case
  const formatAttributeKey = (key) => {
    return key
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  const handleToggleFeature = (key) => {
    setEnabledFeatures((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleSubmit = () => {
    if (onSubmit) {
      onSubmit({
        comment,
        enabledFeatures,
        productData,
      });
    }
    if (onClose) {
      onClose();
    }
  };

  const handleCancel = () => {
    if (onClose) {
      onClose();
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button
          onClick={handleCancel}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
        >
          <IoIosArrowBack className="w-4 h-4" />
          Back
        </button>
        <h1 className="text-xl font-semibold text-[#3D4344]">Fact Sheet</h1>
      </div>

      {/* Main Card */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
        {/* Heading with Category, Product Name, and Link */}
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-[#3D4344]">
            {category && `${category} : `}
            Product - {productName}
            {productLink && (
              <>
                {" "}
                <a
                  href={productLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#188FB7] underline hover:text-[#147a9d]"
                >
                  {productName}
                </a>
              </>
            )}
          </h2>
        </div>

        {/* Features with Toggle Switches */}
        <div className="space-y-4 mb-6 max-h-[400px] overflow-y-auto">
          {attributes && Object.keys(attributes).length > 0 ? (
            Object.entries(attributes).map(([key, value]) => {
              const formattedKey = formatAttributeKey(key);
              const formattedValue = formatAttributeValue(value);
              const isEnabled = enabledFeatures[key] !== false;

              return (
                <div key={key} className="flex items-center gap-4">
                  {/* Toggle Switch */}
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isEnabled}
                      onChange={() => handleToggleFeature(key)}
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

                  {/* Feature Label and Value */}
                  <div className="flex-1">
                    <span className="text-[#3D4344] font-semibold">
                      {formattedKey} :
                    </span>{" "}
                    <span className="text-[#3D4344]">{formattedValue}</span>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="text-gray-400 text-sm">No attributes available</div>
          )}
        </div>

        {/* Comment Section */}
        <div>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Add a Comment..."
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#188FB7] focus:border-[#188FB7] resize-none"
            rows={4}
          />
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-center gap-4 pb-6">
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
    </div>
  );
}
