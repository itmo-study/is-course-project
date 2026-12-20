package io.github.itmostudy.dbd.build.rating;

import io.github.itmostudy.dbd.build.model.KillerBuild;
import io.github.itmostudy.dbd.user.User;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
@Entity
@Table(name = "user_killer_build_rating", uniqueConstraints = @UniqueConstraint(columnNames = {"user_id", "build_id"}))
public class UserKillerBuildRating {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "user_id")
    private User user;

    @ManyToOne
    @JoinColumn(name = "build_id")
    private KillerBuild build;

    @Column(name = "rating")
    private Integer rating;
}
