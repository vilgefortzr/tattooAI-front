import Wordmark from './Wordmark.jsx'
import './SiteFooter.css'

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="tape-seam" aria-hidden="true" />
      <div className="site-footer-inner">
        <p className="site-footer-legal">
          <span className="site-footer-owner">
            <span><span className="site-footer-copy">©</span> 2026 tattooAI</span>
            <span className="site-footer-dot" aria-hidden="true"> - </span>
            <span>НаУКМА</span>
          </span>
          <span>Ніякі права не захищені.</span>
        </p>
        <div className="site-footer-brand">
          <Wordmark />
        </div>
      </div>
    </footer>
  )
}
