# FlowerIris

A web application for automatic Iris flower classification using a KNN machine learning model. Users submit sepal and petal measurements and receive an instant species classification stored in their personal library.

## User Story

As a botany researcher, I want to submit the measurements of a flower and receive an automatic species classification, so I can speed up field identification without carrying reference books.

**Acceptance criteria:**
- I can register and log in securely
- I can submit sepal/petal measurements and get an automatic species classification
- I can review, correct, or delete my past classifications
- I cannot access or modify another user's records
- I'm a spanish-speaking researcher so the interface must be in Spanish

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | FastAPI, SQLModel, MySQL, scikit-learn |
| Frontend | React 19, TypeScript, Vite |
| Auth | JWT (PyJWT) + Argon2 password hashing |
| Containerization | Docker / Podman |

## Project Structure

```
techassessment_josemendoza/
├── backend/        # FastAPI REST API + KNN classifier
├── frontend/       # React + TypeScript SPA
├── docker-compose.yml
└── .env.example
```

---

## Setup & Run

**Requirements:** Docker or Podman + podman-compose / docker-compose

```bash
# 1. Clone the repository
git clone https://github.com/MendozaJose2001/techassessment_josemendoza.git
cd techassessment_josemendoza

# 2. Create environment file
cp .env.example .env
# Edit .env and fill in your values (see Quick Start Configuration below)

# 3. Start all services
podman-compose up --build
# or: docker-compose up --build
```

Once all services are running, open your browser and go to:

```
http://localhost:8080
```

Register a new account to get started — no seed data required.

| Service | URL |
|---------|-----|
| Frontend | http://localhost:8080 |
| Backend API | http://localhost:8000 |
| API Docs | http://localhost:8000/docs |

---

## Quick Start Configuration

For evaluation purposes, you can use these values in your `.env` file:

```env
MYSQL_ROOT_PASSWORD=rootpass123
MYSQL_DATABASE=floweriris
MYSQL_USER=floweriris_user
MYSQL_PASSWORD=flowerpass123
JWT_SECRET_KEY=1f32ac5a6c0d31f80c3ba2023d233cd6d5f0ac7a93b7e28edef53de355c645cd
JWT_ALGORITHM=HS256
JWT_EXPIRE_MINUTES=15
ALLOWED_ORIGINS=http://localhost:8080
VITE_API_BASE_URL=http://localhost:8000
```

> ⚠️ These values are for local evaluation only. Never use them in production.

---

## Environment Variables

| Variable | Description |
|----------|-------------|
| `MYSQL_ROOT_PASSWORD` | MySQL root password |
| `MYSQL_DATABASE` | Database name |
| `MYSQL_USER` | Database user |
| `MYSQL_PASSWORD` | Database password |
| `JWT_SECRET_KEY` | Secret key for JWT signing |
| `JWT_ALGORITHM` | Algorithm (default: HS256) |
| `JWT_EXPIRE_MINUTES` | Token expiry in minutes (default: 15) |
| `ALLOWED_ORIGINS` | Comma-separated CORS origins |
| `VITE_API_BASE_URL` | Backend URL as seen by the browser |

---

## Running the Tests

```bash
cd backend
source .venv/bin/activate  # or .venv\Scripts\activate on Windows
pytest -v
```

6 tests covering authentication and flower record CRUD services.

---

## Demo Credentials

No seed data required. Register a new account to get started:

- **Username:** must follow ISO/IEC 24703 format (e.g. `iris_user01`)
- **Password:** 15–64 characters

### Sample flower measurements

| Species | sepal_length | sepal_width | petal_length | petal_width |
|---------|-------------|-------------|-------------|-------------|
| Setosa | 5.1 | 3.5 | 1.4 | 0.2 |
| Versicolor | 6.0 | 2.9 | 4.5 | 1.5 |
| Virginica | 6.7 | 3.0 | 5.6 | 2.1 |

---

## Health Check

```bash
curl http://localhost:8000/health
# {"status":"ok","database":"ok","classifier":"ok"}
```