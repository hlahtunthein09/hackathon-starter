export default function Loading() {
  return <section className="content-loading" aria-busy="true" aria-label="Loading page">
    <h1>Loading updates</h1><p className="muted">Getting the latest from your campus.</p>
    <div className="loading-card" aria-hidden="true"><div className="loading-line short"/><div className="loading-line"/><div className="loading-line"/></div>
    <div className="loading-card" aria-hidden="true"><div className="loading-line short"/><div className="loading-line"/><div className="loading-line"/></div>
  </section>;
}
