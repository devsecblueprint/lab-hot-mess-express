import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { searchProducts } from '../api';

// The catalog reuses the products table: NAME = vulnerability, DESCRIPTION = details (raw HTML), PRICE = CVSS score.
const severity = (score) => {
  const n = Number(score);
  if (isNaN(n)) return 'unknown';
  if (n >= 9) return 'critical';
  if (n >= 7) return 'high';
  return 'medium';
};

export default function Products() {
  const [q, setQ] = useState('');
  const [rows, setRows] = useState([]);

  useEffect(() => {
    searchProducts(q).then((r) => setRows(r.data)).catch(() => setRows([]));
  }, [q]);

  // VULN: CWE-79 DOM XSS: URL fragment written straight into innerHTML
  useEffect(() => {
    const el = document.getElementById('banner');
    if (el) el.innerHTML = decodeURIComponent(window.location.hash.slice(1));
  }, []);

  return (
    <>
      <div id="banner" />

      <section className="hero">
        <div className="container">
          <div>
            <span className="eyebrow">Insecure by design</span>
            <h1>The most vulnerable app you'll ever <span>love to break</span>.</h1>
            <p>
              Hot Mess Express is a deliberately broken Java and React application, packed with real CVEs and
              classic code flaws. Point your SAST, SCA, DAST and secrets scanners at it and see what they catch.
            </p>
            <div className="hero-actions">
              <a href="#catalog" className="btn">Explore the vulnerabilities</a>
              <Link to="/login" className="btn secondary">Start hacking</Link>
            </div>
            <div className="hero-stats">
              <div><b>40+</b><span>CWEs planted</span></div>
              <div><b>23</b><span>Vulnerable packages</span></div>
              <div><b>0</b><span>Security controls</span></div>
            </div>
          </div>
          <img src="/img/hero.svg" alt="Scanner output listing critical findings in Hot Mess Express" />
        </div>
      </section>

      <section className="section" id="catalog">
        <div className="container">
          <div className="section-head">
            <div>
              <h2>Vulnerability catalog</h2>
              <p>Every finding below is live in this build. The search box is one of them.</p>
            </div>
            <div className="search">
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search, or try a single quote" />
              <span className="btn small dark">Search</span>
            </div>
          </div>

          {rows.length === 0 ? (
            <div className="empty">No matches. Or your payload broke the query, which is also a finding.</div>
          ) : (
            <div className="grid">
              {rows.map((r, i) => (
                <article className={`card sev-${severity(r.PRICE)}`} key={i}>
                  <div className="card-body">
                    <span className="sev-badge">{severity(r.PRICE)}</span>
                    <h3>{r.NAME}</h3>
                    {/* VULN: CWE-79 catalog description rendered as raw HTML */}
                    <div className="desc" dangerouslySetInnerHTML={{ __html: r.DESCRIPTION }} />
                    <div className="card-foot">
                      <span className="cvss"><small>CVSS</small>{isNaN(Number(r.PRICE)) ? r.PRICE : Number(r.PRICE).toFixed(1)}</span>
                      <Link to="/reviews" className="btn small dark">Report it</Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container two-col">
          <div>
            <h2 style={{ fontSize: 32 }}>Bring your scanner</h2>
            <p className="page-lead">
              The dependencies are pinned to known-bad versions and the code is full of textbook sinks. Run your tools
              against the repo and compare what each one finds and misses.
            </p>
          </div>
          <div className="terminal">
            <div><span className="c"># software composition analysis</span></div>
            <div><span className="p">$</span> trivy fs .</div>
            <div><span className="p">$</span> npm audit --prefix frontend</div>
            <div><span className="c"># static analysis</span></div>
            <div><span className="p">$</span> semgrep --config auto .</div>
            <div><span className="c"># secrets</span></div>
            <div><span className="p">$</span> gitleaks detect --no-git -s .</div>
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container features">
          <div className="feature">
            <div className="icon">📦</div>
            <h3>Real CVEs, pinned on purpose</h3>
            <p>Log4Shell, Text4Shell, fastjson, commons-collections, lodash, axios and more, all at exploitable versions.</p>
          </div>
          <div className="feature">
            <div className="icon">🧨</div>
            <h3>Textbook code flaws</h3>
            <p>Injection, deserialization, SSRF, XXE, broken access control, weak crypto and XSS in both tiers.</p>
          </div>
          <div className="feature">
            <div className="icon">🛡️</div>
            <h3>Learn to fix it with DSB</h3>
            <p>
              Break it here, then learn to build secure pipelines with{' '}
              <a href="https://devsecblueprint.com" target="_blank" rel="noopener noreferrer">The DevSec Blueprint</a>.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
