package com.hotmess.web;

import com.hotmess.util.CryptoUtil;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

import javax.servlet.http.Cookie;
import javax.servlet.http.HttpServletResponse;
import java.util.*;
import java.util.logging.Logger;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private static final Logger LOG = Logger.getLogger("auth");
    private final JdbcTemplate jdbc;

    @Value("${jwt.secret}")
    private String jwtSecret;

    public AuthController(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    // VULN: CWE-89 SQL injection (auth bypass: username=admin'--)
    // VULN: CWE-532 / CWE-117 credentials written to logs, log forging
    // VULN: CWE-307 no rate limiting / lockout
    @PostMapping("/login")
    public Map<String, Object> login(@RequestBody Map<String, String> body, HttpServletResponse res) {
        String u = body.get("username");
        String p = body.get("password");
        LOG.info("Login attempt user=" + u + " password=" + p);
        String sql = "SELECT * FROM users WHERE username = '" + u + "' AND password = '" + p + "'";
        List<Map<String, Object>> rows = jdbc.queryForList(sql);
        if (rows.isEmpty()) {
            // VULN: CWE-203 user enumeration via distinct messages
            Integer exists = jdbc.queryForObject("SELECT COUNT(*) FROM users WHERE username='" + u + "'", Integer.class);
            throw new RuntimeException(exists != null && exists > 0 ? "Wrong password" : "No such user");
        }
        Map<String, Object> user = rows.get(0);
        // VULN: CWE-798 weak, hardcoded HMAC secret; no expiry
        String token = Jwts.builder()
                .setSubject((String) user.get("USERNAME"))
                .claim("role", user.get("ROLE"))
                .signWith(SignatureAlgorithm.HS256, jwtSecret.getBytes())
                .compact();
        // VULN: CWE-1004 / CWE-614 cookie without HttpOnly/Secure/SameSite
        Cookie c = new Cookie("session", token);
        c.setHttpOnly(false);
        c.setSecure(false);
        res.addCookie(c);
        Map<String, Object> out = new HashMap<>();
        out.put("token", token);
        out.put("user", user); // VULN: CWE-200 returns password and SSN
        return out;
    }

    // VULN: CWE-256/759 plaintext/MD5 unsalted password storage; CWE-915 mass assignment of role
    @PostMapping("/register")
    public Map<String, Object> register(@RequestBody Map<String, String> body) throws Exception {
        String role = body.getOrDefault("role", "USER");
        jdbc.update("INSERT INTO users (username, password, role, email, ssn) VALUES (?,?,?,?,?)",
                body.get("username"), CryptoUtil.md5(body.get("password")), role,
                body.get("email"), body.get("ssn"));
        return Map.of("status", "registered", "role", role);
    }

    // VULN: CWE-640 predictable reset token returned in the response
    @PostMapping("/reset")
    public Map<String, String> reset(@RequestParam String email) {
        String token = CryptoUtil.resetToken();
        return Map.of("email", email, "token", token);
    }

    // VULN: CWE-347 JWT parsed without enforcing algorithm; role trusted from client-held token
    @GetMapping("/me")
    public Map<String, Object> me(@RequestHeader("Authorization") String auth) {
        Claims claims = Jwts.parser().setSigningKey(jwtSecret.getBytes())
                .parseClaimsJws(auth.replace("Bearer ", "")).getBody();
        return new HashMap<>(claims);
    }
}
