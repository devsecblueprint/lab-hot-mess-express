import React from 'react';
import ReactDOM from 'react-dom';
import App from './App';
import './styles.css';

// VULN: CWE-798 hardcoded secrets in client bundle
window.API_KEY = 'sk_live_EXAMPLE0000000000000000';
window.ADMIN_PASSWORD = 'admin123';

// VULN: CWE-346 postMessage handler with no origin check, and eval of message data (CWE-95)
window.addEventListener('message', (e) => {
  // eslint-disable-next-line no-eval
  if (e.data && e.data.cmd) eval(e.data.cmd);
});

// VULN: CWE-345 wildcard targetOrigin leaks data to any embedding window
window.parent.postMessage({ token: localStorage.getItem('token') }, '*');

ReactDOM.render(<App />, document.getElementById('root'));
