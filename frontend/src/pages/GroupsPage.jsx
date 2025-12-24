import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Plus, MessageSquare, Users, Loader } from "lucide-react";
import { listGroups, createGroup } from "../api/groups";
import Card from "../components/Card";
import Button from "../components/Button";
import Input from "../components/Input";

export default function GroupsPage() {  // ← изменено с GroupsListPage
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [creating, setCreating] = useState(false);

  async function loadGroups() {
    setLoading(true);
    try {
      const data = await listGroups();
      setGroups(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadGroups();
  }, []);

  async function onCreateGroup(e) {
    e.preventDefault();
    if (!name.trim()) return;

    setCreating(true);
    setError(null);

    try {
      await createGroup({ name: name.trim() });
      setName("");
      setShowForm(false);
      await loadGroups();
    } catch (e2) {
      setError(e2.message);
    } finally {
      setCreating(false);
    }
  }

  if (loading) {
    return (
      <div className="groups-page">
        <div className="loading-state">
          <Loader size={48} className="spinner-icon" />
          <p>Загружаем группы...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="groups-page">
      <div className="page-header">
        <div>
          <h1>💬 Группы</h1>
          <p>Общайтесь с другими садоводами</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus size={20} />
          Создать группу
        </Button>
      </div>

      {error && (
        <div className="error-banner">
          ⚠️ {error}
        </div>
      )}

      {showForm && (
        <Card style={{ marginBottom: 24 }}>
          <form onSubmit={onCreateGroup}>
            <h3>Новая группа</h3>
            <Input
              placeholder="Название группы"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <div style={{ display: "flex", gap: 12, marginTop: 16 }}>
              <Button type="submit" loading={creating} disabled={creating}>
                {creating ? "Создаём..." : "Создать"}
              </Button>
              <Button variant="secondary" onClick={() => setShowForm(false)}>
                Отмена
              </Button>
            </div>
          </form>
        </Card>
      )}

      <div className="groups-grid">
        {groups.length === 0 ? (
          <Card>
            <div className="empty-state">
              <div className="empty-icon">💬</div>
              <h3>Пока нет групп</h3>
              <p>Создайте первую группу и начните общение!</p>
            </div>
          </Card>
        ) : (
          groups.map((group, index) => (
            <motion.div
              key={group.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Link to={`/groups/${group.id}`}>
                <Card hover>
                  <div className="group-card">
                    <div className="group-icon">💬</div>
                    <h3>{group.name}</h3>
                    <div className="group-meta">
                      <Users size={16} />
                      <span>Активная</span>
                    </div>
                  </div>
                </Card>
              </Link>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
