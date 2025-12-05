# Multi-Auth API Server

API server supporting three authentication methods: API Key, JWT, and OAuth 2.0

## Installation

```bash
npm install
```

## Configuration

1. Copy `.env.example` to `.env`
2. Update environment variables

## Running

```bash
# Development mode (with auto-restart)
npm run dev

# Production mode
npm start
```

## Testing

```bash
npm test
```

## API Endpoints

### Authentication

- `POST /auth/login` - Login and get JWT token

### OAuth

- `GET /oauth/authorize` - OAuth authorization
- `POST /oauth/token` - Exchange code for token

### Protected Resources

- `GET /api/apikey/data` - API Key protected
- `GET /api/jwt/data` - JWT protected
- `GET /api/oauth/data` - OAuth protected
- `GET /api/public` - Public endpoint

## Test Credentials

- Username: `user1`, Password: `password123`
- API Key: `api_key_12345`
- OAuth Client: `client_123`, Secret: `secret_123`
