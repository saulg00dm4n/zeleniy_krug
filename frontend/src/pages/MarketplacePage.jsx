import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Plus, ShoppingBag, Loader, Package, ShoppingCart } from "lucide-react";
import { listAds } from "../api/marketplace";
import Card from "../components/Card";
import Button from "../components/Button";
import "../styles/MarketplacePage.css";

export default function MarketplacePage() {
  const [ads, setAds] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    listAds()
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
      <div className="marketplace-page">
        <div className="loading-state">
          <Loader size={48} className="spinner-icon" />
          <p>Загружаем объявления...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="marketplace-page">
        <div className="error-state">
          <span className="error-icon">⚠️</span>
          <h2>Ошибка загрузки</h2>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="marketplace-page">
      {/* Header */}
      <motion.div
        className="marketplace-header"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="header-content">
          <div className="header-text">
            <h1 className="page-title">Маркетплейс</h1>
            <p className="page-subtitle">
              Покупайте и продавайте растения, семена и садовый инвентарь
            </p>
          </div>
          <div className="header-actions">
            <Link to="/marketplace/mine">
              <Button variant="secondary">
                <Package size={20} />
                Мои объявления
              </Button>
            </Link>
            <Link to="/marketplace/new">
              <Button>
                <Plus size={20} />
                Создать объявление
              </Button>
            </Link>
          </div>
        </div>

        {ads.length > 0 && (
          <div className="stats-bar">
            <div className="stat-item">
              <ShoppingBag size={20} />
              <span className="stat-value">{ads.length}</span>
              <span className="stat-label">
                {ads.length === 1 ? "объявление" : "объявлений"}
              </span>
            </div>
          </div>
        )}
      </motion.div>

      {/* Ads Grid */}
      {ads.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <Card animate={false}>
            <div className="empty-state">
              <div className="empty-icon">🛒</div>
              <h3 className="empty-title">Объявлений пока нет</h3>
              <p className="empty-description">
                Станьте первым продавцом на нашем маркетплейсе!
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
          className="ads-grid"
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
                <div className="ad-card">
                  {/* Product Image */}
                  <div className="ad-image">
                    <div className="product-emoji">🌱</div>
                    {ad.status === "active" && (
                      <div className="status-badge active">Активно</div>
                    )}
                  </div>

                  {/* Product Info */}
                  <div className="ad-content">
                    <h3 className="ad-title">{ad.title}</h3>
                    <p className="ad-description">
                      {ad.description.length > 80
                        ? ad.description.slice(0, 80) + "..."
                        : ad.description}
                    </p>
                  </div>

                  {/* Price & Buy Button */}
                  <div className="ad-footer">
                    <div className="ad-price">
                      <span className="price-value">{ad.price}</span>
                      <span className="price-currency">₽</span>
                    </div>
                    <Button
                      className="buy-button"
                      onClick={(e) => {
                        e.preventDefault();
                        // Декоративная кнопка без функционала
                      }}
                    >
                      <ShoppingCart size={18} />
                      Купить
                    </Button>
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
