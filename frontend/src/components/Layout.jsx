import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { MessageCircle } from "lucide-react";
import { useEffect, useState } from "react";
import api from "../api/axios";

export default function Layout({ children }) {
  const { isAuthed, logout } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!isAuthed) return;

    // Загружаем количество непрочитанных сообщений
    const fetchUnread = () => {
      api
        .get("/messages/dialogs")
        .then((res) => {
          const total = res.data.reduce((sum, d) => sum + d.unread_count, 0);
          setUnreadCount(total);
        })
        .catch(() => {});
    };

    fetchUnread();

    // Обновляем каждые 10 секунд
    const interval = setInterval(fetchUnread, 10000);
    return () => clearInterval(interval);
  }, [isAuthed]);

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      {/* Шапка */}
      <header
        style={{
          background: "var(--bg-card)",
          padding: "16px 24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          boxShadow: "var(--shadow-sm)",
          position: "relative",
          zIndex: 10,
        }}
      >
        <Link
          to="/"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            fontSize: 20,
            fontWeight: 600,
            color: "var(--text-dark)",
            textDecoration: "none",
          }}
        >
          <span style={{ fontSize: 28 }}>🌱</span>
          Зелёный Круг
        </Link>

        <nav style={{ display: "flex", gap: 24, alignItems: "center" }}>
          {isAuthed ? (
            <>
              <Link to="/me" style={{ color: "var(--text-dark)", fontWeight: 500 }}>
                Профиль
              </Link>
              <Link to="/plants" style={{ color: "var(--text-dark)", fontWeight: 500 }}>
                Мои растения
              </Link>
              <Link to="/groups" style={{ color: "var(--text-dark)", fontWeight: 500 }}>
                Группы
              </Link>
              <Link to="/marketplace" style={{ color: "var(--text-dark)", fontWeight: 500 }}>
                Маркетплейс
              </Link>
              <Link
                to="/messages"
                style={{
                  color: "var(--text-dark)",
                  fontWeight: 500,
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  position: "relative",
                }}
              >
                <MessageCircle size={18} />
                Сообщения
                {unreadCount > 0 && (
                  <span
                    style={{
                      background: "#e74c3c",
                      color: "white",
                      borderRadius: "12px",
                      padding: "2px 6px",
                      fontSize: "11px",
                      fontWeight: 600,
                      minWidth: "18px",
                      textAlign: "center",
                    }}
                  >
                    {unreadCount}
                  </span>
                )}
              </Link>
              <button
                onClick={logout}
                style={{
                  background: "transparent",
                  border: "1px solid var(--green-primary)",
                  color: "var(--green-primary)",
                  padding: "6px 16px",
                  borderRadius: "var(--border-radius)",
                  fontWeight: 500,
                  transition: "all 0.3s ease",
                  cursor: "pointer",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "var(--green-primary)";
                  e.currentTarget.style.color = "white";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "transparent";
                  e.currentTarget.style.color = "var(--green-primary)";
                }}
              >
                Выйти
              </button>
            </>
          ) : (
            <>
              <Link to="/login" style={{ color: "var(--text-dark)", fontWeight: 500 }}>
                Вход
              </Link>
              <Link
                to="/register"
                style={{
                  background: "var(--green-primary)",
                  color: "#fff",
                  padding: "8px 20px",
                  borderRadius: "var(--border-radius)",
                  fontWeight: 500,
                  textDecoration: "none",
                  transition: "all 0.3s ease",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "var(--green-hover)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "var(--green-primary)";
                }}
              >
                Регистрация
              </Link>
            </>
          )}
        </nav>
      </header>

      {/* Контент */}
      <main style={{ flex: 1, maxWidth: 1200, width: "100%", margin: "0 auto", padding: "32px 24px" }}>
        {children}
      </main>

      {/* Футер */}
      <footer
        style={{
          background: "var(--bg-card)",
          padding: "24px",
          textAlign: "center",
          fontSize: 14,
          color: "var(--text-gray)",
          borderTop: "1px solid rgba(0, 0, 0, 0.05)",
        }}
      >
        <div style={{ marginBottom: "8px", fontWeight: 500 }}>
          🌱 Зелёный Круг
        </div>
        <div>
          © 2025 Зелёный Круг. Все права защищены.
        </div>
      </footer>
    </div>
  );
}
