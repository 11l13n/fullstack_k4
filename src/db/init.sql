CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    first_name VARCHAR NOT NULL,
    last_name VARCHAR NOT NULL,
    age INTEGER NOT NULL CHECK (age > 0),
    created_at BIGINT NOT NULL,
    updated_at BIGINT NOT NULL
);
