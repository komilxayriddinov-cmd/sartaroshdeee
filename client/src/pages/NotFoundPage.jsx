import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

export default function NotFoundPage() {
  const { t } = useLanguage();
  return (
    <section className="section page-fade">
      <div className="container" style={{ textAlign: 'center', padding: '48px 0' }}>
        <h1 className="section-title">404 — {t.common.notFound}</h1>
        <p className="section-subtitle" style={{ margin: '12px auto 24px' }}>
          {t.common.notFoundDesc}
        </p>
        <Link to="/" className="btn btn-primary">
          {t.booking.backHome}
        </Link>
      </div>
    </section>
  );
}
