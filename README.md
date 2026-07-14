# Garlic Wholesale Billing

A billing and inventory system for a garlic wholesale shop, built with **Angular + Spring Boot + PostgreSQL**.

- Tracks daily incoming stock per variety (in kg or tonnes)
- Records sales as GST invoices (printable PDF)
- Handles cash / online / split / credit payments
- Tracks customer credit balances with FIFO payment allocation
- Produces daily, weekly, monthly sales, stock and profit reports (with CSV export)
- Multi-user with admin & staff roles
- Runs locally on any Windows PC via Docker
- Same code deploys to cloud unchanged; Angular is a PWA so it installs to phone home screens as a mobile app

## Prerequisites (one-time install on the shop PC)

1. **Java 21** — [download](https://adoptium.net/temurin/releases/?version=21) (JDK, not just JRE)
2. **Node.js 20 LTS** — [download](https://nodejs.org/en/download)
3. **Docker Desktop** — [download](https://www.docker.com/products/docker-desktop/)
4. **Maven 3.9+** — [download](https://maven.apache.org/download.cgi) and add `bin` to PATH
5. **Git** (optional, for updates) — [download](https://git-scm.com/downloads)

Verify installs by opening PowerShell and running:

```powershell
java -version
node -v
mvn -v
docker --version
```

All four should print a version number.

## First-time Setup

From the project folder in PowerShell:

```powershell
# 1. Start Postgres (in the background)
docker compose up -d postgres

# 2. Install frontend dependencies
cd frontend
npm install
cd ..
```

## Daily Startup

Just double-click **`start.bat`** in the project root. It will:

1. Ensure Postgres is running (via `docker compose up -d`)
2. Start the Spring Boot backend on `http://localhost:8080`
3. Start the Angular frontend on `http://localhost:4200`
4. Open your default browser to the app

To stop, close both terminal windows that open.

## Default Login

- Username: **admin**
- Password: **admin123**

You'll be forced to change the password on first login. After that, add staff users via **Users** (admin only).

## Folder Layout

```
garlic-billing/
  docker-compose.yml     # local Postgres container
  start.bat              # one-click launcher (Windows)
  backend/               # Spring Boot API (Java 21, Maven)
  frontend/              # Angular 18 PWA
```

## Backups (IMPORTANT)

The database lives inside the Docker `garlic_pgdata` volume. **Back it up regularly:**

```powershell
# Run once a night; produces a file like backups/2026-07-13.sql.gz
docker exec garlic-billing-postgres pg_dump -U garlic garlic_billing > backups\backup-$((Get-Date).ToString('yyyy-MM-dd')).sql
```

To restore, stop the backend, then:

```powershell
Get-Content backups\backup-YYYY-MM-DD.sql | docker exec -i garlic-billing-postgres psql -U garlic garlic_billing
```

**Recommendation**: put the `backups/` folder on a USB stick or cloud sync (OneDrive/Google Drive).

## Using the App on a Mobile Phone (Optional)

Because the frontend is a PWA:

1. Make sure your phone is on the same Wi-Fi as the shop PC.
2. Find the PC's local IP (e.g. `192.168.1.20`) — run `ipconfig` in PowerShell.
3. Open the browser on the phone → visit `http://192.168.1.20:4200`
4. Use the browser's "Add to Home Screen" option.

Now the app appears as an icon on the phone's home screen. Login works the same as on PC.

## Deploying to the Cloud (Future)

Everything is pre-configured for cloud deployment:

- The Spring Boot backend can be packaged as a JAR (`cd backend && mvn clean package`) or Docker image and deployed to any host.
- Point the environment variable `SPRING_DATASOURCE_URL` at a managed PostgreSQL (AWS RDS, Azure Database, Supabase, etc.) and set a strong `JWT_SECRET`.
- Build the Angular frontend for production (`cd frontend && npm run build`) and serve the `dist/garlic-billing/browser/` folder from any static host, OR bundle it into the backend and serve from a single origin.

## Troubleshooting

**"Cannot connect to database" on startup** — Docker Desktop isn't running. Start Docker Desktop, wait 30 seconds, then re-run `start.bat`.

**"Port 8080 already in use"** — Another program is using port 8080. Change `SERVER_PORT` in the environment or stop the other program.

**Forgot admin password** — Stop the app, `docker exec -it garlic-billing-postgres psql -U garlic garlic_billing`, then:
```sql
UPDATE users SET must_change_password = TRUE WHERE username = 'admin';
```
Restart the backend; the bootstrap will reset the password to `admin123` and require you to change it.

**Bills won't save** — Check the backend terminal for a stack trace. Most common issue: a variety was deactivated after being added to a draft bill.
