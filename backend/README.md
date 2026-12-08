# SwiftParcel Backend — Task 3

Express REST API for the SwiftParcel practical exam. Default port: **8000**.

## Requirements
- Node.js 18+
- MongoDB Community Server or MongoDB Atlas

## Setup
Run these commands inside this `backend` folder:

```bash
npm install
cp .env.example .env
```

Edit `.env` with your MongoDB URI and a long random JWT secret, then run:

```bash
npm run dev
```

Health check: `GET http://localhost:8000/health`  
API base: `http://localhost:8000/api/v1`

## Eight REST endpoints

| Method | Endpoint | Access |
|---|---|---|
| POST | `/auth/register` | Public |
| POST | `/auth/login` | Public |
| GET | `/hubs` | Public |
| PATCH | `/hubs/:id` | Agent |
| POST | `/parcels` | Customer |
| GET | `/parcels/my` | Customer |
| PATCH | `/parcels/:id/cancel` | Authenticated owner |
| PATCH | `/parcels/:id/status` | Agent |

All endpoint paths are prefixed with `/api/v1`.

## Postman: register a customer

`POST http://localhost:8000/api/v1/auth/register`

```json
{
  "name": "Alex",
  "email": "alex@example.com",
  "password": "swiftparcel123",
  "phone": "9876543210"
}
```

Then log in using `POST http://localhost:8000/api/v1/auth/login` with the same email and password. Use the returned token in Authorization → Bearer Token for protected endpoints.

`GET /api/v1/hubs` returns an empty array until hub documents are added. Parcel booking requires an existing operational hub. Hub seed data and agent account setup are part of database setup.

## Frontend
In the React project's root `.env` file:

```env
VITE_API_URL=http://localhost:8000
```

Restart Vite after changing environment variables.

## Security
- Never commit `.env`.
- Passwords are hashed using bcryptjs.
- Public registration always creates a customer; it does not accept a role from the client.
- Protected routes require `Authorization: Bearer <token>`.
