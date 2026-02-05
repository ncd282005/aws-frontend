import React, { useState } from "react";
import { useClient } from "../../contexts/ClientContext";
import CreatableSelect from "react-select/creatable";

export default function ClientSelector() {
  const { clients, selectedClient, loading, createClient, selectClient } = useClient();
  const [isCreating, setIsCreating] = useState(false);

  // Transform clients to react-select format
  const options = clients.map((client) => ({
    value: client.name,
    label: client.displayName,
    client: client, // Store full client object
  }));

  // Transform selected client to react-select format
  const selectedOption = selectedClient
    ? {
        value: selectedClient.name,
        label: selectedClient.displayName,
        client: selectedClient,
      }
    : null;

  const handleChange = async (newValue, actionMeta) => {
    if (actionMeta.action === "create-option") {
      // Handle creating a new client
      const inputValue = actionMeta.inputValue || newValue?.value || "";
      if (!inputValue.trim()) {
        return;
      }

      setIsCreating(true);
      try {
        const result = await createClient(inputValue.trim());
        if (result.success) {
          // The client will be selected automatically by the context
        } else {
          alert(result.error || "Failed to create client");
        }
      } catch (error) {
        alert(error.message || "Failed to create client");
      } finally {
        setIsCreating(false);
      }
    } else if (newValue) {
      // Handle selecting an existing client
      selectClient(newValue.client);
    } else {
      // Handle clearing selection (though isClearable is false, this is a safety check)
      selectClient(null);
    }
  };

  // Custom styles to match the current dropdown
  const customStyles = {
    control: (base, state) => ({
      ...base,
      backgroundColor: "white",
      borderColor: "#1994BE",
      borderRadius: "10px",
      minHeight: "auto",
      minWidth: "200px",
      boxShadow: state.isFocused ? "0 0 0 2px rgba(24, 143, 183, 0.2), 0px 0px 20px 0px rgba(0, 0, 0, 0.05)" : "none", // focus:ring-2 ring-blue-500
      "&:hover": {
        borderColor: "#1994BE",
        backgroundColor: "#f9fafb",
      },
    }),
    valueContainer: (base) => ({
      ...base,
      padding: "0.4rem 1rem",
      color: "#3D4344",
    }),
    singleValue: (base) => ({
      ...base,
      fontSize: "0.875rem", // text-sm
      fontWeight: "500", // font-medium
      color: "#3D4344",
    }),
    placeholder: (base) => ({
      ...base,
      color: "#374151", // text-gray-700
      fontSize: "0.875rem", // text-sm
      fontWeight: "500", // font-medium
    }),
    menu: (base) => ({
      ...base,
      backgroundColor: "white",
      border: "1px solid #e5e7eb", // border-gray-200
      borderRadius: "0.5rem", // rounded-lg
      boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)", // shadow-lg
      marginTop: "0.25rem", // mt-1
      zIndex: 50,
      maxHeight: "20rem", // max-h-80
    }),
    menuList: (base) => ({
      ...base,
      padding: "0.25rem 0", // py-1
      maxHeight: "20rem", // max-h-80
    }),
    option: (base, state) => ({
      ...base,
      backgroundColor: state.isSelected
        ? "#dbeafe" // bg-blue-50
        : state.isFocused
        ? "#f3f4f6" // hover:bg-gray-100
        : "white",
      color: state.isSelected
        ? "#1d4ed8" // text-blue-700
        : "#374151", // text-gray-700
      fontWeight: state.isSelected ? "500" : "400", // font-medium when selected
      fontSize: "0.875rem", // text-sm
      padding: "0.5rem 1rem", // px-4 py-2
      cursor: "pointer",
      "&:active": {
        backgroundColor: state.isSelected ? "#dbeafe" : "#f3f4f6",
      },
    }),
    indicatorSeparator: () => ({
      display: "none", // Hide the separator
    }),
    dropdownIndicator: (base) => ({
      ...base,
      color: "#1994BE",
      padding: "0 0.5rem",
    }),
    clearIndicator: (base) => ({
      ...base,
      color: "#6b7280",
      "&:hover": {
        color: "#6b7280",
      },
    }),
  };

  if (loading) {
    return (
      <div className="px-4 py-2 text-sm text-gray-500">Loading clients...</div>
    );
  }

  return (
    <CreatableSelect
      value={selectedOption}
      onChange={handleChange}
      options={options}
      placeholder="Select Client"
      isSearchable
      isClearable={false}
      isDisabled={isCreating || loading}
      isLoading={isCreating}
      styles={customStyles}
      formatCreateLabel={(inputValue) => `Create "${inputValue}"`}
      noOptionsMessage={() => "No clients available"}
      createOptionPosition="first"
    />
  );
}

