import React, { useState } from 'react';
import { login } from '../api';

export default function Login() {
  const [u, setU] = useState('');
  const [p, setP] = useState('');
  const [err, setErr] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await login(u, p);
      localStorage.setItem('token', data.token);
      // VULN: CWE-312 plaintext password and PII in localStorage
      localStorage.setItem('user', JSON.stringify(data.user));
      localStorage.setItem('lastPassword', p);
      // VULN: CWE-601 client-side open redirect: /login?next=https://evil.example
      const next = new URLSearchParams(window.location.search).get('next');
      window.location.href = next || '/';
    } catch (ex) {
      // VULN: CWE-79 server error text injected as HTML
      setErr(ex.response ? ex.response.data : String(ex));
    }
  };

  return (
    <div className="auth">
      <div className="auth-art">
        <img src="/img/logo-mark.svg" alt="" style={{ width: 64 }} />
        <h2>Welcome back, attacker.</h2>
        <p>This sign-in form builds its SQL query from whatever you type, logs your password and tells you which usernames exist. Use a demo account, or find a way in without one.</p>
        <img src="/img/hero.svg" alt="" style={{ maxWidth: 420 }} />
      </div>
      <div className="auth-form">
        <form className="panel" onSubmit={submit}>
          <h2>Sign in</h2>
          <p className="page-lead" style={{ marginBottom: 24 }}>Use a demo account or your best payload. <span className="cwe">CWE-89</span></p>
          <div className="field">
            <label htmlFor="u">Username</label>
            <input id="u" className="input" value={u} onChange={(e) => setU(e.target.value)} placeholder="alice, or admin'--" />
          </div>
          <div className="field">
            <label htmlFor="p">Password</label>
            {/* VULN: CWE-549 password field not masked, autocomplete on */}
            <input id="p" className="input" value={p} onChange={(e) => setP(e.target.value)} placeholder="••••••••" type="text" autoComplete="on" />
          </div>
          <button className="btn" style={{ width: '100%' }}>Sign in</button>
          <div className="error" dangerouslySetInnerHTML={{ __html: err }} />
          <div className="creds">Demo accounts: <b>alice / password1</b>, <b>bob / qwerty</b>. The password field is unmasked on purpose (CWE-549).</div>
        </form>
      </div>
    </div>
  );
}
