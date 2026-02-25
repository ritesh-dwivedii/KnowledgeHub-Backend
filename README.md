# Knowledge Sharing Platform — Backend API

## 1. Approach

### Architecture Overview
The backend is a RESTful API built with **Node.js + Express**. It uses **MySQL** as the database with **mysql2** for connection pooling and parameterized queries (no ORM). Authentication is handled via **JWT tokens**, validation through **Joi schemas**, and AI-powered features are integrated via **Google Gemini API**.

The application follows a layered architecture:
- **Routes** → Define endpoints and attach middleware
- **Controllers** → Handle request/response logic and validation
- **Models** → Execute parameterized SQL queries via the connection pool
- **Services** → External API integrations (Gemini AI)
- **Middleware** → JWT authentication guard

### Folder Structure
```
backend/
├── app.js                          # Entry point + DB connection + Express setup
├── schema.sql                      # Database schema (run manually before starting)
├── config/
│   └── database.js                 # MySQL2 connection pool
├── controllers/
│   ├── authController.js           # Signup, Login, GetMe (Joi validation)
│   ├── articleController.js        # CRUD + Search/Filter (Joi validation)
│   └── geminiController.js         # AI improve, summarize, suggest-tags
├── middleware/
│   └── auth.js                     # JWT token verification
├── models/
│   ├── index.js                    # Pool export
│   ├── User.js                     # User query helpers (findByEmail, create, etc.)
│   └── Article.js                  # Article query helpers (findAll, CRUD, search)
├── routes/
│   ├── authRoutes.js               # POST /signup, /login, GET /me
│   ├── articleRoutes.js            # GET/POST/PUT/DELETE /articles
│   └── aiRoutes.js                 # POST /ai/improve, /summarize, /suggest-tags
├── services/
│   └── geminiService.js            # Gemini API integration (improve, summarize, tags)
├── .env                            # Environment variables
└── .env.example                    # Env template
```

### Key Design Decisions
- **No ORM (mysql2 only)** — Used raw parameterized SQL queries with `pool.query()` for full control over queries, better performance understanding, and simplicity. This also demonstrates direct SQL knowledge.
- **Joi validation inside controllers** — Validation schemas are co-located with handler functions instead of separate middleware arrays, making it easier to trace the validation logic.
- **Gemini AI integration** — Google Gemini 2.5 Flash is used for content improvement (rewrite, grammar, concise), automated summarization, and tag suggestions. A `cleanResponse()` helper strips markdown code fences from Gemini's output.
- **JWT authentication** — 7-day token expiry with bcrypt (12 salt rounds) for password hashing. Protected routes use a middleware that verifies the token and attaches `req.user`.
- **schema.sql** — Database schema is in a standalone SQL file instead of auto-creating tables at startup, giving full control over migrations.

### API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/auth/signup | No | Register |
| POST | /api/auth/login | No | Login → JWT |
| GET | /api/auth/me | Yes | Current user |
| GET | /api/articles | No | List (search: `?q=`, `?category=`, `?tag=`) |
| GET | /api/articles/:id | No | Single article |
| POST | /api/articles | Yes | Create |
| PUT | /api/articles/:id | Yes | Update (author only) |
| DELETE | /api/articles/:id | Yes | Delete (author only) |
| GET | /api/articles/user/me | Yes | My articles |
| POST | /api/ai/improve | Yes | AI writing improvement |
| POST | /api/ai/summarize | Yes | AI summary generation |
| POST | /api/ai/suggest-tags | Yes | AI tag suggestions |

---

## 2. AI Usage

### Tools Used
- **Google Gemini** (via AI Studio) — Used for code generation, refactoring suggestions, and debugging

### Where AI Helped
- **Code generation** — Generated initial Express boilerplate, controller structure, and route definitions
- **Refactoring** — Assisted in migrating from Sequelize to raw mysql2 queries, and from express-validator to Joi schemas
- **SQL queries** — Helped write parameterized queries with JOINs, dynamic WHERE clauses, and pagination (LIMIT/OFFSET)
- **API design** — Suggested RESTful endpoint structure and error handling patterns
- **AI Integration** — Generated the Gemini service module with prompt engineering for content improvement, summarization, and tag suggestion

### Manual Review & Corrections
- Reviewed all authentication logic (JWT creation, password hashing, authorization checks) for security
- Manually fixed the Gemini response cleaning — AI output was wrapped in markdown code fences that needed stripping
- Corrected `pool.execute()` vs `pool.query()` — prepared statements don't work with dynamic SQL (LIMIT/OFFSET), reverted to `pool.query()` with parameterized queries
- Validated all SQL queries against the actual database schema
- Manually tested all API endpoints and error handling paths

---

## 3. Setup Instructions

### Prerequisites
- **Node.js** 18+
- **MySQL** 8+ running locally

### Environment Variables
Create a `.env` file in the `backend/` directory:
```
DB_HOST=localhost
DB_USER=root
DB_PASS=your_mysql_password
DB_NAME=knowledge_platform
JWT_SECRET=your_jwt_secret
GEMINI_API_KEY=your_gemini_api_key
```
Get a free Gemini API key at [https://aistudio.google.com/apikey](https://aistudio.google.com/apikey)

### Backend Setup
```bash
# 1. Install dependencies
cd backend
npm install

# 2. Create the database
mysql -u root -p < schema.sql

# 3. Start the server
node app.js
```
Server starts at `http://localhost:5000`
