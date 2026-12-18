# Inventory Management API

Express and PostgreSQL API using Sequelize. Configure the database in `.env` using `.env.example` as a template, then run `npm install` and `npm run dev`.

Sequelize creates missing tables at startup. Keep `sequelize.sync()` without `alter` for routine startup; use explicit migrations for future schema changes.

## Routes

All routes are prefixed with `/api/v1` and accept/return JSON.

| Resource   | Operations                                                                                                   |
| ---------- | ------------------------------------------------------------------------------------------------------------ |
| Users      | `POST /user/signup`, `GET /user`, `GET /user/:id`, `PATCH /user/:id`, `DELETE /user/:id`                     |
| Categories | `POST /category/create`, `GET /category`, `GET /category/:id`, `PATCH /category/:id`, `DELETE /category/:id` |
| Items      | `POST /items`, `GET /items`, `GET /items/:id`, `PATCH /items/:id`, `DELETE /items/:id`                       |

Create an item with `name`, `price`, `category_id`, and `user_id`. `quantity` defaults to zero. Item reads include the category and owner. Category and user deletion is restricted while items reference them.

Passwords are hashed and excluded from user responses. User signup creates a `client`; callers cannot choose their own role through signup or profile updates.
