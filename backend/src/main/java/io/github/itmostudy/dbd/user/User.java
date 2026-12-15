package io.github.itmostudy.dbd.user;

import io.github.itmostudy.dbd.build.model.KillerBuild;
import io.github.itmostudy.dbd.build.model.SurvivorBuild;
import io.github.itmostudy.dbd.build.rating.UserKillerBuildRating;
import io.github.itmostudy.dbd.build.rating.UserSurvivorBuildRating;
import io.github.itmostudy.dbd.common.persistence.TimestampedEntity;
import io.github.itmostudy.dbd.match.KillerMatch;
import io.github.itmostudy.dbd.match.SurvivorMatch;
import io.github.itmostudy.dbd.tag.KillerBuildTag;
import io.github.itmostudy.dbd.tag.SurvivorBuildTag;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.ArrayList;
import java.util.Date;
import java.util.List;
import java.util.Set;

@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
@Entity
@Table(name = "users")
public class User extends TimestampedEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private long id;

    @Column(nullable = false)
    private String username;

    @Column() // nullable = false
    private String email;

    @Column(nullable = false)
    private String password;

    @ElementCollection(targetClass = UserRole.class, fetch = FetchType.EAGER)
    @CollectionTable(name = "user_role", joinColumns = @JoinColumn(name = "user_id"))
    @Enumerated(EnumType.STRING)
    private Set<UserRole> roles;

    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(
            name = "user_favorite_survivor_build",
            joinColumns = @JoinColumn(name = "user_id"),
            inverseJoinColumns = @JoinColumn(name = "survivor_build_id")
    )
    List<SurvivorBuild> favoriteSurvivorBuilds = new ArrayList<>();

    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(
            name = "user_favorite_killer_build",
            joinColumns = @JoinColumn(name = "user_id"),
            inverseJoinColumns = @JoinColumn(name = "killer_build_id")
    )
    List<KillerBuild> favoriteKillerBuilds = new ArrayList<>();

    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL)
    private List<UserSurvivorBuildRating> survivorBuildRatings = new ArrayList<>();

    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL)
    private List<UserKillerBuildRating> killerBuildRatings = new ArrayList<>();

    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL)
    private List<SurvivorMatch> survivorMatches = new ArrayList<>();

    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL)
    private List<KillerMatch> killerMatches = new ArrayList<>();

    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL)
    private List<SurvivorBuildTag> survivorBuildTags = new ArrayList<>();

    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL)
    private List<KillerBuildTag> killerBuildTags = new ArrayList<>();

    @PrePersist
    protected void onCreate() {
        this.setCreatedAt(new Date().toString());
        this.setUpdatedAt(new Date().toString());
    }

    @PreUpdate
    protected void onUpdate() {
        this.setUpdatedAt(new Date().toString());
    }

    // вспомогательные (не касаются сущности напрямую)

    // учитывают и обратную связь в SurvivorBuild
    public void addFavoriteSurvivorBuild(SurvivorBuild build) {
        favoriteSurvivorBuilds.add(build);
        build.getFavoritedByUsers().add(this);
    }

    public void removeFavoriteSurvivorBuild(SurvivorBuild build) {
        favoriteSurvivorBuilds.remove(build);
        build.getFavoritedByUsers().remove(this);
    }

    public void addFavoriteKillerBuild(KillerBuild build) {
        favoriteKillerBuilds.add(build);
        build.getFavoritedByUsers().add(this);
    }

    public void removeFavoriteKillerBuild(KillerBuild build) {
        favoriteKillerBuilds.remove(build);
        build.getFavoritedByUsers().remove(this);
    }

    // учитывают и обратную связь в SurvivorMatch // TODO: начиная с этого методы и в первом, и во втором
    public void addSurvivorMatch(SurvivorMatch match) {
        survivorMatches.add(match);
        match.setUser(this); // TODO: неправильно!!!
    }

    public void addKillerMatch(KillerMatch match) {
        killerMatches.add(match);
        match.setUser(this); // TODO: неправильно!!!
    }

    // учитывают и обратную связь в SurvivorBuildTag
    public void addSurvivorBuildTag(SurvivorBuildTag tag) {
        survivorBuildTags.add(tag);
    }

    public void removeSurvivorBuildTag(SurvivorBuildTag tag) {
        survivorBuildTags.remove(tag);
    }

    public void addKillerBuildTag(KillerBuildTag tag) {
        killerBuildTags.add(tag);
    }

    public void removeKillerBuildTag(KillerBuildTag tag) {
        killerBuildTags.remove(tag);
    }
}
