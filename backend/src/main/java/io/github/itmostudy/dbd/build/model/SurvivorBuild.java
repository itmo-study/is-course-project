package io.github.itmostudy.dbd.build.model;

import io.github.itmostudy.dbd.build.rating.UserSurvivorBuildRating;
import io.github.itmostudy.dbd.catalog.perk.SurvivorPerk;
import io.github.itmostudy.dbd.common.persistence.TimestampedEntity;
import io.github.itmostudy.dbd.match.SurvivorMatch;
import io.github.itmostudy.dbd.tag.SurvivorBuildTag;
import io.github.itmostudy.dbd.user.User;
import jakarta.persistence.*;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.*;

@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
@Entity
@Table(name = "survivor_build")
public class SurvivorBuild extends TimestampedEntity implements Build {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private long id;

    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(
            name = "survivor_build_perks",
            joinColumns = @JoinColumn(name = "build_id"),
            inverseJoinColumns = @JoinColumn(name = "perk_id")
    )
    @Size(min = 4, max = 4, message = "SurvivorBuild must have exactly 4 perks")
    private List<SurvivorPerk> perks = new ArrayList<>();

    // не относится к модели

    @Column(name = "usage_count")
    private long usageCount = 1;

    @Column(name = "rating")
    private double rating;

    @Column(name = "approved_by_admin")
    private boolean approvedByAdmin;

    // ------

    @ManyToMany(mappedBy = "favoriteSurvivorBuilds", fetch = FetchType.LAZY)
    private List<User> favoritedByUsers = new ArrayList<>();

    @OneToMany(mappedBy = "build", cascade = CascadeType.ALL)
    private List<UserSurvivorBuildRating> ratings = new ArrayList<>();

    @OneToMany(mappedBy = "build", fetch = FetchType.LAZY)
    private List<SurvivorMatch> matches = new ArrayList<>();

    @OneToMany(mappedBy = "build", cascade = CascadeType.ALL)
    private List<SurvivorBuildTag> tags = new ArrayList<>();

    // ------

    @PrePersist
    protected void onCreate() {
        this.setCreatedAt(new Date().toString());
        this.setUpdatedAt(new Date().toString());
    }

    @PreUpdate
    protected void onUpdate() {
        this.setUpdatedAt(new Date().toString());
    }

    // ------

    public void addSurvivorBuildTag(SurvivorBuildTag tag) {
        tags.add(tag);
    }

    public void removeSurvivorBuildTag(SurvivorBuildTag tag) {
        tags.remove(tag);
    }
}
