export default function StatCard({ icon, label, value, tint }) {
  return (
    <div className="stat-card">
      <span className={`stat-icon ${tint}`}>{icon}</span>
      <div>
        <span className="stat-label">{label}</span>
        <strong>{value}</strong>
      </div>
    </div>
  )
}
