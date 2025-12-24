import { motion } from "framer-motion";

export default function Button({
  children,
  variant = "primary",
  type = "button",
  onClick,
  disabled = false,
  loading = false,
  ...props
}) {
  const styles = {
    primary: {
      background: disabled ? "#bdbdbd" : "var(--green-primary)",
      color: "#fff",
      border: "none",
      padding: "12px 28px",
      borderRadius: "var(--border-radius)",
      fontSize: 16,
      fontWeight: 600,
      cursor: disabled ? "not-allowed" : "pointer",
      boxShadow: disabled ? "none" : "0 2px 8px rgba(67, 160, 71, 0.2)",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
    },
    secondary: {
      background: "transparent",
      color: disabled ? "#bdbdbd" : "var(--green-primary)",
      border: `2px solid ${disabled ? "#bdbdbd" : "var(--green-primary)"}`,
      padding: "10px 26px",
      borderRadius: "var(--border-radius)",
      fontSize: 16,
      fontWeight: 600,
      cursor: disabled ? "not-allowed" : "pointer",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
    },
  };

  return (
    <motion.button
      type={type}
      onClick={disabled || loading ? undefined : onClick}
      style={styles[variant]}
      disabled={disabled || loading}
      whileHover={disabled || loading ? {} : { scale: 1.02 }}
      whileTap={disabled || loading ? {} : { scale: 0.98 }}
      onMouseEnter={(e) => {
        if (disabled || loading) return;
        if (variant === "primary") e.target.style.background = "var(--green-hover)";
        if (variant === "secondary") {
          e.target.style.background = "var(--green-primary)";
          e.target.style.color = "#fff";
        }
      }}
      onMouseLeave={(e) => {
        if (disabled || loading) return;
        if (variant === "primary") e.target.style.background = "var(--green-primary)";
        if (variant === "secondary") {
          e.target.style.background = "transparent";
          e.target.style.color = "var(--green-primary)";
        }
      }}
      {...props}
    >
      {loading ? (
        <>
          <span className="button-spinner"></span>
          {children}
        </>
      ) : (
        children
      )}
    </motion.button>
  );
}
