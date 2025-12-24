import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  User,
  Mail,
  Award,
  TrendingUp,
  Camera,
  LogOut,
  BarChart3,
  Sprout,
  Ruler,
  Calendar,
} from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import "../styles/MePage.css";

interface Achievement {
  id: number;
  achievementtype: string;
}

interface Plant {
  id: number;
  name: string;
  type: string;
}

interface PlantStats {
  plantid: number;
  last_height: number | null;
  max_height: number | null;
  min_height: number | null;
  first_entrydate: string | null;
  last_entrydate: string | null;
  points: { date: string; height: number }[];
}

const achievementLabels: Record<
  string,
  { label: string; icon: string; color: string }
> = {
  // Plants
  first_plant: { label: "Первое растение", icon: "🌱", color: "#4caf50" },
  ten_plants: { label: "10 растений", icon: "🌿", color: "#66bb6a" },

  // Journal
  first_journal: { label: "Первая запись", icon: "📔", color: "#42a5f5" },
  first_journal_entry: { label: "Первая запись", icon: "📔", color: "#42a5f5" },
  ten_journals: { label: "10 записей", icon: "📚", color: "#1e88e5" },

  // Posts
  first_post: { label: "Первый пост", icon: "✍️", color: "#ff9800" },

  // Ads
  first_ad: { label: "Первое объявление", icon: "🛒", color: "#9c27b0" },
};

// Функция для перевода английских названий на русский (fallback)
function translateAchievement(type: string): string {
  const translations: Record<string, string> = {
    "First Post": "Первый пост",
    "First Journal Entry": "Первая запись в журнале",
    "First Plant": "Первое растение",
    "First Ad": "Первое объявление",
    "Ten Plants": "10 растений",
    "Ten Journals": "10 записей в журнале",
  };

  return translations[type] || type;
}


// Helper to format achievement type to readable label
function formatAchievementLabel(type: string): string {
  return type
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
}

