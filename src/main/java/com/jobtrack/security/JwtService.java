
package com.jobtrack.security;

import com.jobtrack.entity.User;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Date;

@Service
public class JwtService {

    private final SecretKey secretKey;

    public JwtService(
            @Value("${security.jwt.secret}") String secret
    ) {
        byte[] bytes = Decoders.BASE64.decode(secret);

        if (bytes.length < 32) {
            throw new IllegalArgumentException(
                    "JWT secret must be at least 32 bytes"
            );
        }

        this.secretKey = Keys.hmacShaKeyFor(bytes);
    }

    public String generateToken(User user) {

        Instant now = Instant.now();

        return Jwts.builder()
                .issuer("jobtrack")
                .subject(user.getId().toString())
                .issuedAt(Date.from(now))
                .expiration(Date.from(
                        now.plus(8, ChronoUnit.HOURS)
                ))
                .signWith(secretKey, Jwts.SIG.HS256)
                .compact();
    }

    public Long extractUserId(String token) {

        Claims claims = Jwts.parser()
                .verifyWith(secretKey)
                .requireIssuer("jobtrack")
                .build()
                .parseSignedClaims(token)
                .getPayload();

        String subject = claims.getSubject();

        if (subject == null || subject.isBlank()) {
            throw new JwtException("Missing token subject");
        }

        try {
            return Long.parseLong(subject);
        } catch (NumberFormatException e) {
            throw new JwtException("Invalid token subject", e);
        }
    }
}
