import { useLanguage } from '../context/LanguageContext';

export default function StatusBadge({ status, type = 'barber' }) {
  const { t } = useLanguage();

  const label =
    type === 'barber'
      ? t.barber.status[status] || status
      : t.admin.status[status] || status;

  return (
    <span className={`status-badge status-${status}`}>
      <span className="status-dot" />
      {label}
    </span>
  );
}
