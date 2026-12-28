import React, { useState } from 'react';
import $ from 'jquery';
import moment from 'moment';
import { getUser, mergeSettings, renderTemplate } from '../api';

export default function Profile() {
  const [id, setId] = useState(1);
  const [user, setUser] = useState(null);
  const [settings, setSettings] = useState('{"theme":"light"}');
  const [tpl, setTpl] = useState('Hello <%= name %>');

  const stored = JSON.parse(localStorage.getItem('user') || '{}');

  return (
    <div className="page">
      <div className="container">
        <h1 className="page-title">Your account</h1>
        <p className="page-lead">
          {stored.USERNAME ? <>Signed in as <b>{stored.USERNAME}</b>. Last seen {moment().format('LLL')}.</> : 'You are not signed in. Most of this page works anyway.'}
        </p>

        <div className="two-col">
          <div className="panel">
            <h3>Account lookup <span className="cwe">CWE-639</span></h3>
            <p className="hint">Enter any account number. The API returns the full record, password and SSN included, with no ownership check.</p>
            {/* VULN: CWE-639 IDOR: any user id can be requested */}
            <div className="row">
              <input className="input" type="number" value={id} onChange={(e) => setId(e.target.value)} />
              <button className="btn dark" onClick={() => getUser(id).then((r) => setUser(r.data))}>Load</button>
            </div>
            <pre className="json">{user ? JSON.stringify(user, null, 2) : '// no record loaded'}</pre>
          </div>

          <div>
            <div className="panel" style={{ marginBottom: 24 }}>
              <h3>Preferences <span className="cwe">CWE-1321</span></h3>
              {/* VULN: prototype pollution via lodash.merge on attacker-controlled JSON */}
              <div className="field">
                <label htmlFor="settings">Settings (JSON, deep-merged with lodash 4.17.15)</label>
                <textarea id="settings" className="input" value={settings} onChange={(e) => setSettings(e.target.value)} />
              </div>
              <button className="btn" onClick={() => console.log(mergeSettings(settings))}>Save preferences</button>
            </div>

            <div className="panel">
              <h3>Message template <span className="cwe">CWE-94</span></h3>
              {/* VULN: CWE-94 template injection via lodash.template */}
              <div className="field">
                <label htmlFor="tpl">Template (compiled with _.template and injected with jQuery .html())</label>
                <input id="tpl" className="input" value={tpl} onChange={(e) => setTpl(e.target.value)} />
              </div>
              <button className="btn dark" onClick={() => $('#out').html(renderTemplate(tpl, { name: stored.USERNAME }))}>Preview</button>
              <div id="out" className="output" />

              <div className="links">
                {/* VULN: CWE-79 javascript: URL from user-controlled data */}
                <a href={stored.EMAIL ? 'mailto:' + stored.EMAIL : window.location.hash.slice(1)}>Contact support</a>
                {/* VULN: CWE-1022 target=_blank without rel=noopener */}
                <a href="https://example.com" target="_blank">Partner portal</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
