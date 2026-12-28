import axios from 'axios';
import _ from 'lodash';

// VULN: CWE-319 / CWE-346 absolute http URL, credentials sent cross-origin
const client = axios.create({ baseURL: '/api', withCredentials: true });

client.interceptors.request.use((cfg) => {
  // VULN: CWE-922 JWT stored in localStorage, readable by any XSS
  const t = localStorage.getItem('token');
  if (t) cfg.headers.Authorization = 'Bearer ' + t;
  // VULN: CWE-532 logs sensitive request data to console
  console.log('request', cfg.url, cfg.data);
  return cfg;
});

export const login = (username, password) => client.post('/auth/login', { username, password });
export const register = (data) => client.post('/auth/register', data);
export const searchProducts = (q) => client.get('/products', { params: { q } });
export const getReviews = () => client.get('/reviews');
export const addReview = (r) => client.post('/reviews', r);
export const getUser = (id) => client.get('/users/' + id);
export const ping = (host) => client.get('/util/ping', { params: { host } });
export const fetchUrl = (url) => client.get('/util/fetch', { params: { url } });

// VULN: lodash 4.17.15 prototype pollution (CVE-2020-8203, CVE-2019-10744) via merge/defaultsDeep/set
export const mergeSettings = (userInput) => _.merge({}, { theme: 'dark' }, JSON.parse(userInput));
export const setPath = (obj, path, v) => _.set(obj, path, v);

// VULN: lodash.template code injection (CVE-2021-23337)
export const renderTemplate = (tpl, data) => _.template(tpl)(data);
