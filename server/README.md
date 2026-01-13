LearningRN - Server

Quick start

1. cd server
2. npm install
3. npm start

Endpoints:
- POST /auth/register-faculty { username, name }
- POST /auth/login { username, password }
- POST /auth/create-cr { facultyId, name, className }
- GET /auth/cr-accounts
- POST /auth/cr/:id/deactivate
- DELETE /auth/cr/:id
- POST /admin/validate-faculty (admin only)
- POST /admin/colleges (admin only)
- POST /admin/departments (admin only)
- GET /students/template (faculty)
- POST /students/upload (faculty) form-data file=students.csv
- CRUD /students (faculty)

Notes:
- Data is persisted to JSON files in `data/` for simplicity. Replace with a DB for production.
- JWT secret configured via `JWT_SECRET` env var.
