package io.github.itmostudy.dbd.user;

import io.github.itmostudy.dbd.build.dto.BuildDto;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class UserDto {
    private Long id;
    private String username;
    private String email;
    private String password;
    private Set<UserRole> roles;
    private List<BuildDto> favoriteSurvivorBuilds;
    private List<BuildDto> favoriteKillerBuilds;
    private String createdAt;
    private String updatedAt;

    public static UserDto fromEntity(User user) {
        List<BuildDto> survivorBuildDtos = user.getFavoriteSurvivorBuilds().stream()
                .map(BuildDto::fromEntity)
                .collect(Collectors.toList());

        List<BuildDto> killerBuildDtos = user.getFavoriteKillerBuilds().stream()
                .map(BuildDto::fromEntity)
                .collect(Collectors.toList());

        return new UserDto(
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                user.getPassword(),
                user.getRoles(),
                survivorBuildDtos,
                killerBuildDtos,
                user.getCreatedAt(),
                user.getUpdatedAt());
    }
}
