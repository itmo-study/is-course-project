package io.github.itmostudy.dbd.user;

import io.github.itmostudy.dbd.build.dto.KillerBuildDto;
import io.github.itmostudy.dbd.build.dto.SurvivorBuildDto;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.ArrayList;
import java.util.Date;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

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
    private List<SurvivorBuildDto> favoriteSurvivorBuilds;
    private List<KillerBuildDto> favoriteKillerBuilds;
    private String createdAt;
    private String updatedAt;

    public static UserDto fromEntity(User user) {
        List<SurvivorBuildDto> survivorBuildDtos = user.getFavoriteSurvivorBuilds().stream()
                .map(SurvivorBuildDto::fromEntity)
                .collect(Collectors.toList());

        List<KillerBuildDto> killerBuildDtos = user.getFavoriteKillerBuilds().stream()
                .map(KillerBuildDto::fromEntity)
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
                user.getUpdatedAt()
        );
    }

    public User toEntity() {
        User user = new User();
        user.setId(this.id);
        user.setUsername(this.username);
        user.setEmail(this.email);
        user.setPassword(this.password);
        user.setRoles(this.roles);
        if (this.favoriteSurvivorBuilds != null) {
            user.setFavoriteSurvivorBuilds(
                    this.favoriteSurvivorBuilds.stream()
                            .map(SurvivorBuildDto::toEntity)
                            .collect(Collectors.toList())
            );
        } else {
            user.setFavoriteSurvivorBuilds(new ArrayList<>());
        }
        if (this.favoriteKillerBuilds != null) {
            user.setFavoriteKillerBuilds(
                    this.favoriteKillerBuilds.stream()
                            .map(KillerBuildDto::toEntity)
                            .collect(Collectors.toList())
            );
        } else {
            user.setFavoriteKillerBuilds(new ArrayList<>());
        }
        user.setCreatedAt(this.createdAt != null ? this.createdAt : new Date().toString());
        user.setUpdatedAt(this.updatedAt != null ? this.updatedAt : new Date().toString());
        return user;
    }
}
