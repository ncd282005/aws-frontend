import React from "react";
import PropTypes from "prop-types";
import Select from "react-select";

/**
 * Common Select Component using react-select
 * 
 * @param {string|object} value - Selected value (string) or option object
 * @param {function} onChange - Callback when selection changes: (value) => void
 * @param {array} options - Array of option objects: [{ value, label }, ...]
 * @param {boolean} isMulti - Whether multiple selection is allowed
 * @param {boolean} isSearchable - Whether the select is searchable
 * @param {string} placeholder - Placeholder text
 * @param {boolean} isDisabled - Whether the select is disabled
 * @param {string} className - Additional CSS classes
 * @param {object} styles - Custom styles object to override default styles
 * @param {object} props - Other react-select props
 */
export default function CustomSelect({
  value,
  onChange,
  options = [],
  isMulti = false,
  isSearchable = true,
  placeholder = "Select...",
  isDisabled = false,
  className = "",
  styles = {},
  ...props
}) {
  // Default custom styles matching the design system
  const defaultStyles = {
    control: (provided, state) => ({
      ...provided,
      height: "38px",
      minHeight: "38px",
      fontSize: "12px",
      border: "1px solid #1994BE",
      borderRadius: "6px",
      paddingLeft: "8px",
      boxShadow: state.isFocused
        ? "0 0 0 2px rgba(24, 143, 183, 0.2), 0px 0px 20px 0px rgba(0, 0, 0, 0.05)"
        : "0px 0px 20px 0px rgba(0, 0, 0, 0.05)",
      "&:hover": {
        border: "1px solid #1994BE",
      },
      backgroundColor: isDisabled ? "#f3f4f6" : "white",
      cursor: isDisabled ? "not-allowed" : "pointer",
    }),
    valueContainer: (provided) => ({
      ...provided,
      padding: "0 8px",
      height: "100%",
    }),
    input: (provided) => ({
      ...provided,
      margin: "0",
      padding: "0",
      fontSize: "12px",
    }),
    indicatorSeparator: () => ({
      display: "none",
    }),
    dropdownIndicator: (provided) => ({
      ...provided,
      padding: "0 8px",
      color: "#1994BE",
      "&:hover": {
        color: "#1994BE",
      },
    }),
    clearIndicator: (provided) => ({
      ...provided,
      padding: "0 8px",
      color: "#6b7280",
      "&:hover": {
        color: "#374151",
      },
    }),
    menu: (provided) => ({
      ...provided,
      zIndex: 50,
      boxShadow:
        "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
      borderRadius: "6px",
    }),
    menuPortal: (provided) => ({
      ...provided,
      zIndex: 9999,
    }),
    option: (provided, state) => ({
      ...provided,
      fontSize: "12px",
      padding: "8px 12px",
      backgroundColor: state.isSelected
        ? "#188FB7"
        : state.isFocused
        ? "#EFF6FF"
        : "white",
      color: state.isSelected ? "white" : "#374151",
      cursor: "pointer",
      "&:hover": {
        backgroundColor: state.isSelected ? "#188FB7" : "#EFF6FF",
      },
    }),
    multiValue: (provided) => ({
      ...provided,
      backgroundColor: "#EFF6FF",
    }),
    multiValueLabel: (provided) => ({
      ...provided,
      color: "#188FB7",
      fontSize: "12px",
    }),
    multiValueRemove: (provided) => ({
      ...provided,
      color: "#188FB7",
      "&:hover": {
        backgroundColor: "#188FB7",
        color: "white",
      },
    }),
    singleValue: (provided) => ({
      ...provided,
      color: "#374151",
      fontSize: "12px",
    }),
    placeholder: (provided) => ({
      ...provided,
      color: "#9ca3af",
      fontSize: "12px",
    }),
  };

  // Merge custom styles with defaults
  const mergedStyles = Object.keys(defaultStyles).reduce((acc, key) => {
    acc[key] = styles[key] || defaultStyles[key];
    return acc;
  }, {});

  // Handle value conversion
  // If value is a string, find the matching option
  // If value is already an option object, use it directly
  // If isMulti and value is an array of strings, convert to option objects
  const getSelectedOption = () => {
    if (!value) return null;
    
    if (isMulti) {
      if (Array.isArray(value)) {
        // If array of strings, convert to option objects
        if (value.length > 0 && typeof value[0] === "string") {
          return options.filter(opt => value.includes(opt.value));
        }
        // If array of option objects, return as is
        return value;
      }
      return [];
    } else {
      // Single select
      if (typeof value === "string") {
        return options.find((option) => option.value === value) || null;
      }
      // If already an option object
      return value || null;
    }
  };

  const handleChange = (selectedOption) => {
    if (!onChange) return;
    
    if (isMulti) {
      // Return array of values
      const values = selectedOption ? selectedOption.map(opt => opt.value) : [];
      onChange(values);
    } else {
      // Return single value string
      onChange(selectedOption?.value || "");
    }
  };

  return (
    <div className={className}>
      <Select
        value={getSelectedOption()}
        onChange={handleChange}
        options={options}
        isMulti={isMulti}
        isSearchable={isSearchable}
        isDisabled={isDisabled}
        placeholder={placeholder}
        styles={mergedStyles}
        menuPortalTarget={document.body}
        menuPosition="fixed"
        {...props}
      />
    </div>
  );
}

CustomSelect.propTypes = {
  value: PropTypes.oneOfType([
    PropTypes.string,
    PropTypes.arrayOf(PropTypes.string),
    PropTypes.object,
    PropTypes.arrayOf(PropTypes.object),
  ]),
  onChange: PropTypes.func.isRequired,
  options: PropTypes.arrayOf(
    PropTypes.shape({
      value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
      label: PropTypes.string.isRequired,
    })
  ).isRequired,
  isMulti: PropTypes.bool,
  isSearchable: PropTypes.bool,
  placeholder: PropTypes.string,
  isDisabled: PropTypes.bool,
  className: PropTypes.string,
  styles: PropTypes.object,
};
