package com.garlicshop.billing.service;

import com.garlicshop.billing.dto.UserDtos.*;
import com.garlicshop.billing.entity.User;
import com.garlicshop.billing.exception.ApiException;
import com.garlicshop.billing.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class UserService {

    private final UserRepository repo;
    private final PasswordEncoder encoder;

    public UserService(UserRepository repo, PasswordEncoder encoder) {
        this.repo = repo;
        this.encoder = encoder;
    }

    @Transactional(readOnly = true)
    public List<UserResponse> list() {
        return repo.findAll().stream()
                .sorted((a, b) -> a.getUsername().compareToIgnoreCase(b.getUsername()))
                .map(this::toDto).toList();
    }

    public UserResponse create(UserCreateRequest req) {
        if (repo.existsByUsername(req.username())) {
            throw ApiException.conflict("Username already exists");
        }
        User u = User.builder()
                .name(req.name().trim())
                .username(req.username().trim().toLowerCase())
                .passwordHash(encoder.encode(req.password()))
                .role(req.role())
                .active(true)
                .mustChangePassword(true)
                .build();
        return toDto(repo.save(u));
    }

    public UserResponse update(Long id, UserUpdateRequest req) {
        User u = repo.findById(id).orElseThrow(() -> ApiException.notFound("User"));
        u.setName(req.name().trim());
        u.setRole(req.role());
        u.setActive(req.active());
        return toDto(u);
    }

    public void resetPassword(Long id, ResetPasswordRequest req) {
        User u = repo.findById(id).orElseThrow(() -> ApiException.notFound("User"));
        u.setPasswordHash(encoder.encode(req.newPassword()));
        u.setMustChangePassword(true);
    }

    public void deactivate(Long id) {
        User u = repo.findById(id).orElseThrow(() -> ApiException.notFound("User"));
        u.setActive(false);
    }

    private UserResponse toDto(User u) {
        return new UserResponse(u.getId(), u.getName(), u.getUsername(), u.getRole(), u.isActive(), u.isMustChangePassword());
    }
}
