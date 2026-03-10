# Architecture
- Frontend (React)
- Backend (Flask REST API)
- Model (scikit-learn serialized artifact)
- Database (Postgres / MongoDB)

Mermaid example:

```mermaid
flowchart LR
  User --> Frontend
  Frontend --> Backend
  Backend --> Model((Recommender))
  Backend --> DB[(Database)]
```
