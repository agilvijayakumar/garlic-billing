package com.garlicshop.billing.dto;

import com.garlicshop.billing.entity.Role;
import jakarta.validation.constraints.*;

public class UserDtos {
    public record UserCreateRequest(
            @NotBlank @Size(max = 120) String name,
            @NotBlank @Size(max = 60) String username,
            @NotBlank @Size(min = 6, max = 60) String password,
            @NotNull Role role
    ) {}

    public record UserUpdateRequest(
            @NotBlank @Size(max = 120) String name,
            @NotNull Role role,
            @NotNull Boolean active
    ) {}

    public record ResetPasswordRequest(
            @NotBlank @Size(min = 6, max = 60) String newPassword
    ) {}

    public record UserResponse(
            Long id, String name, String username, Role role, boolean active, boolean mustChangePassword
    ) {}
}
