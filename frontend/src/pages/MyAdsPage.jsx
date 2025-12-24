import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Plus, Package, Loader } from "lucide-react";
import { listMyAds } from "../api/marketplace";
import Card from "../components/Card";
import Button from "../components/Button";
import "../styles/MyAdsPage.css";

export default function MyAdsPage() {
  const [ads, setAds] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    listMyAds()
      .then((data) => {
        setAds(data);
        setLoading(false);
      })
      .catch((e) => {
        setError(e.message);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="my-ads-page">
        <div className="loading-state">
          <Loader size={48} className="spinner-icon" />
          <p>Загружаем ваши объявления...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="my-ads-page">
        <div className="error-state">
          <span className="error-icon">⚠️</span>
          <h2>Ошибка загрузки</h2>
          <p>{error}</p>
          <Link to="/marketplace">
            <Button>Вернуться к маркетплейсу</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="my-ads-page">
      <Link to="/marketplace" className="back-link">
        <ArrowLeft size={20} />
        Назад к маркетплейсу
      </Link>

      <motion.div
        className="page-header"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="header-text">
          <h1 className="page-title">Мои объявления</h1>
          <p className="page-subtitle">Управляйте своими товарами</p>
        </div>
        <Link to="/marketplace/new">
          <Button>
            <Plus size={20} />
            Создать объявление
          </Button>
        </Link>
      </motion.div>

      {ads.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <Card animate={false}>
            <div className="empty-state">
              <div className="empty-icon">📦</div>
              <h3 className="empty-title">У вас пока нет объявлений</h3>
              <p className="empty-description">
                Создайте первое объявление, чтобы начать продавать
              </p>
              <Link to="/marketplace/new">
                <Button>
                  <Plus size={20} />
                  Создать объявление
                </Button>
              </Link>
            </div>
          </Card>
        </motion.div>
      ) : (
        <motion.div
          className="my-ads-list"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          {ads.map((ad, index) => (
            <motion.div
              key={ad.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05, duration: 0.4 }}
            >
              <Card>
                <div className="my-ad-card">
                  <div className="ad-icon">
                    <Package size={32} />
                  </div>

                  <div className="ad-content">
                    <div className="ad-header">
                      <h3 className="ad-title">{ad.title}</h3>
                      <div
                        className={`status-badge ${
                          ad.status === "active" ? "active" : "inactive"
                        }`}
                      >
                        {ad.status === "active" ? "Активно" : "Неактивно"}
                      </div>
                    </div>

                    <p className="ad-description">{ad.description}</p>

                    <div className="ad-footer">
                      <div className="ad-price">
                        <span className="price-value">{ad.price}</span>
                        <span className="price-currency">₽</span>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
}
