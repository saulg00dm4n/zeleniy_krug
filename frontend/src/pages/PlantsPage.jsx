import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, X, Sprout, Tag, Loader } from "lucide-react";
import { createPlant, listPlants } from "../api/plants";
import Card from "../components/Card";
import Button from "../components/Button";
import Input from "../components/Input";
import "../styles/PlantsPage.css";

export default function PlantsPage() {
  const [plants, setPlants] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  const [name, setName] = useState("");
  const [type, setType] = useState("");
  const [showForm, setShowForm] = useState(false);

  async function refresh() {
    setLoading(true);
    try {
      const data = await listPlants();
      setPlants(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  async function onCreate(e) {
    e.preventDefault();
    if (!name.trim() || !type.trim()) return;

    setError(null);
    setCreating(true);

    try {
      await createPlant({ name: name.trim(), type: type.trim() });
      setName("");
      setType("");
      setShowForm(false);
      await refresh();
    } catch (e2) {
      setError(e2.message);
    } finally {
      setCreating(false);
    }
  }

  const getPlantIcon = (plantType) => {
    const t = plantType.toLowerCase();
    if (t.includes("огурец") || t.includes("овощ")) return "🥒";
    if (t.includes("помидор") || t.includes("томат")) return "🍅";
    if (t.includes("цвет") || t.includes("роз") || t.includes("тюльпан")) return "🌸";
    if (t.includes("трав") || t.includes("базилик") || t.includes("мята")) return "🌿";
    if (t.includes("дерев") || t.includes("яблон")) return "🌳";
    return "🌱";
  };

  return (
    <div className="plants-page">
      {/* Header */}
      <motion.div
        className="plants-header"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="header-content">
          <div className="header-text">
            <h1 className="page-title">Мои растения</h1>
            <p className="page-subtitle">
              Отслеживайте рост и развитие своего сада
            </p>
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
                Добавить растение
              </>
            )}
          </Button>
        </div>

        {plants.length > 0 && (
          <div className="stats-bar">
            <div className="stat-item">
              <span className="stat-icon">🌱</span>
              <span className="stat-value">{plants.length}</span>
              <span className="stat-label">
                {plants.length === 1 ? "растение" : "растений"}
              </span>
            </div>
          </div>
        )}
      </motion.div>

      {/* Add Plant Form */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Card style={{ marginBottom: 24 }} animate={false}>
              <form onSubmit={onCreate} className="plant-form">
                <h3 className="form-title">Новое растение</h3>
                <div className="form-fields">
                  <Input
                    placeholder="Название (например, Огурец)"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    icon={Sprout}
                    required
                  />
                  <Input
                    placeholder="Тип (например, Овощ)"
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    icon={Tag}
                    required
                  />
                </div>
                <Button type="submit" loading={creating} disabled={creating}>
                  {creating ? "Создаём..." : "Создать растение"}
                </Button>
              </form>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Error Message */}
      {error && (
        <motion.div
          className="error-banner"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <span>⚠️ {error}</span>
          <button onClick={() => setError(null)} className="error-close">
            <X size={18} />
          </button>
        </motion.div>
      )}

      {/* Loading State */}
      {loading ? (
        <div className="loading-state">
          <Loader size={48} className="spinner-icon" />
          <p>Загружаем ваши растения...</p>
        </div>
      ) : (
        <>
          {/* Empty State */}
          {plants.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
            >
              <Card animate={false}>
                <div className="empty-state">
                  <div className="empty-icon">🌱</div>
                  <h3 className="empty-title">Пока нет растений</h3>
                  <p className="empty-description">
                    Начните свой садовый дневник — добавьте первое растение!
                  </p>
                  {!showForm && (
                    <Button onClick={() => setShowForm(true)}>
                      <Plus size={20} />
                      Добавить растение
                    </Button>
                  )}
                </div>
              </Card>
            </motion.div>
          ) : (
            /* Plants Grid */
            <motion.div
              className="plants-grid"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
            >
              {plants.map((plant, index) => (
                <motion.div
                  key={plant.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05, duration: 0.4 }}
                >
                  <Link to={`/plants/${plant.id}`} className="plant-link">
                    <Card>
                      <div className="plant-card">
                        <div className="plant-icon">{getPlantIcon(plant.type)}</div>
                        <h3 className="plant-name">{plant.name}</h3>
                        <div className="plant-type-badge">{plant.type}</div>
                      </div>
                    </Card>
                  </Link>
                </motion.div>
              ))}
            </motion.div>
          )}
        </>
      )}
    </div>
  );
}
