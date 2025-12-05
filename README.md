# Multi-Auth API Server - Complete Documentation

## Table of Contents
1. [Project Overview](#project-overview)
2. [Architecture & Design](#architecture--design)
3. [Complete Code Explanation](#complete-code-explanation)
4. [Authentication Methods Deep Dive](#authentication-methods-deep-dive)
5. [API Endpoints Reference](#api-endpoints-reference)
6. [Security Considerations](#security-considerations)
7. [Testing Guide](#testing-guide)
8. [Troubleshooting](#troubleshooting)

---

## Project Overview

### What is This Project?

This is a **RESTful API server** built with Node.js and Express that demonstrates three different authentication methods used in modern web applications:

1. **API Key Authentication** - Simple key-based access
2. **JWT (JSON Web Tokens)** - Stateless token-based authentication
3. **OAuth 2.0** - Industry-standard authorization framework

### Why Multiple Authentication Methods?

Different use cases require different authentication approaches:

- **API Keys**: Best for server-to-server communication, simple integrations
- **JWT**: Perfect for web/mobile apps, stateless and scalable
- **OAuth 2.0**: Ideal when third-party apps need limited access to your resources

### Technology Stack

- **Node.js**: JavaScript runtime environment
- **Express.js**: Web application framework
- **jsonwebtoken**: Library for creating and verifying JWTs
- **crypto**: Node.js built-in module for generating secure random tokens

---

## Architecture & Design

### Request Flow Diagram

```
Client Request
     ↓
Express Server
     ↓
Authentication Middleware (checks credentials)
     ↓
Route Handler (business logic)
     ↓
JSON Response
```

### Middleware Pattern

Middleware functions are the heart of this application. They:
1. Run **before** your route handlers
2. Can **modify** the request/response objects
3. Can **reject** requests (authentication failure)
4. Can **pass control** to the next middleware using `next()`

**Example Flow:**
```javascript
Request → apiKeyAuth → Route Handler → Response
          ↓ (if invalid)
          Error Response (401/403)
```

---

## Complete Code Explanation

### Section 1: Initial Setup and Dependencies

```javascript
const express = require('express');
```
**What it does:** Imports the Express framework.

**Why we need it:** Express simplifies creating web servers by providing:
- Easy routing (`app.get()`, `app.post()`)
- Middleware support
- Request/response handling
- HTTP utility methods

**Real-world analogy:** Like importing a toolbox instead of building tools from scratch.

---

```javascript
const jwt = require('jsonwebtoken');
```
**What it does:** Imports the JWT library.

**Why we need it:** JWTs are used to:
- Create signed tokens containing user data
- Verify tokens haven't been tampered with
- Set expiration times for security

**How it works:** 
1. Server signs data with a secret key → Token
2. Client includes token in requests
3. Server verifies signature → Trusts the data

**Real-world analogy:** Like a sealed envelope with a wax seal - you can verify it hasn't been opened.

---

```javascript
const crypto = require('crypto');
```
**What it does:** Imports Node.js built-in cryptography module.

**Why we need it:** To generate:
- Cryptographically secure random tokens
- Authorization codes for OAuth
- Access tokens

**Why not use `Math.random()`?** 
- `Math.random()` is predictable (security risk!)
- `crypto.randomBytes()` uses OS-level randomness (secure)

---

```javascript
const app = express();
```
**What it does:** Creates an Express application instance.

**Technical detail:** This returns an object with methods like:
- `.get()` - Define GET routes
- `.post()` - Define POST routes
- `.use()` - Add middleware
- `.listen()` - Start the server

---

```javascript
app.use(express.json());
```
**What it does:** Adds middleware to automatically parse JSON request bodies.

**Before this middleware:**
```javascript
req.body = undefined // Can't access JSON data
```

**After this middleware:**
```javascript
req.body = { username: "user1", password: "pass123" } // Parsed object
```

**When is this used?** Every time a client sends:
```javascript
fetch('/api/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ username: 'user1' })
})
```

---

### Section 2: Configuration Constants

```javascript
const JWT_SECRET = 'your-secret-key-change-in-production';
```
**What it does:** Defines the secret key for signing JWTs.

**Critical Security Note:** 
- This MUST be a long, random string in production
- If leaked, attackers can create fake tokens
- Should be stored in environment variables (`.env` file)

**Good practice:**
```javascript
const JWT_SECRET = process.env.JWT_SECRET || 'fallback-for-dev';
```

**How to generate a secure secret:**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

```javascript
const PORT = 3000;
```
**What it does:** Defines which port the server listens on.

**Port explanation:**
- Ports 0-1023: System ports (require admin access)
- Ports 1024-49151: Registered ports (like 3000, 8080)
- Your app listens on port 3000, accessible at `http://localhost:3000`

---

### Section 3: In-Memory Data Storage

```javascript
const users = new Map([
  ['user1', { password: 'password123', apiKey: 'api_key_12345' }],
  ['user2', { password: 'password456', apiKey: 'api_key_67890' }]
]);
```

**What is a Map?**
- JavaScript data structure for key-value pairs
- Better performance than objects for frequent lookups
- Keys can be any type (not just strings)

**Map Methods:**
```javascript
users.get('user1')        // Returns { password: '...', apiKey: '...' }
users.has('user1')        // Returns true
users.set('user3', {...}) // Adds new user
users.delete('user1')     // Removes user
users.size                // Returns number of users
```

**Why Map instead of Array?**
- O(1) lookup time (instant) vs O(n) for arrays
- Perfect for username → user data mapping

**Production alternative:**
```javascript
// Replace with database query
const user = await db.users.findOne({ username: 'user1' });
```

---

```javascript
const validApiKeys = new Set(['api_key_12345', 'api_key_67890']);
```

**What is a Set?**
- Collection of unique values
- Optimized for membership testing
- No duplicate values allowed

**Set Methods:**
```javascript
validApiKeys.has('api_key_12345')  // Returns true (O(1) time)
validApiKeys.add('api_key_new')    // Adds new key
validApiKeys.delete('api_key_old') // Removes key
validApiKeys.size                  // Returns count
```

**Why Set instead of Array?**
```javascript
// Array approach: O(n) - slow for large arrays
apiKeys.includes('api_key_12345')

// Set approach: O(1) - instant regardless of size
validApiKeys.has('api_key_12345')
```

---

```javascript
const oauthClients = new Map([
  ['client_123', { 
    secret: 'secret_123', 
    redirectUri: 'http://localhost:3000/callback' 
  }]
]);
```

**OAuth Client Registration:**
Each OAuth client represents an application that wants to access your API.

**Real-world example:**
- You build a fitness API
- Third-party app "FitTracker" wants to use your API
- You register FitTracker as a client with:
  - `client_id`: Identifies FitTracker
  - `secret`: Password for FitTracker (kept secret)
  - `redirectUri`: Where to send users after authorization

**Security:** The `redirectUri` prevents malicious redirects.

---

```javascript
const authorizationCodes = new Map();
const accessTokens = new Map();
```

**OAuth Token Storage:**

**Authorization Codes Map:**
- Stores temporary codes (valid ~10 minutes)
- Structure: `code → { clientId, user, expiresAt }`
- Single-use only (deleted after exchange)

**Access Tokens Map:**
- Stores longer-lived tokens (valid ~1 hour)
- Structure: `token → { user, clientId, expiresAt }`
- Used to access protected resources

**Why two different tokens?**
- **Authorization code**: Proves user gave permission
- **Access token**: Actually accesses resources
- This separation adds security (code is one-time use)

---

### Section 4: Authentication Middleware

#### API Key Authentication Middleware

```javascript
function apiKeyAuth(req, res, next) {
```

**Function Parameters Explained:**

1. **`req` (Request object):**
   - Contains everything about the incoming HTTP request
   - Properties: `req.headers`, `req.body`, `req.params`, `req.query`
   - We can add custom properties: `req.user`, `req.authMethod`

2. **`res` (Response object):**
   - Used to send responses back to client
   - Methods: `res.json()`, `res.status()`, `res.send()`
   - Can only send ONE response per request

3. **`next` (Function):**
   - Passes control to the next middleware or route handler
   - If we don't call `next()`, the request hangs forever
   - If we send a response, we don't call `next()`

---

```javascript
  const apiKey = req.headers['x-api-key'];
```

**HTTP Headers Explained:**

Headers are metadata about the request:
```
GET /api/data HTTP/1.1
Host: localhost:3000
X-API-Key: api_key_12345          ← Custom header
Content-Type: application/json
Authorization: Bearer token123
```

**Why lowercase `['x-api-key']`?**
- Express automatically converts header names to lowercase
- `X-API-Key`, `x-api-key`, `X-Api-Key` all become `'x-api-key'`

**Custom headers convention:**
- Start with `X-` for non-standard headers
- Example: `X-API-Key`, `X-Request-ID`, `X-Custom-Data`

---

```javascript
  if (!apiKey) {
    return res.status(401).json({ error: 'API key missing' });
  }
```

**HTTP Status Codes Explained:**

- **401 Unauthorized**: "Who are you?" - No credentials provided
- **403 Forbidden**: "I know who you are, but you can't access this" - Invalid credentials
- **200 OK**: Success
- **400 Bad Request**: Malformed request
- **500 Internal Server Error**: Server-side error

**Why `return` before `res.status()`?**
```javascript
// Without return - BAD!
if (!apiKey) {
  res.status(401).json({ error: 'Missing key' });
}
next(); // ← Still gets called! Double response error

// With return - GOOD!
if (!apiKey) {
  return res.status(401).json({ error: 'Missing key' });
}
// next() won't be called
```

**Method Chaining:**
```javascript
res.status(401).json({ error: 'Error' })
// Same as:
res.status(401);
res.json({ error: 'Error' });
```

---

```javascript
  if (!validApiKeys.has(apiKey)) {
    return res.status(403).json({ error: 'Invalid API key' });
  }
```

**401 vs 403 - When to Use Which?**

```javascript
// 401: Credentials not provided
if (!apiKey) return res.status(401).json({...})

// 403: Credentials provided but invalid/insufficient
if (!validApiKeys.has(apiKey)) return res.status(403).json({...})
```

**Real-world analogy:**
- **401**: You didn't show your ID at the door
- **403**: You showed your ID but you're not on the guest list

---

```javascript
  req.authMethod = 'API_KEY';
  next();
}
```

**Adding Custom Properties to Request:**

We can attach data to `req` to pass it to the next handler:
```javascript
req.authMethod = 'API_KEY';     // Custom property
req.user = { username: 'john' }; // Another custom property

// Later in route handler:
app.get('/api/data', apiKeyAuth, (req, res) => {
  console.log(req.authMethod); // 'API_KEY'
  console.log(req.user);        // { username: 'john' }
});
```

**Why call `next()`?**
- Tells Express: "I'm done, move to the next middleware/handler"
- Without it, the request would hang (no response sent)

---

#### JWT Authentication Middleware

```javascript
function jwtAuth(req, res, next) {
  const authHeader = req.headers.authorization;
```

**Authorization Header Format:**

Standard format for bearer tokens:
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
               ^^^^^^ ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
               Scheme Token
```

**Why "Bearer"?**
- It's the token type (other types: Basic, Digest, OAuth)
- Means: "The bearer (holder) of this token has access"
- Standard defined in RFC 6750

---

```javascript
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'JWT token missing' });
  }
```

**String Methods:**

```javascript
authHeader.startsWith('Bearer ')  // Returns true/false
authHeader.includes('Bearer')     // Checks if contains substring
authHeader.endsWith('token')      // Checks ending
authHeader.split(' ')             // Splits into array
```

**Logical OR (`||`) Explained:**
```javascript
if (!authHeader || !authHeader.startsWith('Bearer '))

// Same as:
if (!authHeader) {
  // authHeader is undefined/null/empty
  return error;
}
if (!authHeader.startsWith('Bearer ')) {
  // authHeader exists but doesn't start with "Bearer "
  return error;
}
```

---

```javascript
  const token = authHeader.substring(7);
```

**String Extraction:**

```javascript
const authHeader = "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...";
//                 0123456
//                        ^ Position 7

const token = authHeader.substring(7);
// Result: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

**Why 7?**
- "Bearer " has 7 characters (including space)
- `substring(7)` returns everything after position 7

**Alternative approaches:**
```javascript
// Using split
const token = authHeader.split(' ')[1];

// Using replace
const token = authHeader.replace('Bearer ', '');

// Using slice
const token = authHeader.slice(7);
```

---

```javascript
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
```

**Try-Catch Blocks:**

Used to handle errors that might occur:
```javascript
try {
  // Code that might fail
  const decoded = jwt.verify(token, JWT_SECRET);
  // If this line throws an error, jump to catch block
} catch (err) {
  // Handle the error
  return res.status(403).json({ error: 'Invalid token' });
}
```

**When does `jwt.verify()` throw errors?**
1. Token signature is invalid (tampered with)
2. Token has expired
3. Token format is malformed
4. Secret key doesn't match

**What is `decoded`?**
```javascript
// Original payload when creating token:
jwt.sign({ username: 'john', role: 'admin' }, SECRET)

// Decoded payload after verification:
const decoded = jwt.verify(token, SECRET);
// decoded = { username: 'john', role: 'admin', iat: 1234567890, exp: 1234571490 }
```

---

```javascript
    req.user = decoded;
    req.authMethod = 'JWT';
    next();
```

**Attaching User Data:**

This makes user information available in all subsequent handlers:
```javascript
// In middleware:
req.user = { username: 'john', role: 'admin' };

// In route handler:
app.get('/api/profile', jwtAuth, (req, res) => {
  // Can access req.user here!
  res.json({ 
    message: `Welcome ${req.user.username}`,
    role: req.user.role 
  });
});
```

---

```javascript
  } catch (err) {
    return res.status(403).json({ error: 'Invalid or expired JWT token' });
  }
}
```

**Error Handling Best Practices:**

```javascript
// Generic error message - GOOD (security)
{ error: 'Invalid or expired JWT token' }

// Specific error message - BAD (security risk)
{ error: 'Token expired at 2025-01-15 14:30:00' }
// ↑ Gives attackers information about your system
```

**Why 403 not 401?**
- Token was provided (401 = missing)
- Token is invalid (403 = forbidden)

---

#### OAuth Authentication Middleware

```javascript
function oauthAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'OAuth access token missing' });
  }
  
  const token = authHeader.substring(7);
```

**Similar to JWT Auth:**
- Both use Bearer token format
- Both check Authorization header
- Key difference: How tokens are validated

---

```javascript
  const tokenData = accessTokens.get(token);
```

**Token Lookup:**

```javascript
// accessTokens Map structure:
{
  "abc123token": {
    user: "user1",
    clientId: "client_123",
    expiresAt: 1704481200000  // Millisecond timestamp
  },
  "xyz789token": {
    user: "user2",
    clientId: "client_456",
    expiresAt: 1704484800000
  }
}

// Looking up token:
const tokenData = accessTokens.get("abc123token");
// Returns: { user: "user1", clientId: "client_123", expiresAt: 1704481200000 }
```

---

```javascript
  if (!tokenData || tokenData.expiresAt < Date.now()) {
    return res.status(403).json({ error: 'Invalid or expired OAuth token' });
  }
```

**Expiration Check Explained:**

```javascript
Date.now()              // Current time: 1704481500000 (milliseconds since 1970)
tokenData.expiresAt     // Token expires: 1704481200000

// If token expired:
1704481200000 < 1704481500000  // true → Token is expired

// If token still valid:
1704485000000 < 1704481500000  // false → Token is still good
```

**Logical OR with Expiration:**
```javascript
if (!tokenData || tokenData.expiresAt < Date.now())

// Breaks down to:
if (!tokenData) {
  // Token doesn't exist in our database
  return error;
}
if (tokenData.expiresAt < Date.now()) {
  // Token exists but has expired
  return error;
}
```

**Why check both?**
- `!tokenData`: Handles invalid/non-existent tokens
- `tokenData.expiresAt < Date.now()`: Handles expired tokens

---

### Section 5: Authentication Endpoints

#### JWT Login Endpoint

```javascript
app.post('/auth/login', (req, res) => {
```

**Route Definition:**
- `app.post()`: Only accepts POST requests (not GET, PUT, DELETE)
- `'/auth/login'`: URL path
- `(req, res) => {}`: Handler function

**Why POST for login?**
```javascript
// POST - SECURE ✓
// Data in request body (encrypted with HTTPS)
POST /auth/login
Body: {"username":"john","password":"secret123"}

// GET - INSECURE ✗
// Credentials visible in URL
GET /auth/login?username=john&password=secret123
// URLs are logged in browser history, server logs, proxy servers!
```

---

```javascript
  const { username, password } = req.body;
```

**Object Destructuring:**

```javascript
// Without destructuring:
const username = req.body.username;
const password = req.body.password;

// With destructuring (cleaner):
const { username, password } = req.body;

// If req.body is:
{ username: "john", password: "secret123", rememberMe: true }

// Then:
username = "john"
password = "secret123"
// rememberMe is ignored
```

**Where does `req.body` come from?**
- Remember `app.use(express.json())`? That middleware parses the JSON and creates `req.body`

---

```javascript
  const user = users.get(username);
```

**Database Lookup Simulation:**

In production, this would be:
```javascript
// MongoDB with Mongoose:
const user = await User.findOne({ username });

// PostgreSQL with Sequelize:
const user = await User.findOne({ where: { username } });

// MySQL with plain SQL:
const [rows] = await db.query('SELECT * FROM users WHERE username = ?', [username]);
const user = rows[0];
```

---

```javascript
  if (!user || user.password !== password) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
```

**Security Best Practice - Vague Error Messages:**

```javascript
// GOOD - Same message for both cases
if (!user || user.password !== password) {
  return res.status(401).json({ error: 'Invalid credentials' });
}

// BAD - Reveals if username exists
if (!user) {
  return res.status(401).json({ error: 'Username not found' });
}
if (user.password !== password) {
  return res.status(401).json({ error: 'Wrong password' });
}
```

**Why is specific error messages bad?**
- Attackers can enumerate valid usernames
- They know "username exists, just need to crack password"

**Password Comparison:**
```javascript
user.password !== password  // Plain text comparison (for demo only!)
```

**In production, use password hashing:**
```javascript
const bcrypt = require('bcrypt');

// Storing password:
const hashedPassword = await bcrypt.hash(password, 10);

// Verifying password:
const isValid = await bcrypt.compare(password, user.hashedPassword);
```

---

```javascript
  const token = jwt.sign(
    { username, iat: Math.floor(Date.now() / 1000) },
    JWT_SECRET,
    { expiresIn: '1h' }
  );
```

**JWT Creation Explained:**

**Argument 1: Payload (data to encode)**
```javascript
{ 
  username: 'john',                        // Custom data
  iat: Math.floor(Date.now() / 1000)      // Issued at (optional, added automatically)
}
```

**Why `Math.floor(Date.now() / 1000)`?**
- `Date.now()` returns milliseconds: 1704481500000
- JWT timestamps use seconds: 1704481500
- `Math.floor()` removes decimals

**Argument 2: Secret key**
```javascript
JWT_SECRET  // Used to sign the token
```

**Argument 3: Options**
```javascript
{ expiresIn: '1h' }  // Token expires in 1 hour
```

**Other option formats:**
```javascript
{ expiresIn: '7d' }        // 7 days
{ expiresIn: '30m' }       // 30 minutes
{ expiresIn: '2h' }        // 2 hours
{ expiresIn: 3600 }        // 3600 seconds = 1 hour
{ expiresIn: '1d' }        // 1 day
```

**What does the token look like?**
```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VybmFtZSI6ImpvaG4iLCJpYXQiOjE3MDQ0ODE1MDAsImV4cCI6MTcwNDQ4NTEwMH0.4Hb-8ehFNxjGvF9VF6C8vHN5F7C3hV3L9J3C8W9N4Qk
└────────── Header ──────────┘ └────────────────── Payload ──────────────────┘ └──────────── Signature ────────────┘
```

**JWT Structure:**
1. **Header**: Algorithm and token type
2. **Payload**: Your data (base64 encoded, NOT encrypted!)
3. **Signature**: Proves token wasn't modified

---

```javascript
  res.json({ token, expiresIn: 3600 });
});
```

**Response Format:**

```javascript
// Sent to client:
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expiresIn": 3600
}
```

**Client stores and uses token:**
```javascript
// Frontend JavaScript:
const response = await fetch('/auth/login', {...});
const { token } = await response.json();

// Store token
localStorage.setItem('token', token);

// Use token in subsequent requests
fetch('/api/data', {
  headers: {
    'Authorization': `Bearer ${token}`
  }
});
```

---

#### OAuth Authorization Endpoint

```javascript
app.get('/oauth/authorize', (req, res) => {
```

**Why GET not POST?**
- User's browser is redirected here by the client app
- Redirects use GET requests
- URL contains authorization parameters

**Typical OAuth flow:**
```
1. User clicks "Login with MyApp" on ThirdPartyApp
2. Browser redirects to: 
   https://myapp.com/oauth/authorize?client_id=123&redirect_uri=...
3. User sees: "ThirdPartyApp wants to access your data. Allow?"
4. User clicks "Allow"
5. Server generates code and redirects back to ThirdPartyApp
```

---

```javascript
  const { client_id, redirect_uri, response_type, state } = req.query;
```

**Query Parameters Explained:**

```javascript
// URL:
/oauth/authorize?client_id=abc&redirect_uri=http://localhost:3000/callback&response_type=code&state=xyz

// req.query becomes:
{
  client_id: "abc",
  redirect_uri: "http://localhost:3000/callback",
  response_type: "code",
  state: "xyz"
}
```

**OAuth Parameters:**

1. **client_id**: Identifies which app is requesting access
2. **redirect_uri**: Where to send user after authorization
3. **response_type**: What to return (`code` for authorization code flow)
4. **state**: Random string to prevent CSRF attacks (optional but recommended)

**What is the `state` parameter?**
```javascript
// Client generates random string:
const state = randomString();

// Client stores it in session:
sessionStorage.setItem('oauth_state', state);

// Client includes it in authorization URL:
/oauth/authorize?...&state=xyz123

// Server includes it in redirect:
/callback?code=abc&state=xyz123

// Client verifies state matches:
if (state !== sessionStorage.getItem('oauth_state')) {
  // CSRF attack detected!
  throw new Error('State mismatch');
}
```

---

```javascript
  if (response_type !== 'code') {
    return res.status(400).json({ error: 'Unsupported response_type' });
  }
```

**OAuth Response Types:**

- **`code`**: Authorization code flow (most secure, what we implement)
- **`token`**: Implicit flow (less secure, deprecated)
- **`id_token`**: OpenID Connect (identity layer on top of OAuth)

**Why only support 'code'?**
- Most secure flow
- Best for server-side applications
- Separates authorization from authentication

---

```javascript
  const client = oauthClients.get(client_id);
  if (!client || client.redirectUri !== redirect_uri) {
    return res.status(400).json({ error: 'Invalid client or redirect_uri' });
  }
```

**Client Validation:**

```javascript
// Check 1: Does client_id exist?
const client = oauthClients.get(client_id);
if (!client) {
  // Unregistered client trying to use our OAuth
  return error;
}

// Check 2: Does redirect_uri match registered URI?
if (client.redirectUri !== redirect_uri) {
  // Attacker trying to steal authorization codes!
  return error;
}
```

**Why verify redirect_uri?**

**Attack scenario without verification:**
```
1. Attacker creates malicious app at evil.com
2. Attacker tricks user to visit:
   /oauth/authorize?client_id=legitimate-app&redirect_uri=https://evil.com
3. User approves (thinks it's legitimate)
4. Authorization code sent to evil.com
5. Attacker steals code and accesses user's data!
```

**With redirect_uri verification:**
```
1. Attacker tries same attack
2. Server checks: does redirect_uri match registered value?
3. NO! Registered: https://legit-app.com, Requested: https://evil.com
4. Request rejected ✓
```

---

```javascript
  const code = crypto.randomBytes(32).toString('hex');
```

**Secure Random Generation:**

```javascript
crypto.randomBytes(32)
// Generates 32 random bytes:
// <Buffer a3 7f 2c 9d ... >

.toString('hex')
// Converts to hexadecimal string:
// "a37f2c9d8b4e1f6c..." (64 characters)
```

**Why 32 bytes?**
- 32 bytes = 256 bits
- Provides 2^256 possible combinations
- Astronomically secure (more combinations than atoms in universe!)

**Format comparison:**
```javascript
crypto.randomBytes(32).toString('hex')     // 64 chars: a37f2c9d8b4e...
crypto.randomBytes(32).toString('base64')  // 44 chars: o38snYtO...
crypto.randomBytes(32).toString('ascii')   // 32 chars: (binary, hard to read)
```

---

```javascript
  authorizationCodes.set(code, {
    clientId: client_id,
    expiresAt: Date.now() + 600000,
    user: 'user1'
  });
```

**Authorization Code Storage:**

```javascript
// Map structure after storing:
authorizationCodes = {
  "a37f2c9d8b4e1f6c...": {
    clientId: "client_123",
    expiresAt: 1704482100000,  // Current time + 10 minutes
    user: "user1"
  }
}
```

**Expiration Calculation:**
```javascript
Date.now()              // 1704481500000 (current time in ms)
+ 600000                // 600,000 ms = 10 minutes
= 1704482100000         // Expiration time
```

**Why 10 minutes?**
- Short enough to limit damage if code is stolen
- Long enough for user to complete the flow
- OAuth spec recommends maximum 10 minutes

---

```javascript
  const redirectUrl = `${redirect_uri}?code=${code}${state ? '&state=' + state : ''}`;
```

**URL Building with Template Literals:**

```javascript
// Example values:
redirect_uri = "http://localhost:3000/callback"
code = "a37f2c9d8b4e1f6c..."
state = "xyz123"

// Result:
"http://localhost:3000/callback?code=a37f2c9d8b4e1f6c...&state=xyz123"
```

**Conditional State Parameter:**
```javascript
${state ? '&state=' + state : ''}

// If state exists:
state = "xyz123"
Result: "&state=xyz123"

// If state is undefined/null/empty:
state = undefined
Result: "" (empty string)
```

**Ternary Operator Breakdown:**
```javascript
condition ? valueIfTrue : valueIfFalse

state ? '&state=' + state : ''
└───┘   └──────────────┘   └┘
 Is     If yes, add      If no,
state   state param    add nothing
truthy?
```

---

```javascript
  res.json({ 
    message: 'In production, redirect to:', 
    redirectUrl,
    code 
  });
});
```

**Production vs Development:**

**In development (our code):**
```javascript
res.json({ redirectUrl: "http://...", code: "abc..." });
// Returns JSON for testing
```

**In production (real OAuth):**
```javascript
res.redirect(redirectUrl);
// HTTP 302 redirect - browser automatically follows
```

**What happens in production:**
```
1. User approves authorization
2. Server: res.redirect('http://client-app.com/callback?code=abc')
3. Browser automatically navigates to client-app.com/callback
4. Client app receives code from URL
5. Client app exchanges code for access token
```

---

#### OAuth Token Exchange Endpoint

```javascript
app.post('/oauth/token', (req, res) => {
```

**Why POST?**
- Contains sensitive data (client_secret, authorization code)
- Data in body (more secure than URL)
- Cannot be accidentally bookmarked/cached

---

```javascript
  const { grant_type, code, client_id, client_secret, redirect_uri } = req.body;
```

**OAuth Token Request Parameters:**

```javascript
// Client sends:
{
  "grant_type": "authorization_code",
  "code": "a37f2c9d8b4e...",
  "client_id": "client_123",
  "client_secret": "secret_123",
  "redirect_uri": "http://localhost:3000/callback"
}
```

**Parameter Purposes:**

1. **grant_type**: Type of OAuth flow (authorization_code, refresh_token, etc.)
2. **code**: The authorization code from previous step
3. **client_id**: Identifies the client application
4. **client_secret**: Authenticates the client application (like a password)
5. **redirect_uri**: Must match the one from authorization request

---

```javascript
  if (grant_type !== 'authorization_code') {
    return res.status(400).json({ error: 'Unsupported grant_type' });
  }
```

**OAuth Grant Types:**

- **authorization_code**: Standard flow (what we implement)
- **refresh_token**: Exchange refresh token for new access token
- **client_credentials**: Machine-to-machine authentication
- **password**: User provides credentials directly (not recommended)

---

```javascript
  const client = oauthClients.get(client_id);
  if (!client || client.secret !== client_secret || client.redirectUri !== redirect_uri) {
    return res.status(401).json({ error: 'Invalid client credentials' });
  }
```

**Triple Validation:**

```javascript
// Validation 1: Client exists?
!client

// Validation 2: Secret matches?
client.secret !== client_secret

// Validation 3: Redirect URI matches?
client.redirectUri !== redirect_uri
```

**Why all three checks?**

1. **Client exists**: Prevents unregistered apps
2. **Secret matches**: Authenticates the client app
3. **Redirect URI matches**: Prevents authorization code theft

**Attack scenario this prevents:**
```
1. Attacker steals authorization code (intercepts URL)
2. Attacker tries to exchange code for access token
3. Attacker doesn't have client_secret ✗
4. Request rejected!
```

---

```javascript
  const authCode = authorizationCodes.get(code);
  if (!authCode || authCode.expiresAt < Date.now() || authCode.clientId !== client_id) {
    return res.status(400).json({ error: 'Invalid or expired authorization code' });
  }
```

**Authorization Code Validation:**

```javascript
// Check 1: Code exists?
!authCode

// Check 2: Code hasn't expired?
authCode.expiresAt < Date.now()

// Check 3: Code belongs to this client?
authCode.clientId !== client_id
```

**Why check client_id again?**
Prevents code reuse by different clients:
```
1. AppA gets code: abc123
2. AppB tries to use AppA's code
3. authCode.clientId = "app_a_id"
4. client_id = "app_b_id"
5. Mismatch! Request rejected ✗
```

---

```javascript
  authorizationCodes.delete(code);
```

**Single-Use Codes:**

```javascript
// Before delete:
authorizationCodes = {
  "abc123": { clientId: "...", user: "...", expiresAt: ... }
}

// After delete:
authorizationCodes = {}

// If someone tries to use the same code again:
authorizationCodes.get("abc123") = undefined ✗
```

**Why single-use?**
- Prevents replay attacks
- If code is stolen, it can only be used once
- OAuth spec requires codes be single-use

---

```javascript
  const accessToken = crypto.randomBytes(32).toString('hex');
  accessTokens.set(accessToken, {
    user: authCode.user,
    clientId: client_id,
    expiresAt: Date.now() + 3600000
  });
```

**Access Token Generation:**

```javascript
// Create secure random token:
accessToken = "b48d3c7a9f2e..."

// Store with metadata:
accessTokens = {
  "b48d3c7a9f2e...": {
    user: "user1",           // From authorization code
    clientId: "client_123",  // Which app has access
    expiresAt: 1704485100000 // 1 hour from now
  }
}
```

**Expiration: 3,600,000 ms = 1 hour**

---

```javascript
  res.json({
    access_token: accessToken,
    token_type: 'Bearer',
    expires_in: 3600
  });
});
```

**Standard OAuth Token Response:**

```javascript
{
  "access_token": "b48d3c7a9f2e...",  // Token to use for API calls
  "token_type": "Bearer",              // How to use the token
  "expires_in": 3600                   // Seconds until expiration
}
```

**Client uses this token:**
```javascript
// Store token
const { access_token } = await response.json();

// Make API calls
fetch('/api/oauth/data', {
  headers: {
    'Authorization': `Bearer ${access_token}`
  }
});
```

---

### Section 6: Protected Endpoints

#### API Key Protected Endpoint

```javascript
app.get('/api/apikey/data', apiKeyAuth, (req, res) => {
```

**Middleware Order Matters:**

```javascript
app.get('/path', middleware1, middleware2, handler)
                      ↓           ↓          ↓
                   Runs 1st    Runs 2nd   Runs last
```

**Execution Flow:**
```
Request → apiKeyAuth (validates key) → Route handler (returns data)
             ↓ (if invalid)
          401/403 error ✗
```

---

```javascript
  res.json({
    message: 'Success! Authenticated via API Key',
    authMethod: req.authMethod,
    data: { resource: 'API Key protected data' }
  });
});
```

**Response Structure:**

```javascript
{
  "message": "Success! Authenticated via API Key",
  "authMethod": "API_KEY",        // Set by middleware
  "data": {
    "resource": "API Key protected data"
  }
}
```

**Remember:** `req.authMethod` was set by the middleware:
```javascript
// In apiKeyAuth middleware:
req.authMethod = 'API_KEY';
```

---

#### JWT Protected Endpoint

```javascript
app.get('/api/jwt/data', jwtAuth, (req, res) => {
  res.json({
    message: 'Success! Authenticated via JWT',
    authMethod: req.authMethod,
    user: req.user,
    data: { resource: 'JWT protected data' }
  });
});
```

**Additional User Data:**

```javascript
{
  "message": "Success! Authenticated via JWT",
  "authMethod": "JWT",
  "user": {                        // Decoded from JWT token
    "username": "user1",
    "iat": 1704481500,
    "exp": 1704485100
  },
  "data": {
    "resource": "JWT protected data"
  }
}
```

**User object contents:**
- `username`: From JWT payload
- `iat`: Issued at timestamp
- `exp`: Expiration timestamp

---

#### OAuth Protected Endpoint

```javascript
app.get('/api/oauth/data', oauthAuth, (req, res) => {
  res.json({
    message: 'Success! Authenticated via OAuth',
    authMethod: req.authMethod,
    user: req.user,
    data: { resource: 'OAuth protected data' }
  });
});
```

**OAuth Response:**

```javascript
{
  "message": "Success! Authenticated via OAuth",
  "authMethod": "OAUTH",
  "user": "user1",                // From token metadata
  "data": {
    "resource": "OAuth protected data"
  }
}
```

---

#### Public Endpoint

```javascript
app.get('/api/public', (req, res) => {
  res.json({
    message: 'This is a public endpoint',
    data: { info: 'No authentication required' }
  });
});
```

**No Middleware:**
- Anyone can access
- No authentication checks
- Useful for public data, health checks, documentation

---

### Section 7: Server Startup

```javascript
app.listen(PORT, () => {
```

**What `app.listen()` does:**

1. Binds the server to a port (3000)
2. Starts listening for incoming HTTP requests
3. Executes callback function when ready

**Callback function:**
```javascript
() => { console.log('Server started!'); }
```
- Runs once when server successfully starts
- Perfect place for startup logs

---

```javascript
  console.log(`\n🚀 API Server running on http://localhost:${PORT}\n`);
```

**Template Literals for Dynamic Strings:**

```javascript
// Template literal (backticks):
`http://localhost:${PORT}`

// Result if PORT = 3000:
"http://localhost:3000"

// Equivalent to:
"http://localhost:" + PORT

// Supports multiple variables:
`User ${username} logged in at ${time}`
```

**Escape Sequences:**
- `\n`: Newline (creates blank line)
- `\t`: Tab
- `\\`: Backslash
- `\"`: Quote

---

```javascript
  console.log('Available endpoints:');
  console.log('  POST /auth/login - Get JWT token');
  console.log('  GET  /oauth/authorize - OAuth authorization');
  // ... more endpoints
```

**Developer Experience:**

Helpful console output makes development easier:
```
🚀 API Server running on http://localhost:3000

Available endpoints:
  POST /auth/login - Get JWT token
  GET  /oauth/authorize - OAuth authorization
  POST /oauth/token - Exchange OAuth code for token
  GET  /api/apikey/data - Protected by API Key
  GET  /api/jwt/data - Protected by JWT
  GET  /api/oauth/data - Protected by OAuth
  GET  /api/public - Public endpoint

Test credentials:
  Username: user1, Password: password123
  API Key: api_key_12345
  OAuth Client ID: client_123, Secret: secret_123
```

---

## Authentication Methods Deep Dive

### API Key Authentication

**How It Works:**
```
Client → Includes API key in header → Server validates → Access granted
```

**Pros:**
✅ Simple to implement
✅ No login required
✅ Good for server-to-server communication
✅ Easy to revoke (remove from valid keys)

**Cons:**
❌ Key can be stolen if transmitted over HTTP
❌ No user identity information
❌ No expiration (unless manually managed)
❌ If leaked, valid until revoked

**Use Cases:**
- Third-party API integrations
- Internal microservices
- Developer tools and CLIs
- Webhooks

**Example Request:**
```bash
curl -H "X-API-Key: api_key_12345" http://localhost:3000/api/apikey/data
```

---

### JWT Authentication

**How It Works:**
```
1. User logs in with credentials
2. Server creates JWT token
3. Client stores token
4. Client includes token in subsequent requests
5. Server verifies token signature
6. Access granted
```

**JWT Structure:**
```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9  ← Header (base64)
.
eyJ1c2VybmFtZSI6ImpvaG4iLCJpYXQi...   ← Payload (base64)
.
4Hb-8ehFNxjGvF9VF6C8vHN5F7C3hV3...     ← Signature (encrypted)
```

**Pros:**
✅ Stateless (no server-side session storage)
✅ Contains user information
✅ Supports expiration
✅ Works across domains (CORS-friendly)
✅ Scalable (no session database needed)

**Cons:**
❌ Token size larger than session ID
❌ Cannot be invalidated before expiration (unless using blacklist)
❌ Payload is readable (base64, not encrypted)
❌ If secret is leaked, all tokens compromised

**Use Cases:**
- Single Page Applications (SPAs)
- Mobile apps
- Microservices authentication
- API authentication with user context

**Example Flow:**
```bash
# 1. Login
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"user1","password":"password123"}'

# Response: {"token":"eyJhbGc...","expiresIn":3600}

# 2. Access protected resource
curl -H "Authorization: Bearer eyJhbGc..." \
  http://localhost:3000/api/jwt/data
```

---

### OAuth 2.0 Authentication

**How It Works:**
```
1. User clicks "Login with MyApp" on ThirdPartyApp
2. Redirected to MyApp authorization page
3. User approves access
4. MyApp redirects back with authorization code
5. ThirdPartyApp exchanges code for access token
6. ThirdPartyApp uses access token to access resources
```

**OAuth Roles:**
- **Resource Owner**: The user
- **Client**: The third-party application
- **Authorization Server**: Issues tokens (our OAuth endpoints)
- **Resource Server**: Holds protected resources (our API endpoints)

**Authorization Code Flow:**
```
User → Client App → Authorization Server → User approves
                                              ↓
Client App ← Authorization Code ←────────────┘
     ↓
     └→ Exchange code for access token
           ↓
        Access Token → Use to access resources
```

**Pros:**
✅ Secure delegation (no password sharing)
✅ Limited scope (can request specific permissions)
✅ Refresh tokens for long-term access
✅ Industry standard
✅ User maintains control

**Cons:**
❌ Complex to implement
❌ Multiple redirects
❌ Requires state management
❌ More network requests

**Use Cases:**
- "Login with Google/Facebook/GitHub"
- Third-party app integration
- API access delegation
- Mobile app authentication

**Example Flow:**
```bash
# 1. Get authorization code
curl "http://localhost:3000/oauth/authorize?client_id=client_123&redirect_uri=http://localhost:3000/callback&response_type=code"

# Response: {"code":"a37f2c9d...","redirectUrl":"..."}

# 2. Exchange code for token
curl -X POST http://localhost:3000/oauth/token \
  -H "Content-Type: application/json" \
  -d '{
    "grant_type":"authorization_code",
    "code":"a37f2c9d...",
    "client_id":"client_123",
    "client_secret":"secret_123",
    "redirect_uri":"http://localhost:3000/callback"
  }'

# Response: {"access_token":"b48d3c7a...","token_type":"Bearer","expires_in":3600}

# 3. Access protected resource
curl -H "Authorization: Bearer b48d3c7a..." \
  http://localhost:3000/api/oauth/data
```

---

## API Endpoints Reference

### Authentication Endpoints

#### POST /auth/login
**Purpose:** Authenticate user and get JWT token

**Request:**
```json
{
  "username": "user1",
  "password": "password123"
}
```

**Success Response (200):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expiresIn": 3600
}
```

**Error Response (401):**
```json
{
  "error": "Invalid credentials"
}
```

---

### OAuth Endpoints

#### GET /oauth/authorize
**Purpose:** Get authorization code (step 1 of OAuth flow)

**Query Parameters:**
- `client_id`: Your client application ID
- `redirect_uri`: Where to redirect after authorization
- `response_type`: Must be "code"
- `state`: (Optional) Random string for CSRF protection

**Example:**
```
/oauth/authorize?client_id=client_123&redirect_uri=http://localhost:3000/callback&response_type=code&state=xyz
```

**Success Response (200):**
```json
{
  "code": "a37f2c9d8b4e1f6c...",
  "redirectUrl": "http://localhost:3000/callback?code=a37f2c9d8b4e1f6c...&state=xyz",
  "message": "In production, redirect to:"
}
```

---

#### POST /oauth/token
**Purpose:** Exchange authorization code for access token (step 2)

**Request:**
```json
{
  "grant_type": "authorization_code",
  "code": "a37f2c9d8b4e1f6c...",
  "client_id": "client_123",
  "client_secret": "secret_123",
  "redirect_uri": "http://localhost:3000/callback"
}
```

**Success Response (200):**
```json
{
  "access_token": "b48d3c7a9f2e...",
  "token_type": "Bearer",
  "expires_in": 3600
}
```

---

### Protected API Endpoints

#### GET /api/apikey/data
**Authentication:** API Key (X-API-Key header)

**Request:**
```bash
curl -H "X-API-Key: api_key_12345" http://localhost:3000/api/apikey/data
```

**Success Response (200):**
```json
{
  "message": "Success! Authenticated via API Key",
  "authMethod": "API_KEY",
  "data": {
    "resource": "API Key protected data"
  }
}
```

---

#### GET /api/jwt/data
**Authentication:** JWT (Authorization: Bearer header)

**Request:**
```bash
curl -H "Authorization: Bearer eyJhbGc..." http://localhost:3000/api/jwt/data
```

**Success Response (200):**
```json
{
  "message": "Success! Authenticated via JWT",
  "authMethod": "JWT",
  "user": {
    "username": "user1",
    "iat": 1704481500,
    "exp": 1704485100
  },
  "data": {
    "resource": "JWT protected data"
  }
}
```

---

#### GET /api/oauth/data
**Authentication:** OAuth Access Token (Authorization: Bearer header)

**Request:**
```bash
curl -H "Authorization: Bearer b48d3c7a..." http://localhost:3000/api/oauth/data
```

**Success Response (200):**
```json
{
  "message": "Success! Authenticated via OAuth",
  "authMethod": "OAUTH",
  "user": "user1",
  "data": {
    "resource": "OAuth protected data"
  }
}
```

---

#### GET /api/public
**Authentication:** None

**Request:**
```bash
curl http://localhost:3000/api/public
```

**Success Response (200):**
```json
{
  "message": "This is a public endpoint",
  "data": {
    "info": "No authentication required"
  }
}
```

---

## Security Considerations

### 1. Never Store Secrets in Code

**❌ Bad:**
```javascript
const JWT_SECRET = 'mysecret123';
```

**✅ Good:**
```javascript
const JWT_SECRET = process.env.JWT_SECRET;
```

**Use .env file:**
```env
JWT_SECRET=a7f3c9d2b8e4f1a6c5d8e7b3f2a9c4d1
PORT=3000
```

---

### 2. Use HTTPS in Production

**Why?**
- HTTP transmits data in plain text
- Anyone on network can read tokens/passwords
- HTTPS encrypts all traffic

**Example attack without HTTPS:**
```
User → [API Key: abc123] → Server
       ↑
   Attacker intercepts
   and steals API key
```

---

### 3. Hash Passwords

**❌ Never store plain text passwords:**
```javascript
users = {
  "john": { password: "password123" }  // ✗ Visible to anyone with database access
}
```

**✅ Always hash passwords:**
```javascript
const bcrypt = require('bcrypt');

// Storing:
const hashedPassword = await bcrypt.hash(password, 10);
users.set(username, { password: hashedPassword });

// Verifying:
const isValid = await bcrypt.compare(inputPassword, user.password);
```

---

### 4. Validate All Input

**❌ Trusting user input:**
```javascript
const username = req.body.username;
// What if username is: "'; DROP TABLE users; --"
```

**✅ Validate and sanitize:**
```javascript
const { username, password } = req.body;

if (!username || username.length < 3 || username.length > 50) {
  return res.status(400).json({ error: 'Invalid username' });
}

if (!password || password.length < 8) {
  return res.status(400).json({ error: 'Password too short' });
}
```

---

### 5. Rate Limiting

Prevent brute force attacks:

```javascript
const rateLimit = require('express-rate-limit');

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 requests per window
  message: 'Too many login attempts, please try again later'
});

app.post('/auth/login', loginLimiter, (req, res) => {
  // Login logic
});
```

---

### 6. Token Expiration

**Always set token expiration:**

```javascript
// JWT
jwt.sign(payload, secret, { expiresIn: '1h' });

// OAuth
accessTokens.set(token, {
  user: 'john',
  expiresAt: Date.now() + 3600000  // 1 hour
});
```

---

### 7. CORS Configuration

Control which domains can access your API:

```javascript
const cors = require('cors');

// Allow specific origins
app.use(cors({
  origin: ['https://myapp.com', 'https://app.myapp.com'],
  credentials: true
}));
```

---

## Testing Guide

### Using cURL

**1. Test JWT Flow:**
```bash
# Login
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"user1","password":"password123"}'

# Save the token from response
TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

# Access protected endpoint
curl -H "Authorization: Bearer $TOKEN" \
  http://localhost:3000/api/jwt/data
```

**2. Test API Key:**
```bash
curl -H "X-API-Key: api_key_12345" \
  http://localhost:3000/api/apikey/data
```

**3. Test OAuth Flow:**
```bash
# Step 1: Get authorization code
curl "http://localhost:3000/oauth/authorize?client_id=client_123&redirect_uri=http://localhost:3000/callback&response_type=code"

# Step 2: Exchange for token (replace CODE with actual code)
curl -X POST http://localhost:3000/oauth/token \
  -H "Content-Type: application/json" \
  -d '{
    "grant_type":"authorization_code",
    "code":"CODE_HERE",
    "client_id":"client_123",
    "client_secret":"secret_123",
    "redirect_uri":"http://localhost:3000/callback"
  }'

