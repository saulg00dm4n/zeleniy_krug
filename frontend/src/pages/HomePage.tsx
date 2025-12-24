import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Sprout, Users, ShoppingBag, TrendingUp, Award, Calendar } from "lucide-react";
import "../styles/HomePage.css";

export default function HomePage() {
  const navigate = useNavigate();

  const features = [
    {
      icon: <Sprout size={32} />,
      title: "Дневник растений",
      description: "Ведите записи о росте и развитии каждого растения"
    },
    {
      icon: <TrendingUp size={32} />,
      title: "Статистика роста",
      description: "Визуализируйте прогресс с помощью графиков и аналитики"
    },
    {
      icon: <Users size={32} />,
      title: "Сообщество",
      description: "Общайтесь с единомышленниками в тематических группах"
    },
    {
      icon: <ShoppingBag size={32} />,
      title: "Маркетплейс",
      description: "Покупайте и продавайте растения, семена и инвентарь"
    },
    {
      icon: <Award size={32} />,
      title: "Достижения",
      description: "Получайте награды за активность и успехи в садоводстве"
    },
    {
      icon: <Calendar size={32} />,
      title: "Планирование",
      description: "Отслеживайте даты посадки и сбора урожая"
    }
  ];

  return (
    <div className="home-page">
      {/* Hero Section */}
      <motion.section
        className="hero"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <div className="hero-content">
          <motion.h1
            className="hero-title"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.8 }}
          >
            Зелёный Круг
          </motion.h1>

          <motion.p
            className="hero-subtitle"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.8 }}
          >
            Ваш личный помощник в мире растений
          </motion.p>

          <motion.p
            className="hero-description"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.8 }}
          >
            Отслеживайте рост растений, делитесь опытом с сообществом и развивайте свой зелёный оазис
          </motion.p>

          <motion.div
            className="hero-buttons"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.8 }}
          >
            <button
              className="btn-primary"
              onClick={() => navigate("/register")}
            >
              Начать бесплатно
            </button>
            <button
              className="btn-secondary"
              onClick={() => navigate("/login")}
            >
              Войти
            </button>
          </motion.div>
        </div>

        <div className="hero-decoration">
          <div className="floating-icon icon-1">🌱</div>
          <div className="floating-icon icon-2">🌿</div>
          <div className="floating-icon icon-3">🍃</div>
          <div className="floating-icon icon-4">🌾</div>
        </div>
      </motion.section>

      {/* Features Section */}
      <section className="features">
        <motion.h2
          className="features-title"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          Всё необходимое для ухода за растениями
        </motion.h2>

        <div className="features-grid">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              className="feature-card"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
              whileHover={{ y: -8, transition: { duration: 0.3 } }}
            >
              <div className="feature-icon">{feature.icon}</div>
              <h3 className="feature-title">{feature.title}</h3>
              <p className="feature-description">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <motion.section
        className="cta"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
      >
        <h2 className="cta-title">Готовы начать?</h2>
        <p className="cta-description">
          Присоединяйтесь к тысячам садоводов, которые уже используют Зелёный Круг
        </p>
        <button
          className="btn-primary btn-large"
          onClick={() => navigate("/register")}
        >
          Создать аккаунт
        </button>
      </motion.section>
    </div>
  );
}