export default function MePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [plants, setPlants] = useState<Plant[]>([]);
  const [plantStats, setPlantStats] = useState<Record<number, PlantStats>>({});
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [achRes, plantsRes] = await Promise.all([
        api.get("/achievements"),
        api.get("/plants"),
      ]);

      setAchievements(achRes.data);
      setPlants(plantsRes.data);

      if (plantsRes.data.length > 0) {
        setStatsLoading(true);
        const statsPromises = plantsRes.data.map((plant: Plant) =>
          api.get(`/plants/${plant.id}/stats`).then((res) => ({
            plantId: plant.id,
            stats: res.data,
          }))
        );

        const statsResults = await Promise.all(statsPromises);
        const statsMap: Record<number, PlantStats> = {};
        statsResults.forEach((result) => {
          statsMap[result.plantId] = result.stats;
        });

        setPlantStats(statsMap);
      }
    } catch (err) {
      console.error("Failed to fetch data", err);
    } finally {
      setLoading(false);
      setStatsLoading(false);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);
    setUploading(true);

    try {
      await api.post("/users/avatar", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const meRes = await api.get("/me");
      localStorage.setItem("user", JSON.stringify(meRes.data));
      window.location.reload();
    } catch (err) {
      console.error("Failed to upload avatar", err);
      alert("Ошибка загрузки аватара");
    } finally {
      setUploading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const calculateGrowthStats = () => {
    const statsArray = Object.values(plantStats);
    const totalPlants = plants.length;
    const plantsWithData = statsArray.filter((s) => s.last_height !== null).length;

    if (plantsWithData === 0) {
      return {
        totalPlants,
        plantsWithData: 0,
        averageHeight: 0,
        maxHeight: 0,
        totalEntries: 0,
        topGrowers: [],
      };
    }

    const heights = statsArray
      .map((s) => s.last_height)
      .filter((h): h is number => h !== null);

    const averageHeight = heights.reduce((sum, h) => sum + h, 0) / heights.length;
    const maxHeight = Math.max(...heights);

    const totalEntries = statsArray.reduce((sum, s) => sum + (s.points?.length || 0), 0);

    const topGrowers = plants
      .map((plant) => ({
        id: plant.id,
        name: plant.name,
        height: plantStats[plant.id]?.max_height || 0,
      }))
      .filter((p) => p.height > 0)
      .sort((a, b) => b.height - a.height)
      .slice(0, 3);

    return {
      totalPlants,
      plantsWithData,
      averageHeight,
      maxHeight,
      totalEntries,
      topGrowers,
    };
  };

  const growthStats = calculateGrowthStats();

  if (!user) return null;

  const avatarUrl = user.avatarurl ? `http://127.0.0.1:8000${user.avatarurl}` : null;

  return (
    <div className="me-page">
      <motion.div
        className="profile-container"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Profile Card */}
        <div className="profile-card">
          <div className="profile-header">
            <div className="avatar-wrapper">
              {avatarUrl ? (
                <img src={avatarUrl} alt="Avatar" className="avatar-image" />
              ) : (
                <div className="avatar-placeholder">
                  <User size={48} />
                </div>
              )}
              <label htmlFor="avatar-upload" className="avatar-upload-btn">
                {uploading ? <span className="mini-spinner"></span> : <Camera size={18} />}
              </label>
              <input
                id="avatar-upload"
                type="file"
                accept="image/png,image/jpeg,image/jpg,image/webp"
                onChange={handleAvatarUpload}
                style={{ display: "none" }}
              />
            </div>

            <div className="profile-info">
              <h1 className="profile-name">{user.username}</h1>
              <p className="profile-email">
                <Mail size={16} />
                {user.email}
              </p>
              {user.rating !== undefined && (
                <div className="profile-rating">
                  <TrendingUp size={16} />
                  <span>Рейтинг: {user.rating.toFixed(1)}</span>
                </div>
              )}
            </div>
          </div>

          <button className="btn-logout" onClick={handleLogout}>
            <LogOut size={18} />
            Выйти
          </button>
        </div>

        {/* Growth Statistics Section */}
        {plants.length > 0 && (
          <motion.div
            className="growth-stats-section"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
          >
            <div className="section-header">
              <BarChart3 size={24} />
              <h2>Статистика роста</h2>
            </div>

            {statsLoading ? (
              <div className="loading-state">
                <span className="spinner-large"></span>
                <p>Загружаем статистику...</p>
              </div>
            ) : (
              <>
                <div className="stats-grid">
                  <div className="stat-box">
                    <div className="stat-icon-box" style={{ background: "#e8f5e9" }}>
                      <Sprout size={28} color="#2e7d32" />
                    </div>
                    <div className="stat-content">
                      <span className="stat-value">{growthStats.totalPlants}</span>
                      <span className="stat-label">Всего растений</span>
                    </div>
                  </div>

                  <div className="stat-box">
                    <div className="stat-icon-box" style={{ background: "#e3f2fd" }}>
                      <Ruler size={28} color="#1976d2" />
                    </div>
                    <div className="stat-content">
                      <span className="stat-value">
                        {growthStats.averageHeight > 0
                          ? `${growthStats.averageHeight.toFixed(1)} см`
                          : "—"}
                      </span>
                      <span className="stat-label">Средняя высота</span>
                    </div>
                  </div>

                  <div className="stat-box">
                    <div className="stat-icon-box" style={{ background: "#fff3e0" }}>
                      <TrendingUp size={28} color="#f57c00" />
                    </div>
                    <div className="stat-content">
                      <span className="stat-value">
                        {growthStats.maxHeight > 0 ? `${growthStats.maxHeight.toFixed(1)} см` : "—"}
                      </span>
                      <span className="stat-label">Макс. высота</span>
                    </div>
                  </div>

                  <div className="stat-box">
                    <div className="stat-icon-box" style={{ background: "#f3e5f5" }}>
                      <Calendar size={28} color="#7b1fa2" />
                    </div>
                    <div className="stat-content">
                      <span className="stat-value">{growthStats.totalEntries}</span>
                      <span className="stat-label">Записей в журнале</span>
                    </div>
                  </div>
                </div>

                {growthStats.topGrowers.length > 0 && (
                  <div className="top-growers">
                    <h3 className="subsection-title">🏆 Топ по росту</h3>
                    <div className="top-growers-list">
                      {growthStats.topGrowers.map((plant, index) => (
                        <motion.div
                          key={plant.id}
                          className="top-grower-item"
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.1 }}
                          onClick={() => navigate(`/plants/${plant.id}`)}
                        >
                          <div className="grower-rank">{index + 1}</div>
                          <div className="grower-info">
                            <span className="grower-name">{plant.name}</span>
                            <span className="grower-height">{plant.height.toFixed(1)} см</span>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </motion.div>
        )}

        {/* Achievements Section */}
        <motion.div
          className="achievements-section"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
        >
          <div className="section-header">
            <Award size={24} />
            <h2>Достижения</h2>
            <span className="achievement-count">{achievements.length}</span>
          </div>

          {loading ? (
            <div className="loading-state">
              <span className="spinner-large"></span>
            </div>
          ) : achievements.length > 0 ? (
            <div className="achievements-grid">
              {achievements.map((ach, index) => {
                const meta = achievementLabels[ach.achievementtype] || {
                  label: translateAchievement(formatAchievementLabel(ach.achievementtype)),
                  icon: "🏆",
                  color: "#757575",
                };

                return (
                  <motion.div
                    key={ach.id}
                    className="achievement-card"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.1, duration: 0.3 }}
                    whileHover={{ y: -5 }}
                    style={{ borderColor: meta.color }}
                  >
                    <div className="achievement-icon" style={{ background: meta.color }}>
                      {meta.icon}
                    </div>
                    <span className="achievement-label">{meta.label}</span>
                  </motion.div>
                );
              })}
            </div>
          ) : (
            <div className="empty-state">
              <Award size={48} strokeWidth={1.5} />
              <p>Пока нет достижений</p>
              <span>Начните добавлять растения и вести дневник!</span>
            </div>
          )}
        </motion.div>

        {/* Quick Stats */}
        <motion.div
          className="quick-stats"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.5 }}
        >
          <div className="stat-card" onClick={() => navigate("/plants")}>
            <div className="stat-icon">🌱</div>
            <div className="stat-info">
              <span className="stat-label">Мои растения</span>
              <span className="stat-arrow">→</span>
            </div>
          </div>

          <div className="stat-card" onClick={() => navigate("/groups")}>
            <div className="stat-icon">👥</div>
            <div className="stat-info">
              <span className="stat-label">Группы</span>
              <span className="stat-arrow">→</span>
            </div>
          </div>

          <div className="stat-card" onClick={() => navigate("/marketplace")}>
            <div className="stat-icon">🛒</div>
            <div className="stat-info">
              <span className="stat-label">Маркетплейс</span>
              <span className="stat-arrow">→</span>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
