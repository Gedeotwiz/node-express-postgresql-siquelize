CREATE TYPE user_role AS ENUM ('client', 'admin');

CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    names VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    phone VARCHAR(10) NOT NULL
        CHECK (phone ~ '^[0-9]{10}$'),
    password VARCHAR(255) NOT NULL,
    role user_role DEFAULT 'client' NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);