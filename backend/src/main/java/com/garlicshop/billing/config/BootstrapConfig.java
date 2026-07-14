package com.garlicshop.billing.config;

import com.garlicshop.billing.entity.Role;
import com.garlicshop.billing.entity.User;
import com.garlicshop.billing.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;

/**
 * Ensures the seeded admin user (see V2__seed.sql) has a valid BCrypt password hash
 * on first startup. The seed inserts a placeholder — we rewrite it to a real BCrypt
 * hash of "admin123" here, so we don't need to compute a hash at SQL-write time.
 */
@Configuration
public class BootstrapConfig {

    private static final Logger log = LoggerFactory.getLogger(BootstrapConfig.class);
    private static final String DEFAULT_ADMIN_PASSWORD = "admin123";

    @Bean
    public CommandLineRunner ensureAdminUser(UserRepository users, PasswordEncoder encoder) {
        return args -> ensureAdmin(users, encoder);
    }

    @Transactional
    protected void ensureAdmin(UserRepository users, PasswordEncoder encoder) {
        User admin = users.findByUsername("admin").orElse(null);
        if (admin == null) {
            admin = User.builder()
                    .name("Administrator")
                    .username("admin")
                    .passwordHash(encoder.encode(DEFAULT_ADMIN_PASSWORD))
                    .role(Role.ADMIN)
                    .active(true)
                    .mustChangePassword(true)
                    .build();
            users.save(admin);
            log.warn("Created default admin user. Username=admin Password={}", DEFAULT_ADMIN_PASSWORD);
            return;
        }
        // If the placeholder hash from the seed is still in place (or any invalid hash), rewrite.
        String hash = admin.getPasswordHash();
        boolean invalid = hash == null || hash.isBlank() || !hash.startsWith("$2");
        boolean isPlaceholder = false;
        if (!invalid) {
            try {
                boolean matches = encoder.matches(DEFAULT_ADMIN_PASSWORD, hash);
                // If the seed's placeholder hash happens to not match "admin123", we know it's a placeholder from seed.
                // Only rewrite if the placeholder is still in place AND user must change password.
                isPlaceholder = !matches && admin.isMustChangePassword();
            } catch (Exception ex) {
                invalid = true;
            }
        }
        if (invalid || isPlaceholder) {
            admin.setPasswordHash(encoder.encode(DEFAULT_ADMIN_PASSWORD));
            admin.setMustChangePassword(true);
            users.save(admin);
            log.warn("Reset admin password to default. Username=admin Password={}", DEFAULT_ADMIN_PASSWORD);
        }
    }
}
