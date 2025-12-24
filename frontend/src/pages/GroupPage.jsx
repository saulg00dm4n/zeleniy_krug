import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Plus,
  X,
  MessageSquare,
  User,
  Calendar,
  Loader,
  FileText,
} from "lucide-react";
import { createPost, getGroup, listPosts } from "../api/groups";
import Card from "../components/Card";
import Button from "../components/Button";
import Input from "../components/Input";
import "../styles/GroupPage.css";

// Helper function for human-readable dates
function formatPostDate(dateString) {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "только что";
  if (diffMins < 60) return `${diffMins} мин назад`;
  if (diffHours < 24) return `${diffHours} ч назад`;
  if (diffDays === 0) return "сегодня";
  if (diffDays === 1) return "вчера";
  if (diffDays < 7) return `${diffDays} дн назад`;

  return date.toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "long",
    year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
  });
}

export default function GroupPage() {
  const { id } = useParams();
  const groupId = Number(id);

  const [group, setGroup] = useState(null);
  const [posts, setPosts] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [showForm, setShowForm] = useState(false);

  async function refresh() {
    setLoading(true);
    try {
      const [g, p] = await Promise.all([getGroup(groupId), listPosts(groupId)]);
      setGroup(g);
      setPosts(p);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
  }, [groupId]);

  async function onCreatePost(e) {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    setError(null);
    setPosting(true);

    try {
      await createPost(groupId, {
        title: title.trim(),
        content: content.trim(),
      });
      setTitle("");
      setContent("");
      setShowForm(false);
      await refresh();
    } catch (e2) {
      setError(e2.message);
    } finally {
      setPosting(false);
    }
  }

  if (loading) {
    return (
      <div className="group-page">
        <div className="loading-state">
          <Loader size={48} className="spinner-icon" />
          <p>Загружаем группу...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="group-page">
        <div className="error-state">
          <span className="error-icon">⚠️</span>
          <h2>Ошибка загрузки</h2>
          <p>{error}</p>
          <Link to="/groups">
            <Button>Вернуться к группам</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (!group) return null;

  return (
    <div className="group-page">
      {/* Back Link */}
      <Link to="/groups" className="back-link">
        <ArrowLeft size={20} />
        Назад к группам
      </Link>

      {/* Group Header */}
      <motion.div
        className="group-header"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="group-info">
          <div className="group-icon-large">💬</div>
          <div>
            <h1 className="group-title">{group.name}</h1>
            <div className="group-meta">
              <span className="meta-item">
                <MessageSquare size={16} />
                {posts.length} {posts.length === 1 ? "пост" : "постов"}
              </span>
              <span className="meta-badge active">Активная группа</span>
            </div>
          </div>
        </div>
        <Button
          onClick={() => setShowForm(!showForm)}
          variant={showForm ? "secondary" : "primary"}
        >
          {showForm ? (
            <>
              <X size={20} />
              Отмена
            </>
          ) : (
            <>
              <Plus size={20} />
              Новый пост
            </>
          )}
        </Button>
      </motion.div>

      {/* Create Post Form */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Card style={{ marginBottom: 24 }} animate={false}>
              <form onSubmit={onCreatePost} className="post-form">
                <h3 className="form-title">Новый пост</h3>
                <Input
                  placeholder="Заголовок поста"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  icon={FileText}
                  required
                />
                <div className="textarea-wrapper">
                  <MessageSquare size={20} className="textarea-icon" />
                  <textarea
                    placeholder="Поделитесь своим опытом, советом или вопросом..."
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    rows={6}
                    className="post-textarea"
                    required
                  />
                </div>
                <Button type="submit" loading={posting} disabled={posting}>
                  {posting ? "Публикуем..." : "Опубликовать"}
                </Button>
              </form>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Posts Section */}
      <div className="posts-section">
        <h2 className="section-title">
          <MessageSquare size={24} />
          Обсуждения
        </h2>

        {posts.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <Card animate={false}>
              <div className="empty-state">
                <div className="empty-icon">📝</div>
                <h3 className="empty-title">Пока нет постов</h3>
                <p className="empty-description">
                  Станьте первым, кто начнёт обсуждение в этой группе!
                </p>
                {!showForm && (
                  <Button onClick={() => setShowForm(true)}>
                    <Plus size={20} />
                    Создать пост
                  </Button>
                )}
              </div>
            </Card>
          </motion.div>
        ) : (
          <div className="posts-list">
            {posts.map((post, index) => (
              <motion.div
                key={post.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05, duration: 0.4 }}
              >
                <Card>
                  <div className="post-card">
                    <div className="post-header">
                      <div className="post-author">
                        <div className="author-avatar">
                          <User size={20} />
                        </div>
                        <div className="author-info">
                          <span className="author-name">
                            {post.author_username}
                          </span>
                          {post.createdat && (
                            <span className="post-date">
                              <Calendar size={14} />
                              {formatPostDate(post.createdat)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <h3 className="post-title">{post.title}</h3>
                    <p className="post-content">{post.content}</p>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

