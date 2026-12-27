CREATE INDEX idx_user_favorite_killer_build_user_build
    ON user_favorite_killer_build (user_id, killer_build_id DESC);

CREATE INDEX idx_user_favorite_survivor_build_user_build
    ON user_favorite_survivor_build (user_id, survivor_build_id DESC);
