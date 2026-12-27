CREATE INDEX idx_killer_match_user_id
    ON killer_match (user_id, id DESC);

CREATE INDEX idx_survivor_match_user_id
    ON survivor_match (user_id, id DESC);
