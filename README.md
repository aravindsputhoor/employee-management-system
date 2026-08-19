# Containerized Employee Management System (Project 27)

A fully containerized, production-grade Employee Management System featuring:
- **Frontend**: React 18 (Vite, Tailwind CSS, Lucide Icons)
- **Backend API**: Python 3.11 + Django REST Framework (DRF) + Gunicorn
- **Database**: MySQL 8.0 (Internal network only, 0 host exposed ports)
- **Reverse Proxy**: Nginx Alpine Router & Static Host
- **Orchestration**: Docker Compose with multi-stage non-root Dockerfiles, custom networks, persistent volumes, and health checks.
- **CI/CD**: GitHub Actions workflow (Lint -> Test -> Build -> Trivy Security Scan -> Docker Hub Push).

---

## 🚀 Quick Start

### 1. Start the entire container stack
```bash
docker compose up --build -d
```

### 2. Verify all containers and health status
```bash
docker compose ps
```

### 3. Open the Application
Open your browser at: **`http://localhost`**

---

## 🔒 Proving MySQL Isolation (Project Challenge)

### 1. Inspect Port Bindings
```bash
docker ps --format "table {{.Names}}\t{{.Ports}}"
```
*Proof*: Notice only `ems-nginx` exposes port `80:80`. `ems-mysql` only exposes internal port `3306/tcp` without `0.0.0.0` host mapping.

### 2. Host Connection Failure
```bash
mysql -h 127.0.0.1 -P 3306 -u root -p
# Result: ERROR 2003 (HY000): Can't connect to MySQL server on '127.0.0.1' (Connection refused)
```

### 3. Inspect Network Segregation
```bash
docker network inspect ems_db-network
```
*Proof*: Only `ems-mysql` and `ems-backend` are present in `db-network`. `ems-frontend` and `ems-nginx` are excluded.

### 4. Container Reachability Verification
```bash
# Allowed: Backend -> MySQL
docker exec -it ems-backend python -c "import MySQLdb; print('MySQL Connected Successfully!')"

# Denied: Frontend -> MySQL
docker exec -it ems-frontend nc -zv mysql 3306
```

