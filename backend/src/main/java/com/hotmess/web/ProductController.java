package com.hotmess.web;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class ProductController {

    private final JdbcTemplate jdbc;

    public ProductController(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    // VULN: CWE-89 SQL injection (UNION-based): /api/products?q=' UNION SELECT id,username,password,0 FROM users--
    @GetMapping("/products")
    public List<Map<String, Object>> search(@RequestParam(defaultValue = "") String q) {
        return jdbc.queryForList("SELECT * FROM products WHERE name LIKE '%" + q + "%'");
    }

    // VULN: CWE-639 IDOR, no authentication or ownership check, returns SSN and password
    @GetMapping("/users/{id}")
    public Map<String, Object> user(@PathVariable String id) {
        return jdbc.queryForMap("SELECT * FROM users WHERE id = " + id);
    }

    // VULN: CWE-79 stored XSS (body stored unsanitized, rendered with dangerouslySetInnerHTML in the UI)
    // VULN: CWE-352 CSRF: no token, cookie auth, wildcard CORS with credentials
    @PostMapping("/reviews")
    public Map<String, String> addReview(@RequestBody Map<String, String> r) {
        jdbc.update("INSERT INTO reviews (product_id, author, body) VALUES (?,?,?)",
                Integer.parseInt(r.get("productId")), r.get("author"), r.get("body"));
        return Map.of("status", "ok");
    }

    @GetMapping("/reviews")
    public List<Map<String, Object>> reviews() {
        return jdbc.queryForList("SELECT * FROM reviews");
    }

    // VULN: CWE-306 admin endpoint with no authz check; CWE-862 missing authorization
    @DeleteMapping("/admin/users/{id}")
    public Map<String, String> deleteUser(@PathVariable int id) {
        jdbc.update("DELETE FROM users WHERE id = ?", id);
        return Map.of("deleted", String.valueOf(id));
    }
}
