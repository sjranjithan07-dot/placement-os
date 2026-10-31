# Spring Boot Institutional Service

PlacementOS now has a separate Spring Boot service for institution and student-cohort management. FastAPI remains the owner of AI, assessments, interviews, resume analysis, and the existing application APIs.

## Service boundary

- Spring owns the `institutional` PostgreSQL schema and its migrations.
- FastAPI remains the owner of existing `users`, `admin_roles`, and `admin_user_settings` tables.
- The Spring service reads those existing tables only to authenticate PlacementOS bearer tokens and validate student IDs. It does not write to them.
- Institutional writes require an authenticated `SUPER_ADMIN` or `PLACEMENT_OFFICER`.
- Department coordinators must be explicitly assigned to an institution. Their cohort reads are limited to the assigned institution and the department on their FastAPI role.
- Institution and cohort mutations write an audit event in the Spring-owned schema as part of the same database transaction.
- Students can list institutions and view cohorts for an institution where they are enrolled.
- `APP_SECRET` must match the FastAPI secret. `ADMIN_EMAILS` should match FastAPI's configured administrator email list.

## API

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/institutions` | Signed-in user | List institutions |
| `POST` | `/api/institutions` | Super admin or placement officer | Register an institution |
| `POST` | `/api/institutions/{institutionId}/coordinators` | Super admin or placement officer | Assign an existing department coordinator to an institution (`{"userId":"..."}`) |
| `GET` | `/api/institutions/{institutionId}/cohorts` | Institution member or admin | List cohorts and enrolled student counts |
| `POST` | `/api/institutions/{institutionId}/cohorts` | Super admin or placement officer | Create a department and batch cohort |
| `POST` | `/api/cohorts/{cohortId}/enroll-bulk` | Super admin or placement officer | Enroll up to 500 existing student IDs |

Successful responses use the existing `{ "data": ..., "status": ... }` envelope. Spring Actuator health is exposed at `/actuator/health`.

## Run locally

Use the root PostgreSQL container, ensure FastAPI has initialized its existing user and admin tables, and set `APP_SECRET` to the same secret used by FastAPI:

```powershell
$env:APP_SECRET = 'your-long-shared-secret-value'
$env:ADMIN_EMAILS = 'placement.admin@example.edu'
docker compose --profile institutional up --build institutional-service
```

The service listens on `http://localhost:8081`. Vite forwards `/api/institutions` and `/api/cohorts` to it. Production Nginx uses the same paths and forwards them to the internal Compose service.

`VITE_INSTITUTIONAL_API_URL` is optional. Leave it empty to use the current app origin and the Vite/Nginx proxy. Set it only when Spring Boot is hosted at a separate public origin.

To run with Java on the host instead, start the local PostgreSQL container and FastAPI once so its user and admin tables are initialized. Then:

```powershell
$env:APP_SECRET = 'use-the-same-secret-as-fastapi-and-make-it-at-least-32-characters'
$env:ADMIN_EMAILS = 'placement.admin@example.edu'
$env:SPRING_DATASOURCE_URL = 'jdbc:postgresql://localhost:5433/placementos'
$env:SPRING_DATASOURCE_USERNAME = 'postgres'
$env:SPRING_DATASOURCE_PASSWORD = 'password'
cd services/institutional-service
.\mvnw.cmd spring-boot:run
```

The Maven launcher downloads Maven 3.9.11 into the user's local Maven cache on its first run, so a global Maven installation is not required. Java 21 is required.

## Deploy

The production Compose stack builds and starts `institutional-service` after PostgreSQL and FastAPI are healthy. Flyway creates the `institutional` schema and applies versioned migrations when the service starts. The PostgreSQL user must be allowed to create schemas and tables.

The service is an initial institutional domain slice. Coordinator assignments are managed through the REST API; the admin screen currently focuses on institutions, cohorts, and enrollment.
