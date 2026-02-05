import React, { useState, useMemo, useEffect } from "react";
import { createPortal } from "react-dom";
import { IoMdMore as MoreVertical } from "react-icons/io";
import DataGrid from "../../../components/ui/DataGrid";
import { getAllClients, createClient } from "../../../services/api/clientService";
import { useSnackbar } from "../../../contexts/SnackbarContext";
import { useClient } from "../../../contexts/ClientContext";

const ManageClients = () => {
  const { showSuccess, showError } = useSnackbar();
  const { loadClients: loadClientsFromContext, selectClient } = useClient();
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [query, setQuery] = useState("");
  const [selectedRows, setSelectedRows] = useState([]);
  const [openMenuId, setOpenMenuId] = useState(null);
  const [menuAnchor, setMenuAnchor] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newClientData, setNewClientData] = useState({
    domain: "",
    companyName: "",
    name: "",
    email: "",
    mobile: "",
  });
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});
  const [touchedFields, setTouchedFields] = useState({});

  // Load clients on mount
  useEffect(() => {
    loadClients();
  }, []);

  const loadClients = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getAllClients();
      if (response.status && response.data) {
        // Transform the data to match the UI structure
        const transformedClients = response.data.map((client, index) => ({
          id: client._id || `client-${index}`,
          domain: client.domain || "",
          companyName: client.companyName || client.displayName || "",
          name: client.contactName || "",
          email: client.email || "",
          mobile: client.mobile || "",
          logoUrl: client.logoUrl || null,
          s3BucketName: client.s3BucketName || null,
          ...client, // Keep original data
        }));
        setClients(transformedClients);
      } else {
        setError(response.message || "Failed to load clients");
      }
    } catch (err) {
      console.error("Error loading clients:", err);
      setError(err.message || "Failed to load clients");
    } finally {
      setLoading(false);
    }
  };

  // Filter clients based on search query
  const filteredClients = useMemo(() => {
    if (!query.trim()) return clients;

    const lowerQuery = query.toLowerCase();
    return clients.filter(
      (client) =>
        client.domain?.toLowerCase().includes(lowerQuery) ||
        client.companyName?.toLowerCase().includes(lowerQuery) ||
        client.name?.toLowerCase().includes(lowerQuery) ||
        client.email?.toLowerCase().includes(lowerQuery) ||
        client.mobile?.toLowerCase().includes(lowerQuery)
    );
  }, [clients, query]);

  // Handle action menu click
  const handleMenuClick = (e, clientId) => {
    e.stopPropagation();
    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();
    setMenuAnchor({
      top: rect.bottom + 4,
      left: rect.right - 192, // menu width is 192px (w-48)
      clientId: clientId,
    });
    setOpenMenuId(openMenuId === clientId ? null : clientId);
  };

  // Validation functions
  const validateDomain = (domain) => {
    if (!domain || !domain.trim()) {
      return "Domain is required";
    }
    // Basic domain validation: should contain at least one dot and valid characters
    const domainRegex =
      /^([a-zA-Z0-9]([a-zA-Z0-9\-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}$/;
    if (!domainRegex.test(domain.trim())) {
      return "Please enter a valid domain (e.g., example.com)";
    }
    return "";
  };

  const validateCompanyName = (companyName) => {
    if (!companyName || !companyName.trim()) {
      return "Company name is required";
    }
    if (companyName.trim().length < 2) {
      return "Company name must be at least 2 characters";
    }
    if (companyName.trim().length > 100) {
      return "Company name must be less than 100 characters";
    }
    return "";
  };

  const validateName = (name) => {
    if (!name || !name.trim()) {
      return "Name is required";
    }
    if (name.trim().length < 2) {
      return "Name must be at least 2 characters";
    }
    if (name.trim().length > 50) {
      return "Name must be less than 50 characters";
    }
    // Check if name contains only letters, spaces, and common name characters
    const nameRegex = /^[a-zA-Z\s.'-]+$/;
    if (!nameRegex.test(name.trim())) {
      return "Name can only contain letters, spaces, and special characters (., ', -)";
    }
    return "";
  };

  const validateEmail = (email) => {
    if (!email || !email.trim()) {
      return "Email is required";
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      return "Please enter a valid email address";
    }
    return "";
  };

  const validateMobile = (mobile) => {
    if (!mobile || !mobile.trim()) {
      return "Mobile number is required";
    }
    // Remove spaces, dashes, and parentheses for validation
    const cleanedMobile = mobile.replace(/[\s\-()]/g, "");
    // Check if it contains only digits
    if (!/^\d+$/.test(cleanedMobile)) {
      return "Mobile number can only contain digits";
    }
    // Check length (typically 10-15 digits)
    if (cleanedMobile.length < 10 || cleanedMobile.length > 15) {
      return "Mobile number must be between 10 and 15 digits";
    }
    return "";
  };

  const validateLogo = (file) => {
    if (!file) {
      return ""; // Logo is optional
    }
    // Check file type
    if (!file.type.startsWith("image/")) {
      return "Please upload a valid image file";
    }
    // Check file size (max 5MB)
    const maxSize = 5 * 1024 * 1024; // 5MB in bytes
    if (file.size > maxSize) {
      return "Image size must be less than 5MB";
    }
    return "";
  };

  // Validate all fields
  const validateAllFields = () => {
    const errors = {
      domain: validateDomain(newClientData.domain),
      companyName: validateCompanyName(newClientData.companyName),
      name: validateName(newClientData.name),
      email: validateEmail(newClientData.email),
      mobile: validateMobile(newClientData.mobile),
      logo: validateLogo(logoFile),
    };
    setValidationErrors(errors);
    return !Object.values(errors).some((error) => error !== "");
  };

  // Check if form is valid
  const isFormValid = () => {
    return (
      !validateDomain(newClientData.domain) &&
      !validateCompanyName(newClientData.companyName) &&
      !validateName(newClientData.name) &&
      !validateEmail(newClientData.email) &&
      !validateMobile(newClientData.mobile) &&
      !validateLogo(logoFile)
    );
  };

  // Handle field change with validation
  const handleFieldChange = (field, value) => {
    setNewClientData({ ...newClientData, [field]: value });

    // Validate field on change if it has been touched
    if (touchedFields[field]) {
      let error = "";
      switch (field) {
        case "domain":
          error = validateDomain(value);
          break;
        case "companyName":
          error = validateCompanyName(value);
          break;
        case "name":
          error = validateName(value);
          break;
        case "email":
          error = validateEmail(value);
          break;
        case "mobile":
          error = validateMobile(value);
          break;
        default:
          break;
      }
      setValidationErrors({ ...validationErrors, [field]: error });
    }
  };

  // Handle field blur (mark as touched)
  const handleFieldBlur = (field) => {
    setTouchedFields({ ...touchedFields, [field]: true });

    // Validate field on blur
    let error = "";
    switch (field) {
      case "domain":
        error = validateDomain(newClientData.domain);
        break;
      case "companyName":
        error = validateCompanyName(newClientData.companyName);
        break;
      case "name":
        error = validateName(newClientData.name);
        break;
      case "email":
        error = validateEmail(newClientData.email);
        break;
      case "mobile":
        error = validateMobile(newClientData.mobile);
        break;
      default:
        break;
    }
    setValidationErrors({ ...validationErrors, [field]: error });
  };

  // Handle add new client
  const handleAddClient = async () => {
    // Mark all fields as touched
    setTouchedFields({
      domain: true,
      companyName: true,
      name: true,
      email: true,
      mobile: true,
    });

    // Validate all fields
    if (!validateAllFields()) {
      showError("Please fix the validation errors before submitting");
      return;
    }

    try {
      // Prepare client data with logo file
      const clientData = {
        domain: newClientData.domain,
        companyName: newClientData.companyName,
        name: newClientData.name,
        email: newClientData.email,
        mobile: newClientData.mobile,
        logo: logoFile, // Include logo file if present
      };

      const response = await createClient(clientData);

      if (response.status) {
        showSuccess("Client created successfully");
        setShowAddModal(false);
        setNewClientData({
          domain: "",
          companyName: "",
          name: "",
          email: "",
          mobile: "",
        });
        setLogoFile(null);
        setLogoPreview(null);
        setValidationErrors({});
        setTouchedFields({});
        loadClients(); // Reload clients in ManageClients component
        loadClientsFromContext(); // Reload clients in ClientContext so ClientSelector updates
        // Auto-select the newly created client
        if (response.data) {
          selectClient(response.data);
        }
      } else {
        throw new Error(response.message || "Failed to create client");
      }
    } catch (err) {
      console.error("Error creating client:", err);
      const errorMessage =
        err.response?.data?.message || err.message || "Failed to create client";
      showError(errorMessage);
    }
  };

  // Define columns
  const columns = useMemo(
    () => [
      {
        field: "domain",
        headerName: "Domain",
        width: 200,
        flex: 1,
      },
      {
        field: "companyName",
        headerName: "Company Name",
        width: 200,
        flex: 1,
      },
      {
        field: "name",
        headerName: "Client Name",
        width: 150,
        flex: 1,
      },
      {
        field: "email",
        headerName: "Email",
        width: 200,
        flex: 1,
      },
      {
        field: "mobile",
        headerName: "Mobile",
        width: 120,
        flex: 0.8,
      },
      {
        field: "actions",
        headerName: "Action",
        width: 100,
        flex: 0.5,
        sortable: false,
        filterable: false,
        renderCell: (params) => {
          const clientId = params.row.id;
          const isOpen = openMenuId === clientId;

          return (
            <div
              className="relative h-full flex items-center"
              onClick={(e) => {
                e.stopPropagation();
              }}
            >
              <button
                onClick={(e) => handleMenuClick(e, clientId)}
                onMouseDown={(e) => {
                  e.stopPropagation();
                  e.preventDefault();
                }}
                className="relative h-9 w-9 rounded-lg border border-gray-200 text-gray-500 hover:!bg-gray-50 flex items-center justify-center"
                style={{
                  backgroundColor: "white",
                  color: "#6b7280",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <MoreVertical
                  className="h-4 w-4"
                  style={{
                    color: "#6b7280",
                    display: "block",
                    flexShrink: 0,
                  }}
                />
              </button>
            </div>
          );
        },
      },
    ],
    [openMenuId]
  );

  // Handle logo file selection
  const handleLogoFile = (file) => {
    if (file && file.type.startsWith("image/")) {
      // Validate file size
      const maxSize = 5 * 1024 * 1024; // 5MB
      if (file.size > maxSize) {
        setValidationErrors({
          ...validationErrors,
          logo: "Image size must be less than 5MB",
        });
        showError("Image size must be less than 5MB");
        return;
      }

      setLogoFile(file);
      setValidationErrors({ ...validationErrors, logo: "" });
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result);
      };
      reader.readAsDataURL(file);
    } else {
      setValidationErrors({
        ...validationErrors,
        logo: "Please select a valid image file",
      });
      showError("Please select a valid image file");
    }
  };

  // Handle drag and drop
  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      handleLogoFile(files[0]);
    }
  };

  // Handle file input change
  const handleFileInputChange = (e) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleLogoFile(files[0]);
    }
  };

  // Remove logo
  const handleRemoveLogo = () => {
    setLogoFile(null);
    setLogoPreview(null);
    setValidationErrors({ ...validationErrors, logo: "" });
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex-shrink-0 mb-4">
        <h1 className="text-[20px] font-semibold text-gray-800">Client List</h1>
      </div>

      {/* Search and Add Client Bar */}
      <div className="flex items-center gap-4 flex-shrink-0 mb-4">
        <div className="flex-1">
          <input
            type="text"
            placeholder="Search"
            className="w-[345px] h-11 rounded-lg border border-[#1994BE] px-4 outline-none focus:ring-1 focus:ring-[#1994BE]"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="px-[20px] py-[6px] rounded-[14px] bg-[#188FB7] text-white font-medium text-md hover:bg-[#147a9d] transition-colors whitespace-nowrap"
        >
          + Add New Client
        </button>
      </div>

      {/* Data Grid */}
      <div className="relative rounded-2xl bg-white shadow-sm border border-gray-200 flex-1 min-h-0 flex flex-col overflow-hidden">
        <div
          className="flex-1 min-h-0"
          style={{
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
          }}
        >
          <DataGrid
            rows={filteredClients}
            columns={columns}
            loading={loading}
            pageSize={10}
            pageSizeOptions={[10, 25, 50, 100]}
            pagination={true}
            disableColumnFilter
            disableColumnMenu={false}
            checkboxSelection={false}
            rowSelectionModel={selectedRows}
            onRowSelectionModelChange={(newSelection) => {
              setSelectedRows(newSelection);
            }}
            onRowClick={(params, event) => {
              // Prevent row click when clicking on action menu
              if (
                event.target.closest('.MuiDataGrid-cell[data-field="actions"]')
              ) {
                return;
              }
            }}
            emptyStateMessage={
              query
                ? "No clients found matching your search."
                : "No clients available."
            }
            sx={{
              "& .MuiDataGrid-root": {
                border: "none",
                height: "100%",
                display: "flex",
                flexDirection: "column",
              },
              "& .MuiDataGrid-main": {
                flex: "1 1 auto",
                display: "flex",
                flexDirection: "column",
                minHeight: 0,
              },
              "& .MuiDataGrid-virtualScroller": {
                flex: "1 1 auto",
                overflowY: "auto !important",
                overflowX: "auto !important",
              },
              "& .MuiDataGrid-footerContainer": {
                flexShrink: 0,
                display: "flex",
                visibility: "visible !important",
              },
              "& .MuiDataGrid-cell:focus": {
                outline: "none",
              },
              "& .MuiDataGrid-row:hover": {
                cursor: "default",
              },
              "& .MuiDataGrid-cell[data-field='actions']": {
                display: "flex",
                alignItems: "center",
                justifyContent: "flex-start",
                "& > div": {
                  width: "100%",
                },
              },
            }}
          />
        </div>
      </div>

      {/* Action Menu Portal */}
      {openMenuId &&
        menuAnchor &&
        menuAnchor.clientId === openMenuId &&
        createPortal(
          <>
            <div
              className="fixed inset-0 z-[1000]"
              onClick={() => {
                setOpenMenuId(null);
                setMenuAnchor(null);
              }}
              style={{ cursor: "default" }}
            />
            <div
              className="fixed w-48 rounded-lg bg-white border border-gray-200 shadow-lg z-[1001]"
              style={{
                top: `${menuAnchor.top}px`,
                left: `${menuAnchor.left}px`,
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="py-1">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    console.log("Edit client:", openMenuId);
                    setOpenMenuId(null);
                    setMenuAnchor(null);
                  }}
                  className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                >
                  Edit
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    console.log("Delete client:", openMenuId);
                    setOpenMenuId(null);
                    setMenuAnchor(null);
                  }}
                  className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100"
                >
                  Delete
                </button>
              </div>
            </div>
          </>,
          document.body
        )}

      {/* Add Client Modal */}
      {showAddModal &&
        createPortal(
          <>
            <div
              className="fixed inset-0 bg-black bg-opacity-50 z-[9998]"
              onClick={() => setShowAddModal(false)}
            />
            <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
              <div
                className="bg-white rounded-lg shadow-xl max-w-md w-full p-6"
                onClick={(e) => e.stopPropagation()}
              >
                <h2 className="text-xl font-semibold text-gray-800 mb-4">
                  Add Client
                </h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Client Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      className={`w-full h-10 rounded-[10px] border border-[#1994BE] px-3 outline-none focus:ring-1 focus:ring-[#1994BE] ${
                        validationErrors.name && touchedFields.name
                          ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                          : "border-gray-300"
                      }`}
                      value={newClientData.name}
                      onChange={(e) =>
                        handleFieldChange("name", e.target.value)
                      }
                      onBlur={() => handleFieldBlur("name")}
                      placeholder="Raj Sharma"
                    />
                    {validationErrors.name && touchedFields.name && (
                      <p className="mt-1 text-sm text-red-600">
                        {validationErrors.name}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Company Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      className={`w-full h-10 rounded-[10px] border border-[#1994BE] px-3 outline-none focus:ring-1 focus:ring-[#1994BE] ${
                        validationErrors.companyName &&
                        touchedFields.companyName
                          ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                          : "border-gray-300"
                      }`}
                      value={newClientData.companyName}
                      onChange={(e) =>
                        handleFieldChange("companyName", e.target.value)
                      }
                      onBlur={() => handleFieldBlur("companyName")}
                      placeholder="ABC Pvt Ltd."
                    />
                    {validationErrors.companyName &&
                      touchedFields.companyName && (
                        <p className="mt-1 text-sm text-red-600">
                          {validationErrors.companyName}
                        </p>
                      )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Domain <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      className={`w-full h-10 rounded-[10px] border border-[#1994BE] px-3 outline-none focus:ring-1 focus:ring-[#1994BE] ${
                        validationErrors.domain && touchedFields.domain
                          ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                          : "border-gray-300"
                      }`}
                      value={newClientData.domain}
                      onChange={(e) =>
                        handleFieldChange("domain", e.target.value)
                      }
                      onBlur={() => handleFieldBlur("domain")}
                      placeholder="abc.sony.com"
                    />
                    {validationErrors.domain && touchedFields.domain && (
                      <p className="mt-1 text-sm text-red-600">
                        {validationErrors.domain}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Email <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      className={`w-full h-10 rounded-[10px] border border-[#1994BE] px-3 outline-none focus:ring-1 focus:ring-[#1994BE] ${
                        validationErrors.email && touchedFields.email
                          ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                          : "border-gray-300"
                      }`}
                      value={newClientData.email}
                      onChange={(e) =>
                        handleFieldChange("email", e.target.value)
                      }
                      onBlur={() => handleFieldBlur("email")}
                      placeholder="admin@example.com"
                    />
                    {validationErrors.email && touchedFields.email && (
                      <p className="mt-1 text-sm text-red-600">
                        {validationErrors.email}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Phone Number <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      className={`w-full h-10 rounded-[10px] border border-[#1994BE] px-3 outline-none focus:ring-1 focus:ring-[#1994BE] ${
                        validationErrors.mobile && touchedFields.mobile
                          ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                          : "border-gray-300"
                      }`}
                      value={newClientData.mobile}
                      onChange={(e) =>
                        handleFieldChange("mobile", e.target.value)
                      }
                      onBlur={() => handleFieldBlur("mobile")}
                      placeholder="9876543210"
                    />
                    {validationErrors.mobile && touchedFields.mobile && (
                      <p className="mt-1 text-sm text-red-600">
                        {validationErrors.mobile}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Upload Logo{" "}
                      <span className="text-gray-500 text-xs">(Optional)</span>
                    </label>
                    <div
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      className={`relative border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
                        validationErrors.logo
                          ? "border-red-500 bg-red-50"
                          : isDragging
                          ? "border-blue-500 bg-blue-50"
                          : "border-gray-300 bg-gray-50 hover:border-gray-400"
                      }`}
                    >
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileInputChange}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        id="logo-upload"
                      />
                      {logoPreview ? (
                        <div className="space-y-3">
                          <div className="flex justify-center">
                            <img
                              src={logoPreview}
                              alt="Logo preview"
                              className="max-h-32 max-w-full object-contain rounded"
                            />
                          </div>
                          <div className="flex items-center justify-center gap-2">
                            <span className="text-sm text-gray-600">
                              {logoFile?.name}
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleRemoveLogo();
                              }}
                              className="text-sm text-red-600 hover:text-red-700 font-medium"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <svg
                            className="mx-auto h-12 w-12 text-gray-400"
                            stroke="currentColor"
                            fill="none"
                            viewBox="0 0 48 48"
                            aria-hidden="true"
                          >
                            <path
                              d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                              strokeWidth={2}
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                          <div className="text-sm text-gray-600">
                            <span className="font-medium text-blue-600 hover:text-blue-700">
                              Click to upload
                            </span>{" "}
                            or drag and drop
                          </div>
                          <p className="text-xs text-gray-500">
                            PNG, JPG, GIF, SVG or any image format
                          </p>
                        </div>
                      )}
                    </div>
                    {validationErrors.logo && (
                      <p className="mt-1 text-sm text-red-600">
                        {validationErrors.logo}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex gap-3 mt-6">
                  <button
                    onClick={() => {
                      setShowAddModal(false);
                      setNewClientData({
                        domain: "",
                        companyName: "",
                        name: "",
                        email: "",
                        mobile: "",
                      });
                      setLogoFile(null);
                      setLogoPreview(null);
                      setValidationErrors({});
                      setTouchedFields({});
                    }}
                    className="flex-1 px-4 py-2 rounded-[14px] bg-[#292929] text-white font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleAddClient}
                    disabled={!isFormValid()}
                    className={`flex-1 px-4 py-2 rounded-[14px] bg-[#188FB7] text-white font-medium transition-colors ${
                      isFormValid()
                        ? "cursor-pointer"
                        : "bg-gray-400 cursor-not-allowed"
                    }`}
                  >
                    Add Client
                  </button>
                </div>
              </div>
            </div>
          </>,
          document.body
        )}
    </div>
  );
};

export default ManageClients;
