import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Plus,
  X,
  Calendar,
  Ruler,
  Thermometer,
  Droplets,
  FileText,
  TrendingUp,
  Loader,
} from "lucide-react";
import { addJournal, listJournal, plantStats } from "../api/plants";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import Card from "../components/Card";
import Button from "../components/Button";
import Input from "../components/Input";
import "../styles/PlantPage.css";

export default function PlantPage() {
  const { id } = useParams();
  const plantId = Number(id);

  const [journal, setJournal] = useState([]);
  const [stats, setStats] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);

  const [entrydate, setEntrydate] = useState("");
  const [height, setHeight] = useState("");
  const [temperature, setTemperature] = useState("");
  const [humidity, setHumidity] = useState("");
  const [notes, setNotes] = useState("");
  const [showForm, setShowForm] = useState(false);

  async function refresh() {
    setLoading(true);
    try {
      const [j, s] = await Promise.all([
        listJournal(plantId),
        plantStats(plantId),
      ]);
      setJournal(j);
      setStats(s);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
  }, [plantId]);

  async function onAdd(e) {
    e.preventDefault();
    if (!entrydate) return;

    setError(null);
    setAdding(true);

    try {
      await addJournal(plantId, {
        entrydate,
        height: height ? Number(height) : null,
        temperature: temperature ? Number(temperature) : null,
        humidity: humidity ? Number(humidity) : null,
        notes: notes.trim() || null,
      });

      setEntrydate("");
      setHeight("");
      setTemperature("");
      setHumidity("");
      setNotes("");
      setShowForm(false);
      await refresh();
    } catch (e2) {
      setError(e2.message);
    } finally {
      setAdding(false);
    }
  }

  if (loading) {
    return (
      <div className="plant-page">
        <div className="loading-state">
          <Loader size={48} className="spinner-icon" />
          <p>Загружаем данные растения...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="plant-page">
        <div className="error-state">
          <span className="error-icon">⚠️</span>
          <h2>Ошибка загрузки</h2>
          <p>{error}</p>
          <Link to="/plants">
            <Button>Вернуться к списку</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div className="plant-page">
      {/* Back Link */}
      <Link to="/plants" className="back-link">
        <ArrowLeft size={20} />
        Назад к растениям
      </Link>

      {/* Plant Header */}
      <motion.div
        className="plant-header"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="plant-info">
          <div className="plant-icon-large">🌱</div>
          <div>
            <h1 className="plant-title">Растение #{plantId}</h1>
            <div className="plant-meta">
              <span className="meta-item">
                <Calendar size={16} />
                {journal.length} {journal.length === 1 ? "запись" : "записей"}
              </span>
              {stats.last_height && (
                <span className="meta-item">
                  <Ruler size={16} />
                  {stats.last_height} см
                </span>
              )}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Growth Chart */}
      {stats.points && stats.points.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          <Card animate={false} style={{ marginBottom: 32 }}>
            <div className="chart-header">
              <h2 className="section-title">
                <TrendingUp size={24} />
                График роста
              </h2>
            </div>

            <ResponsiveContainer width="100%" height={300}>
              <LineChart
                data={stats.points}
                margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                <XAxis
                  dataKey="date"
                  stroke="#757575"
                  style={{ fontSize: 12 }}
                />
                <YAxis stroke="#757575" style={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    background: "white",
                    border: "1px solid #e0e0e0",
                    borderRadius: 12,
                    boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="height"
                  stroke="#43a047"
                  strokeWidth={3}
                  dot={{ fill: "#43a047", r: 5 }}
                  activeDot={{ r: 7 }}
                />
              </LineChart>
            </ResponsiveContainer>

            <div className="stats-row">
              <div className="stat-box">
                <span className="stat-label">Мин. рост</span>
                <span className="stat-value">{stats.min_height} см</span>
              </div>
              <div className="stat-box">
                <span className="stat-label">Макс. рост</span>
                <span className="stat-value">{stats.max_height} см</span>
              </div>
              <div className="stat-box">
                <span className="stat-label">Последний</span>
                <span className="stat-value">{stats.last_height} см</span>
              </div>
            </div>
          </Card>
        </motion.div>
      )}

      {/* Journal Section Header */}
      <div className="journal-header">
        <h2 className="section-title">Журнал наблюдений</h2>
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
              Добавить запись
            </>
          )}
        </Button>
      </div>

      {/* Add Entry Form */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Card style={{ marginBottom: 24 }} animate={false}>
              <form onSubmit={onAdd} className="entry-form">
                <h3 className="form-title">Новая запись</h3>
                <div className="form-grid">
                  <Input
                    type="date"
                    value={entrydate}
                    onChange={(e) => setEntrydate(e.target.value)}
                    icon={Calendar}
                    required
                  />
                  <Input
                    type="number"
                    step="0.1"
                    placeholder="Высота (см)"
                    value={height}
                    onChange={(e) => setHeight(e.target.value)}
                    icon={Ruler}
                  />
                  <Input
                    type="number"
                    step="0.1"
                    placeholder="Температура (°C)"
                    value={temperature}
                    onChange={(e) => setTemperature(e.target.value)}
                    icon={Thermometer}
                  />
                  <Input
                    type="number"
                    step="0.1"
                    placeholder="Влажность (%)"
                    value={humidity}
                    onChange={(e) => setHumidity(e.target.value)}
                    icon={Droplets}
                  />
                </div>
                <Input
                  placeholder="Заметки (необязательно)"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  icon={FileText}
                />
                <Button type="submit" loading={adding} disabled={adding}>
                  {adding ? "Сохраняем..." : "Добавить запись"}
                </Button>
              </form>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Journal Entries */}
      {journal.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <Card animate={false}>
            <div className="empty-state">
              <div className="empty-icon">📝</div>
              <h3 className="empty-title">Журнал пуст</h3>
              <p className="empty-description">
                Добавьте первую запись, чтобы начать отслеживать рост растения
              </p>
              {!showForm && (
                <Button onClick={() => setShowForm(true)}>
                  <Plus size={20} />
                  Добавить запись
                </Button>
              )}
            </div>
          </Card>
        </motion.div>
      ) : (
        <div className="journal-timeline">
          {journal.map((entry, index) => (
            <motion.div
              key={entry.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05, duration: 0.4 }}
            >
              <Card>
                <div className="entry-card">
                  <div className="entry-date">
                    <Calendar size={20} />
                    <span>{entry.entrydate}</span>
                  </div>

                  <div className="entry-details">
                    {entry.height && (
                      <div className="detail-item">
                        <Ruler size={18} />
                        <span>
                          <strong>Высота:</strong> {entry.height} см
                        </span>
                      </div>
                    )}
                    {entry.temperature && (
                      <div className="detail-item">
                        <Thermometer size={18} />
                        <span>
                          <strong>Температура:</strong> {entry.temperature}°C
                        </span>
                      </div>
                    )}
                    {entry.humidity && (
                      <div className="detail-item">
                        <Droplets size={18} />
                        <span>
                          <strong>Влажность:</strong> {entry.humidity}%
                        </span>
                      </div>
                    )}
                  </div>

                  {entry.notes && (
                    <div className="entry-notes">
                      <FileText size={18} />
                      <p>{entry.notes}</p>
                    </div>
                  )}

                  {entry.photourl && (
                    <div className="entry-photo">📷 Фото прикреплено</div>
                  )}
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
