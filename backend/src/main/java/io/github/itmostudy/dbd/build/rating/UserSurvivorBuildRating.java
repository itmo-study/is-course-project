package io.github.itmostudy.dbd.build.rating;

import io.github.itmostudy.dbd.build.model.SurvivorBuild;
import io.github.itmostudy.dbd.user.User;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
@Entity
@Table(
        name = "user_survivor_build_rating",
        uniqueConstraints = @UniqueConstraint(
                columnNames = {"user_id", "build_id"}
        ))
public class UserSurvivorBuildRating {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "user_id")
    private User user;

    @ManyToOne
    @JoinColumn(name = "build_id")
    private SurvivorBuild build;

    @Column(name = "rating")
    private Integer rating;
}
