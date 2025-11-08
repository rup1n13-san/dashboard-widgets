# Auth module (JWT + OAuth)

This module provides authentication for the Auth microservice used in the Dashboard project.

## Features

- Local register / login with email + password
- Email verification and password reset (via email)
- OAuth providers: Google, GitHub, Microsoft (Passport strategies)
- JWT sessions (Passport + JwtStrategy)

## Environment variables (.env)

Add the following to your `.env` file in the `auth-ms` folder:

```
DATABASE_URL=...
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
FRONTEND_URL=http://localhost:5173

EMAIL_USER=***REMOVED***
EMAIL_PASSWORD=***REMOVED***
EMAIL_FROM=noreply@example.com

# Google
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_CALLBACK_URL=http://localhost:8080/auth/google/callback

# GitHub
GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=
GITHUB_CALLBACK_URL=http://localhost:8080/auth/github/callback

# Microsoft
MICROSOFT_CLIENT_ID=
MICROSOFT_CLIENT_SECRET=
MICROSOFT_CALLBACK_URL=http://localhost:8080/auth/microsoft/callback
```

## How to run

From `server/microservices/auth-ms`:

```bash
npm install
npm run start:dev
```

The service will run on `http://localhost:8080` by default.

## OAuth endpoints

- GET `/auth/google` → redirect to Google
- GET `/auth/google/callback` → callback, will redirect to FRONTEND_URL with `?token=` on success
- GET `/auth/github`
- GET `/auth/github/callback`
- GET `/auth/microsoft`
- GET `/auth/microsoft/callback`

## API endpoints

- POST `/auth/register` -> { username, email, password, confirmPassword } (returns confirmation message)
- POST `/auth/login` -> { email, password } (returns JWT + user)
- GET `/auth/me` -> (requires `Authorization: Bearer <token>`) returns current user
- POST `/auth/forgot-password` -> { email } (sends reset email)
- POST `/auth/reset-password?token=...` -> { password, confirmPassword } (resets password)
- GET `/auth/providers` -> list enabled OAuth providers

## Notes

- The module sends email using `nodemailer` and expects `EMAIL_USER` and `EMAIL_PASSWORD` to be configured.
- JWT is signed using `JWT_SECRET`.
- For production, secure clients and callback URLs should be configured in each provider dashboard.

---

If you want, I can also add unit tests and a small Postman collection for quick testing.
