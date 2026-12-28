CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(100),
  password VARCHAR(100),
  role VARCHAR(20),
  email VARCHAR(200),
  ssn VARCHAR(20)
);
-- "products" is the vulnerability catalog shown in the UI. price holds the CVSS score.
-- description is rendered as raw HTML in the UI (stored XSS sink), so it may contain markup.
CREATE TABLE products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(200),
  description VARCHAR(1000),
  price DECIMAL(10,2)
);
CREATE TABLE reviews (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT,
  author VARCHAR(100),
  body VARCHAR(2000)
);
INSERT INTO users (username, password, role, email, ssn) VALUES
  ('admin', 'admin123', 'ADMIN', 'admin@hotmess.test', '123-45-6789'),
  ('alice', 'password1', 'USER', 'alice@hotmess.test', '987-65-4321'),
  ('bob', 'qwerty', 'USER', 'bob@hotmess.test', '555-12-3456');
INSERT INTO products (name, description, price) VALUES
  ('Log4Shell', 'CVE-2021-44228 &middot; log4j-core 2.14.1 logs attacker-controlled input at <code>/api/util/log</code>.', 10.0),
  ('SQL Injection', 'CWE-89 &middot; String-built queries in <code>/api/auth/login</code>, <code>/api/products</code> and <code>/api/users/{id}</code>.', 9.8),
  ('OS Command Injection', 'CWE-78 &middot; <code>/api/util/ping</code> passes the host straight to <code>/bin/sh -c</code>.', 9.8),
  ('Insecure Deserialization', 'CWE-502 &middot; Java, XStream, SnakeYAML and fastjson endpoints with gadget chains on the classpath.', 9.8),
  ('Text4Shell', 'CVE-2022-42889 &middot; commons-text 1.9 interpolation at <code>/api/util/template</code>.', 9.8),
  ('SpEL Injection', 'CWE-917 &middot; <code>/api/util/calc</code> evaluates any Spring expression you send.', 9.8),
  ('Server-Side Request Forgery', 'CWE-918 &middot; <code>/api/util/fetch</code> requests any URL, including cloud metadata.', 8.6),
  ('XML External Entities', 'CWE-611 &middot; <code>/api/util/xml</code> parses DTDs and external entities.', 8.2),
  ('Path Traversal and Zip Slip', 'CWE-22 &middot; File read, upload and unzip endpoints trust user-supplied paths.', 7.5),
  ('Hardcoded Secrets', 'CWE-798 &middot; JWT secret, cloud keys and admin passwords in config and the JS bundle.', 7.5),
  ('Broken Access Control', 'CWE-639 / CWE-862 &middot; IDOR on user records and an unauthenticated admin delete.', 6.5),
  ('Stored and DOM XSS', 'CWE-79 &middot; Reviews, error messages and the URL fragment are rendered as raw HTML.', 6.1),
  ('Open Redirect', 'CWE-601 &middot; <code>/api/util/redirect</code> and the login <code>next</code> parameter.', 6.1),
  ('Weak Cryptography', 'CWE-327 &middot; Unsalted MD5 passwords, DES/ECB with a static key and predictable reset tokens.', 5.9),
  ('Regular Expression DoS', 'CWE-1333 &middot; Catastrophic backtracking in <code>/api/util/validate-email</code>.', 5.3);
