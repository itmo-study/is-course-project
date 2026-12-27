ALTER TABLE killer_build_perks
    ADD PRIMARY KEY (build_id, perk_id);

ALTER TABLE survivor_build_perks
    ADD PRIMARY KEY (build_id, perk_id);

CREATE INDEX idx_killer_build_perks_perk_build
    ON killer_build_perks (perk_id, build_id);

CREATE INDEX idx_survivor_build_perks_perk_build
    ON survivor_build_perks (perk_id, build_id);