# Step 3: Use access token (replace TOKEN)
curl -H "Authorization: Bearer TOKEN" \
  http://localhost:3000/api/oauth/data
```

---

### Using the GUI

1. **Open** `test-gui.html` in your browser
2. **Ensure** server is running (`npm run dev`)
3. **Test each tab:**
   - JWT: Login → Test endpoint
   - API Key: Enter key → Test endpoint
   - OAuth: Follow 3-step process
   - Public: Click test button

---

### Using Postman

**1. Create Collection:**
- New Collection: "Multi-Auth API"

**2. Add Requests:**

**JWT Login:**
- Method: POST
- URL: `http://localhost:3000/auth/login`
- Body: raw JSON
```json
{
  "username": "user1",
  "password": "password123"
}
```

**JWT Protected:**
- Method: GET
- URL: `http://localhost:3000/api/jwt/data`
- Headers: `Authorization: Bearer {{token}}`

---

## Troubleshooting

### Common Errors

#### "Cannot find module 'express'"
**Solution:**
```bash
npm install express jsonwebtoken
```

---

#### "Port 3000 already in use"
**Solutions:**

**Option 1: Change port**
```javascript
const PORT = 3001;  // Change to different port
```

**Option 2: Kill process (Windows)**
```powershell
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

---

#### "Invalid JWT token"
**Possible causes:**
1. Token expired
2. Wrong secret key
3. Token format incorrect
4. Token modified/corrupted

**Debug:**
```javascript
try {
  const decoded = jwt.verify(token, JWT_SECRET);
  console.log(decoded);
} catch (err) {
  console.log('JWT Error:', err.message);
}
```

---

#### "CORS Error" in browser
**Add CORS middleware:**
```javascript
const cors = require('cors');
app.use(cors());
```

---

#### Request hangs/no response
**Check:**
1. Did you call `next()` in middleware?
2. Did you send a response?
3. Is server actually running?

---

## Next Steps

### For Production

1. **Database Integration:**
```javascript
// Replace Maps with MongoDB:
const User = require('./models/User');
const user = await User.findOne({ username });
```

2. **Environment Variables:**
```javascript
require('dotenv').config();
const JWT_SECRET = process.env.JWT_SECRET;
```

3. **Password Hashing:**
```javascript
const bcrypt = require('bcrypt');
const hashedPassword = await bcrypt.hash(password, 10);
```

4. **Input Validation:**
```javascript
const { body, validationResult } = require('express-validator');
```

5. **Logging:**
```javascript
const winston = require('winston');
logger.info('User logged in:', username);
```

6. **Error Handling:**
```javascript
app.use((err, req, res, next) => {
  logger.error(err.stack);
  res.status(500).json({ error: 'Server error' });
});
```

---

## Glossary

**API (Application Programming Interface)**: Interface for software to communicate

**Authentication**: Verifying identity ("Who are you?")

**Authorization**: Checking permissions ("What can you do?")

**Bearer Token**: Token sent in Authorization header as "Bearer <token>"

**CORS (Cross-Origin Resource Sharing)**: Browser security for cross-domain requests

**Middleware**: Functions that run before route handlers

**OAuth**: Authorization framework for delegated access

**REST (REpresentational State Transfer)**: Architectural style for APIs

**Token**: Piece of data representing authentication/authorization

**JWT (JSON Web Token)**: Self-contained token with encoded data

---

This completes the comprehensive documentation! Use this as a reference while building and extending your API. 🚀