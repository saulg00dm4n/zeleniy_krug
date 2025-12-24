import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, FileText, DollarSign, Package } from "lucide-react";
import { createAd } from "../api/marketplace";
import Card from "../components/Card";
import Button from "../components/Button";
import Input from "../components/Input";
import "../styles/NewAdPage.css";

export default function NewAdPage() {
  const nav = useNavigate();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [error, setError] = useState(null);
  const [creating, setCreating] = useState(false);

  async function onCreate(e) {
    e.preventDefault();
    if (!title.trim() || !description.trim() || !price) return;

    setError(null);
    setCreating(true);

    try {
      await createAd({
        title: title.trim(),
        description: description.trim(),
        price: Number(price),
      });
      nav("/marketplace");
    } catch (e2) {
      setError(e2.message);
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="new-ad-page">
      <Link to="/marketplace" className="back-link">
        <ArrowLeft size={20} />
        Назад к объявлениям
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Card animate={false}>
          <div className="ad-form-container">
            <div className="form-header">
              <div className="form-icon">
                <Package size={32} />
              </div>
              <h1 className="form-title">Создать объявление</h1>
              <p className="form-subtitle">
                Заполните информацию о товаре для публикации
              </p>
            </div>

            <form onSubmit={onCreate} className="ad-form">
              <div className="form-field">
                <label className="field-label">Название товара</label>
                <Input
                  placeholder="Например: Семена томатов Черри"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  icon={FileText}
                  required
                />
              </div>

              <div className="form-field">
                <label className="field-label">Описание</label>
                <div className="textarea-wrapper">
                  <FileText size={20} className="textarea-icon" />
                  <textarea
                    placeholder="Опишите товар: сорт, количество, условия доставки..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={6}
                    className="ad-textarea"
                    required
                  />
                </div>
              </div>

              <div className="form-field">
                <label className="field-label">Цена (₽)</label>
                <Input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  icon={DollarSign}
                  required
                />
              </div>

              {error && (
                <motion.div
                  className="error-message"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                >
                  ⚠️ {error}
                </motion.div>
              )}

              <Button
                type="submit"
                loading={creating}
                disabled={creating}
                style={{ width: "100%" }}
              >
                {creating ? "Публикуем..." : "Опубликовать объявление"}
              </Button>
            </form>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}
