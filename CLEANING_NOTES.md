Simplified backend:
- Storage: local /uploads instead of any cloud storage.
- DB: Knex + MySQL (env defaults set for localhost).
- Auth: JWT remains unchanged.
- Avatar uploads are served at /uploads/avatars/* and stored in users.photoID.
