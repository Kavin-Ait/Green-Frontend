# Task Manager: Green Environment (Blue-Green Deployment)

The **Green** environment of a full-stack Task Manager application on AWS EC2. In blue-green deployment, two environments (Blue and Green) are kept side by side, so a new release can be deployed and checked on one while the other keeps serving users.

This document covers the complete Green flow: frontend, backend, database connection and CI/CD.

## Architecture

```
User
 │
 ▼
Green Frontend EC2  ──  Docker: Nginx + React build (host port 3000)
 │   /api/ reverse proxy (private IP)
 ▼
Backend EC2      ──  Docker: Node.js + Express API (port 5000)
 │
 ▼
PostgreSQL 16    ──  Docker (port 5432), schema from the blue-green-db repository
```

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, Axios, Nginx |
| Backend | Node.js 20, Express 5, pg, bcrypt, JSON Web Token |
| Database | PostgreSQL 16 |
| Containers | Docker, Docker Compose |
| CI/CD | GitHub Actions with appleboy/ssh-action |
| Cloud | AWS EC2 |

## Application Features

- User registration and login
- JWT authentication (token valid for 1 hour)
- Create and list personal tasks
- Database health check

## API Endpoints

| Method | Path | Auth | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | No | Register a user |
| POST | `/api/auth/login` | No | Login and receive a token |
| POST | `/api/tasks` | Bearer token | Create a task |
| GET | `/api/tasks` | Bearer token | List the user's tasks |
| GET | `/health` | No | Backend and database check (call the backend directly) |

## Setup

### 1. Servers
Install Git, Docker and Docker Compose on the EC2 instances. Security groups:

| Server | Port | Source |
|---|---|---|
| Green frontend | 22 | SSH clients, including the CI runner |
| Green frontend | 3000 | Users |
| Backend | 22, 5000 | Frontend security group |
| Database | 5432 | Backend security group |

### 2. Database
Start PostgreSQL using the blue-green-db repository.

### 3. Backend
Create `.env` in the backend folder (never commit it):

```
PORT=5000
DB_HOST=<database-private-ip>
DB_PORT=5432
DB_NAME=taskmanager
DB_USER=<db-user>
DB_PASSWORD=<db-password>
JWT_SECRET=<long-random-string>
```

```bash
docker compose up -d --build
curl http://localhost:5000/health
```

### 4. Frontend
In `nginx.conf`, set `proxy_pass` to the backend private IP, then:

```bash
docker compose -f docker-compose.frontend.yml up -d --build
curl -I http://localhost:3000
```

## Request Flow

1. The browser loads the React app from Nginx on the Green frontend server.
2. The app calls `/api/...` on the same origin.
3. Nginx forwards the request to the backend over the private network.
4. The backend validates the JWT for task routes and queries PostgreSQL.

## CI/CD Flow (Green)

### Frontend (push to `main`)
1. GitHub Actions connects to the Green frontend EC2 over SSH.
2. `git pull --ff-only` in `/home/ubuntu/taskmanager-frontend-green`.
3. `docker-compose build --no-cache`.
4. `docker-compose up -d --remove-orphans`.
5. Checks the container, runs `nginx -t` and `curl -I http://localhost:3000`.

### Backend
The API runs with Docker Compose on the backend EC2 (see Setup, step 3).

> TODO: the workflow in the green backend repository currently deploys the frontend. Replace it with a backend deployment workflow and describe it here.

### GitHub Secrets
`SERVER_HOST`, `SERVER_USER`, `SERVER_SSH_KEY`, `SERVER_PORT`

## Release and Rollback

1. Deploy the new version to Green while Blue serves users.
2. Verify Green (`curl`, login, create a task).
3. Switch user traffic to Green.
4. If something fails, switch traffic back to Blue.

> TODO: add how traffic is switched between Blue and Green (for example load balancer, DNS or Elastic IP).

## Troubleshooting

```bash
docker ps -a
docker logs taskmanager-frontend
docker logs taskmanager-backend
docker exec taskmanager-frontend nginx -t
```
