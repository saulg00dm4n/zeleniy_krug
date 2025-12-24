import { useEffect, useState, useRef } from "react";
import api from "../api/axios";
import type { Dialog, Message } from "../types/messages";
import { Plus, X } from "lucide-react";

type UserListItem = {
  id: number;
  username: string;
  avatarurl?: string | null;
};

export default function MessagesPage() {
  const [dialogs, setDialogs] = useState<Dialog[]>([]);
  const [activeDialogId, setActiveDialogId] = useState<number | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [messageText, setMessageText] = useState("");
  const [currentUserId, setCurrentUserId] = useState<number | null>(null);

  const [showNewDialog, setShowNewDialog] = useState(false);
  const [allUsers, setAllUsers] = useState<UserListItem[]>([]);

  // Ref для отслеживания, был ли activeDialogId установлен вручную
  const isManuallySet = useRef(false);

  // Получаем текущего пользователя
  useEffect(() => {
    api.get("/me").then((res) => setCurrentUserId(res.data.id));
  }, []);

  // Загружаем список всех пользователей для "Нового сообщения"
  useEffect(() => {
    api
      .get<UserListItem[]>("/users")
      .then((res) => setAllUsers(res.data))
      .catch((err) => console.error(err));
  }, []);

  // Загрузка списка диалогов (БЕЗ автоматической установки activeDialogId)
  async function loadDialogs() {
    try {
      const { data } = await api.get<Dialog[]>("/messages/dialogs");
      setDialogs(data);

      // Устанавливаем первый диалог ТОЛЬКО если пользователь не выбрал вручную
      if (!isManuallySet.current && !activeDialogId && data.length > 0) {
        setActiveDialogId(data[0].dialogid);
      }
    } catch (err) {
      console.error("Ошибка загрузки диалогов:", err);
    }
  }

  // Загрузка сообщений активного диалога
  async function loadMessages(dialogId: number) {
    try {
      const { data } = await api.get<Message[]>(
        `/messages/dialogs/${dialogId}/messages`
      );
      setMessages(data);

      await api.post(`/messages/dialogs/${dialogId}/read`);
      // После прочтения обновляем список диалогов (не трогая activeDialogId)
      await loadDialogs();
    } catch (err) {
      console.error("Ошибка загрузки сообщений:", err);
    }
  }

  // Отправка сообщения
  async function sendMessage() {
    const content = messageText.trim();

    if (!content || !activeDialogId) {
      return;
    }

    const activeDialog = dialogs.find((d) => d.dialogid === activeDialogId);

    if (!activeDialog) {
      console.error("Диалог не найден в списке");
      return;
    }

    try {
      await api.post("/messages", {
        recipientid: activeDialog.other_user_id,
        content,
      });

      setMessageText("");
      await loadMessages(activeDialogId);
    } catch (err) {
      console.error("Ошибка отправки:", err);
    }
  }

  // Начать новый диалог
  async function startNewChat(userId: number) {
    try {
      // Находим данные пользователя
      const targetUser = allUsers.find((u) => u.id === userId);
      if (!targetUser) {
        alert("Пользователь не найден");
        return;
      }

      // Создаём/получаем диалог
      const res = await api.post(`/messages/dialogs/with/${userId}`);
      const newDialogId = res.data.dialogid;

      // Проверяем, есть ли уже такой диалог
      const existingDialog = dialogs.find((d) => d.dialogid === newDialogId);

      if (!existingDialog) {
        // Создаём временный объект диалога
        const tempDialog: Dialog = {
          dialogid: newDialogId,
          other_user_id: userId,
          other_username: targetUser.username,
          unread_count: 0,
          last_message: {
            id: 0,
            dialogid: newDialogId,
            senderid: currentUserId || 0,
            recipientid: userId,
            content: "",
            createdat: new Date().toISOString(),
            readat: null,
          },
        };

        // Добавляем в начало списка
        setDialogs([tempDialog, ...dialogs]);
      }

      // Устанавливаем активный диалог и отмечаем как вручную выбранный
      isManuallySet.current = true;
      setActiveDialogId(newDialogId);
      setShowNewDialog(false);
      setMessages([]);
    } catch (err) {
      console.error("Ошибка создания диалога:", err);
      alert("Не удалось начать диалог");
    }
  }

  // Обработчик клика на диалог в списке
  function handleDialogClick(dialogId: number) {
    isManuallySet.current = true;
    setActiveDialogId(dialogId);
  }

  // Автозагрузка диалогов каждые 5 секунд
  useEffect(() => {
    loadDialogs();
    const interval = setInterval(loadDialogs, 5000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Загрузка сообщений при смене активного диалога
  useEffect(() => {
    if (activeDialogId) {
      loadMessages(activeDialogId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeDialogId]);

  const activeDialog = dialogs.find((d) => d.dialogid === activeDialogId);

  return (
    <div style={{ display: "flex", height: "calc(100vh - 100px)", gap: "16px" }}>
      {/* Левая панель: список диалогов */}
      <div
        style={{
          width: "320px",
          borderRight: "1px solid #ddd",
          padding: "16px",
          overflowY: "auto",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <h2 style={{ marginTop: 0, marginBottom: "16px" }}>Диалоги</h2>

        {/* Кнопка "Новое сообщение" */}
        <button
          onClick={() => setShowNewDialog(!showNewDialog)}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "8px",
            width: "100%",
            padding: "12px",
            background: showNewDialog ? "#ddd" : "var(--green-primary)",
            color: showNewDialog ? "#333" : "white",
            border: "none",
            borderRadius: "6px",
            fontWeight: 500,
            marginBottom: "16px",
            cursor: "pointer",
            transition: "all 0.3s ease",
          }}
        >
          {showNewDialog ? <X size={18} /> : <Plus size={18} />}
          {showNewDialog ? "Отмена" : "Новое сообщение"}
        </button>

        {/* Список пользователей (если открыт) */}
        {showNewDialog && (
          <div
            style={{
              marginBottom: "16px",
              maxHeight: "300px",
              overflowY: "auto",
              border: "1px solid #ddd",
              borderRadius: "6px",
              background: "white",
            }}
          >
            {allUsers.length === 0 && (
              <div style={{ padding: "16px", textAlign: "center", color: "#666" }}>
                Нет других пользователей
              </div>
            )}
            {allUsers.map((user) => (
              <button
                key={user.id}
                onClick={() => startNewChat(user.id)}
                style={{
                  display: "block",
                  width: "100%",
                  padding: "12px",
                  textAlign: "left",
                  background: "white",
                  border: "none",
                  borderBottom: "1px solid #eee",
                  cursor: "pointer",
                  transition: "background 0.2s",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "#f5f5f5";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "white";
                }}
              >
                <strong>{user.username}</strong>
              </button>
            ))}
          </div>
        )}

        {/* Список диалогов */}
        {dialogs.length === 0 && !showNewDialog && <p>Нет диалогов</p>}
        {dialogs.map((dialog) => (
          <button
            key={dialog.dialogid}
            onClick={() => handleDialogClick(dialog.dialogid)}
            style={{
              display: "block",
              width: "100%",
              textAlign: "left",
              padding: "12px",
              marginBottom: "8px",
              background:
                dialog.dialogid === activeDialogId ? "#e8f4f8" : "white",
              border: "1px solid #ddd",
              borderRadius: "6px",
              cursor: "pointer",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: "4px",
              }}
            >
              <strong>{dialog.other_username}</strong>
              {dialog.unread_count > 0 && (
                <span
                  style={{
                    background: "#2E8B57",
                    color: "white",
                    borderRadius: "12px",
                    padding: "2px 8px",
                    fontSize: "12px",
                  }}
                >
                  {dialog.unread_count}
                </span>
              )}
            </div>
            <div
              style={{
                color: "#666",
                fontSize: "13px",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {dialog.last_message.content}
            </div>
          </button>
        ))}
      </div>

      {/* Правая панель: чат */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        <h2 style={{ margin: "0 0 16px 0" }}>
          {activeDialog
            ? `Чат с ${activeDialog.other_username}`
            : "Выберите диалог"}
        </h2>

        {/* Область сообщений */}
        <div
          style={{
            flex: 1,
            border: "1px solid #ddd",
            borderRadius: "6px",
            padding: "16px",
            overflowY: "auto",
            marginBottom: "16px",
            background: "#fafafa",
          }}
        >
          {messages.length === 0 && <p>Нет сообщений</p>}
          {messages.map((msg) => {
            const isMe = msg.senderid === currentUserId;
            return (
              <div
                key={msg.id}
                style={{
                  marginBottom: "12px",
                  textAlign: isMe ? "right" : "left",
                }}
              >
                <div
                  style={{
                    display: "inline-block",
                    maxWidth: "70%",
                    padding: "8px 12px",
                    borderRadius: "8px",
                    background: isMe ? "#2E8B57" : "#e0e0e0",
                    color: isMe ? "white" : "black",
                    textAlign: "left",
                  }}
                >
                  <div>{msg.content}</div>
                  <div
                    style={{
                      fontSize: "11px",
                      marginTop: "4px",
                      opacity: 0.7,
                    }}
                  >
                    {new Date(msg.createdat).toLocaleString("ru-RU")}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Поле ввода */}
        <div style={{ display: "flex", gap: "8px" }}>
          <input
            type="text"
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            placeholder="Написать сообщение…"
            disabled={!activeDialogId}
            style={{
              flex: 1,
              padding: "12px",
              border: "1px solid #ddd",
              borderRadius: "6px",
              fontSize: "14px",
            }}
          />
          <button
            onClick={sendMessage}
            disabled={!activeDialogId || !messageText.trim()}
            style={{
              padding: "12px 24px",
              background: "#2E8B57",
              color: "white",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer",
              fontSize: "14px",
            }}
          >
            Отправить
          </button>
        </div>
      </div>
    </div>
  );
}
