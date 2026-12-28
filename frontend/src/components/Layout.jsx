import React from 'react';
import { Link, NavLink } from 'react-router-dom';

export function Header() {
  return (
    <>
      <div className="training-bar">
        <strong>Intentionally vulnerable.</strong> Hot Mess Express is a DevSec Blueprint training lab. Run it locally, never on a network, and never enter real data.
      </div>
      <header className="site-header">
        <div className="container">
          <Link to="/" className="brand">
            <img src="/img/logo-mark.svg" alt="" />
            <div>
              <div className="brand-name">Hot Mess <span>Express</span></div>
              <div className="brand-sub">
                <img src="/img/dsb-logo-light.svg" alt="" /> A DevSec Blueprint product
              </div>
            </div>
          </Link>
          <nav className="nav">
            <NavLink exact to="/">Vulnerabilities</NavLink>
            <NavLink to="/reviews">Field reports</NavLink>
            <NavLink to="/profile">Account</NavLink>
            <NavLink to="/login" className="btn small">Sign in</NavLink>
          </nav>
        </div>
      </header>
    </>
  );
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="brand-name" style={{ color: '#fff' }}>Hot Mess <span style={{ color: 'var(--flame)' }}>Express</span></div>
            <p style={{ maxWidth: 400 }}>
              A deliberately insecure Java and React application for practicing SAST, SCA, DAST and secrets
              scanning. Every flaw is on purpose.
            </p>
            <a className="dsb-lockup" href="https://devsecblueprint.com" target="_blank" rel="noopener noreferrer">
              <img src="/img/dsb-logo-dark.svg" alt="The DevSec Blueprint" /> A DevSec Blueprint product
            </a>
          </div>
          <div>
            <h4>Lab</h4>
            <Link to="/">Vulnerability catalog</Link>
            <Link to="/reviews">Field reports</Link>
            <Link to="/login">Sign in</Link>
            <Link to="/profile">Account</Link>
          </div>
          <div>
            <h4>Learn</h4>
            <a href="https://devsecblueprint.com" target="_blank" rel="noopener noreferrer">The DevSec Blueprint</a>
            <a href="https://owasp.org/www-project-top-ten/" target="_blank" rel="noopener noreferrer">OWASP Top 10</a>
            <a href="https://cwe.mitre.org/" target="_blank" rel="noopener noreferrer">CWE</a>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} The DevSec Blueprint. Hot Mess Express is a training application.</span>
          <span>Insecure by design. Do not deploy.</span>
        </div>
      </div>
    </footer>
  );
}
