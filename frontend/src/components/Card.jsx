import { motion } from "framer-motion";

export default function Card({ children, onClick, style = {}, animate = true, ...props }) {
  const Component = animate ? motion.div : "div";

  return (
    <Component
      onClick={onClick}
      className="card"
      style={{
        background: "var(--bg-card)",
        borderRadius: "var(--border-radius)",
        padding: 24,
        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.06)",
        cursor: onClick ? "pointer" : "default",
        transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        ...style,
      }}
      whileHover={
        onClick
          ? {
              y: -4,
              boxShadow: "0 8px 24px rgba(67, 160, 71, 0.15)",
            }
          : undefined
      }
      {...props}
    >
      {children}
    </Component>
  );
}
