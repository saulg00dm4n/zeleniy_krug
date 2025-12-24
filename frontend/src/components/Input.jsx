import { motion } from "framer-motion";

export default function Input({
  type = "text",
  placeholder,
  value,
  onChange,
  disabled = false,
  error = false,
  icon: Icon,
  ...props
}) {
  return (
    <div style={{ position: "relative", width: "100%" }}>
      {Icon && (
        <div
          style={{
            position: "absolute",
            left: 16,
            top: "50%",
            transform: "translateY(-50%)",
            color: error ? "#f44336" : "#9e9e9e",
            pointerEvents: "none",
          }}
        >
          <Icon size={20} />
        </div>
      )}
      <motion.input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        disabled={disabled}
        style={{
          width: "100%",
          padding: Icon ? "12px 16px 12px 44px" : "12px 16px",
          borderRadius: "var(--border-radius)",
          border: error ? "2px solid #f44336" : "2px solid #e0e0e0",
          fontSize: 16,
          outline: "none",
          transition: "all 0.3s ease",
          background: disabled ? "#f5f5f5" : "white",
          cursor: disabled ? "not-allowed" : "text",
        }}
        onFocus={(e) => {
          if (!disabled && !error) e.target.style.border = "2px solid var(--green-primary)";
        }}
        onBlur={(e) => {
          if (!error) e.target.style.border = "2px solid #e0e0e0";
        }}
        whileFocus={{ scale: 1.01 }}
        {...props}
      />
    </div>
  );
}
