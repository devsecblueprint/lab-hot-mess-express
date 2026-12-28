import React, { useEffect, useState } from 'react';
import marked from 'marked';
import { getReviews, addReview } from '../api';

export default function Reviews() {
  const [list, setList] = useState([]);
  const [body, setBody] = useState('');

  const load = () => getReviews().then((r) => setList(r.data));
  useEffect(() => { load(); }, []);

  const submit = async () => {
    await addReview({ productId: 1, author: localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')).USERNAME : 'anon', body });
    setBody('');
    load();
  };

  return (
    <div className="page">
      <div className="container">
        <h1 className="page-title">Field reports</h1>
        <p className="page-lead">Share what you broke. Reports are stored as-is and rendered as raw Markdown and HTML, with no CSRF token. <span className="cwe">CWE-79</span><span className="cwe">CWE-352</span></p>
        <div className="two-col">
          <div className="panel">
            <h3>File a report</h3>
            <div className="field">
              <label htmlFor="review">What did you find?</label>
              <textarea id="review" className="input" value={body} onChange={(e) => setBody(e.target.value)} placeholder="Found SQL injection in the catalog search with a single quote..." />
              <span className="hint">Posting as {localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')).USERNAME : 'guest'}</span>
            </div>
            <button className="btn" onClick={submit}>Submit report</button>
          </div>
          <div className="panel">
            <h3>Latest reports</h3>
            {list.length === 0 && <p className="hint">No reports yet. Go break something.</p>}
            {list.map((r) => (
              <div className="review" key={r.ID}>
                <div className="avatar">{String(r.AUTHOR || '?').charAt(0)}</div>
                <div className="body">
                  <b>{r.AUTHOR}</b>
                                    {/* VULN: CWE-79 stored XSS. marked@0.3.5 does not sanitize by default (also has known ReDoS/XSS CVEs). */}
                  <div dangerouslySetInnerHTML={{ __html: marked(r.BODY) }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
