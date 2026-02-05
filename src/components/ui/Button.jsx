import React from "react";
import PropTypes from "prop-types";

/**
 * Common Button Component
 * 
 * @param {string} variant - Button style variant: 'primary', 'secondary', 'outline', 'ghost', 'danger'
 * @param {string} size - Button size: 'sm', 'md', 'lg'
 * @param {boolean} disabled - Whether the button is disabled
 * @param {string} className - Additional CSS classes
 * @param {React.ReactNode} children - Button content
 * @param {object} props - Other button props (onClick, type, etc.)
 */
export default function Button({
  variant = "primary",
  size = "md",
  disabled = false,
  className = "",
  children,
  ...props
}) {
  // Base styles
  const baseStyles = "inline-flex items-center justify-center font-medium rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed";
  
  // Variant styles
  const variantStyles = {
    primary: "bg-[#188FB7] hover:bg-[#147a9d] text-white focus:ring-[#188FB7]",
    secondary: "bg-gray-600 hover:bg-gray-700 text-white focus:ring-gray-500",
    outline: "border border-gray-300 text-gray-700 bg-white hover:bg-gray-50 focus:ring-gray-500",
    ghost: "text-gray-700 bg-transparent hover:bg-gray-100 focus:ring-gray-500",
    danger: "bg-red-600 hover:bg-red-700 text-white focus:ring-red-500",
    "outline-primary": "border border-[#188FB7] text-[#188FB7] bg-white hover:bg-cyan-50 focus:ring-[#188FB7]",
  };
  
  // Size styles
  const sizeStyles = {
    sm: "px-4 py-1.5 text-sm",
    md: "px-6 py-2 text-sm",
    lg: "px-8 py-3 text-base",
    icon: "p-2", // For icon-only buttons
  };
  
  // Determine if it's an icon-only button (single child that's likely an icon)
  const isIconButton = React.Children.count(children) === 1 && 
    (typeof children === "object" || React.isValidElement(children));
  
  const buttonSize = isIconButton && size === "md" ? "icon" : size;
  
  const combinedClassName = `${baseStyles} ${variantStyles[variant] || variantStyles.primary} ${sizeStyles[buttonSize] || sizeStyles.md} ${className}`.trim();
  
  return (
    <button
      className={combinedClassName}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
}

Button.propTypes = {
  variant: PropTypes.oneOf(["primary", "secondary", "outline", "ghost", "danger", "outline-primary"]),
  size: PropTypes.oneOf(["sm", "md", "lg", "icon"]),
  disabled: PropTypes.bool,
  className: PropTypes.string,
  children: PropTypes.node.isRequired,
};
