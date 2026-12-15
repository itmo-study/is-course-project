-- Создание функции для INSERT и UPDATE
CREATE OR REPLACE FUNCTION update_killer_build_rating() RETURNS trigger AS $$
BEGIN
    UPDATE killer_build
    SET rating = (
        SELECT COALESCE(AVG(rating), 0)
        FROM user_killer_build_rating
        WHERE build_id = NEW.build_id
    )
    WHERE id = NEW.build_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Создание функции для DELETE
CREATE OR REPLACE FUNCTION update_killer_build_rating_on_delete() RETURNS trigger AS $$
BEGIN
    UPDATE killer_build
    SET rating = (
        SELECT COALESCE(AVG(rating), 0)
        FROM user_killer_build_rating
        WHERE build_id = OLD.build_id
    )
    WHERE id = OLD.build_id;
    RETURN OLD;
END;
$$ LANGUAGE plpgsql;

-- Триггер для INSERT
CREATE TRIGGER after_user_killer_build_rating_insert
    AFTER INSERT ON user_killer_build_rating
    FOR EACH ROW
    EXECUTE FUNCTION update_killer_build_rating();

-- Триггер для UPDATE
CREATE TRIGGER after_user_killer_build_rating_update
    AFTER UPDATE ON user_killer_build_rating
    FOR EACH ROW
    EXECUTE FUNCTION update_killer_build_rating();

-- Триггер для DELETE
CREATE TRIGGER after_user_killer_build_rating_delete
    AFTER DELETE ON user_killer_build_rating
    FOR EACH ROW
    EXECUTE FUNCTION update_killer_build_rating_on_delete();

-- ------

-- Создание функции для INSERT и UPDATE
CREATE OR REPLACE FUNCTION update_survivor_build_rating() RETURNS trigger AS $$
BEGIN
    UPDATE survivor_build
    SET rating = (
        SELECT COALESCE(AVG(rating), 0)
        FROM user_survivor_build_rating
        WHERE build_id = NEW.build_id
    )
    WHERE id = NEW.build_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Создание функции для DELETE
CREATE OR REPLACE FUNCTION update_survivor_build_rating_on_delete() RETURNS trigger AS $$
BEGIN
    UPDATE survivor_build
    SET rating = (
        SELECT COALESCE(AVG(rating), 0)
        FROM user_survivor_build_rating
        WHERE build_id = OLD.build_id
    )
    WHERE id = OLD.build_id;
    RETURN OLD;
END;
$$ LANGUAGE plpgsql;

-- Триггер для INSERT
CREATE TRIGGER after_user_survivor_build_rating_insert
    AFTER INSERT ON user_survivor_build_rating
    FOR EACH ROW
    EXECUTE FUNCTION update_survivor_build_rating();

-- Триггер для UPDATE
CREATE TRIGGER after_user_survivor_build_rating_update
    AFTER UPDATE ON user_survivor_build_rating
    FOR EACH ROW
    EXECUTE FUNCTION update_survivor_build_rating();

-- Триггер для DELETE
CREATE TRIGGER after_user_survivor_build_rating_delete
    AFTER DELETE ON user_survivor_build_rating
    FOR EACH ROW
    EXECUTE FUNCTION update_survivor_build_rating_on_delete();
