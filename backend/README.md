# Backend - Buyer Portal (Restructured with Prisma ORM)

## 🎯 Overview
This backend has been **completely restructured** using **Prisma ORM** with clean architecture principles for better maintainability, scalability, and interview readiness.

## 🏗️ Architecture

### Clean Architecture Pattern
```
backend/
├── prisma/
│   └── schema.prisma          # Database schema (ORM models)
├── src/
│   ├── config/
│   │   └── prisma.js          # Prisma client singleton
│   ├── controllers/           # HTTP request handlers (thin layer)
│   │   ├── auth.controller.js
│   │   ├── property.controller.js
│   │   └── favourite.controller.js
│   ├── services/              # Business logic (core functionality)
│   │   ├── auth.service.js
│   │   ├── property.service.js
│   │   └── favourite.service.js
│   ├── routes/                # API route definitions
│   │   ├── auth.routes.js
│   │   ├── property.routes.js
│   │   └── favourite.routes.js
│   ├── middleware/            # Express middleware
│   │   ├── auth.middleware.js
│   │   ├── errorHandler.js
│   │   └── validation.js
│   ├── utils/                 # Utility functions
│   │   ├── errors.js          # Custom error classes
│   │   └── response.js        # Response formatters
│   ├── app.js                 # Express app configuration
│   └── server.js              # Server entry point
├── .env
├── package.json
└── README.md
```

## ✨ Key Improvements

### 1. **ORM instead of Raw SQL**
- ✅ **Before**: `pool.query('SELECT * FROM users WHERE email = $1', [email])`
- ✅ **After**: `prisma.user.findUnique({ where: { email } })`

### 2. **Separation of Concerns**
- **Controllers**: Handle HTTP requests/responses (thin)
- **Services**: Contain business logic (reusable)
- **Middleware**: Authentication, validation, error handling
- **Routes**: Define API endpoints

### 3. **Custom Error Handling**
- Centralized error management
- Custom error classes (ValidationError, UnauthorizedError, etc.)
- Consistent error responses
- Prisma error handling (P2002, P2025, etc.)

### 4. **Type Safety & Auto-completion**
- Prisma provides TypeScript-like IntelliSense in JavaScript
- Reduces runtime errors
- Better developer experience

## 🚀 Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Generate Prisma Client
```bash
npx prisma generate
```

### 3. Sync Database Schema (Important!)
Since your database already exists, pull the schema:
```bash
npx prisma db pull
```

This will introspect your existing PostgreSQL database and update `schema.prisma` to match.

**OR** if you want Prisma to manage your schema:
```bash
npx prisma db push
```

### 4. Start Development Server
```bash
npm run dev
```

## 📚 Available Scripts

```bash
npm start              # Production server
npm run dev            # Development with nodemon
npm run prisma:generate # Generate Prisma Client
npm run prisma:studio   # Open Prisma Studio (DB GUI)
npm run prisma:pull     # Pull schema from database
npm run prisma:push     # Push schema to database
```

## 🔗 API Endpoints

### Authentication
```
POST   /api/register      # Register new user
POST   /api/login         # Login user
GET    /api/me            # Get current user (protected)
```

### Properties
```
GET    /api/properties       # Get all properties (with favourite flags)
GET    /api/properties/:id   # Get single property
```

### Favourites
```
GET    /api/favourites              # Get user's favourites
POST   /api/favourites/:propertyId  # Add to favourites
DELETE /api/favourites/:propertyId  # Remove from favourites
POST   /api/favourites/:propertyId/toggle  # Toggle favourite
```

## 📦 Database Models (Prisma Schema)

### User
```prisma
model User {
  id           Int         @id @default(autoincrement())
  name         String
  email        String      @unique
  passwordHash String      @map("password_hash")
  role         String      @default("buyer")
  createdAt    DateTime    @default(now())
  favourites   Favourite[]
}
```

### Property
```prisma
model Property {
  id         Int         @id @default(autoincrement())
  title      String
  location   String
  price      Int
  imageUrl   String?
  favourites Favourite[]
}
```

### Favourite
```prisma
model Favourite {
  id         Int      @id @default(autoincrement())
  userId     Int
  propertyId Int
  createdAt  DateTime @default(now())
  
  user     User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  property Property @relation(fields: [propertyId], references: [id], onDelete: Cascade)
  
  @@unique([userId, propertyId])
}
```

## 🎓 Interview Talking Points

### Why Prisma ORM?
1. **Developer Productivity**: Auto-completion, type safety, less boilerplate
2. **Maintainability**: Clean queries without SQL strings
3. **Relations**: Automatic joins and eager/lazy loading
4. **Migrations**: Version-controlled schema changes
5. **Modern**: Industry-standard tool (used by Vercel, AWS, etc.)

### Clean Architecture Benefits
1. **Testability**: Services can be tested independently
2. **Scalability**: Easy to add new features
3. **Maintainability**: Clear separation of concerns
4. **Reusability**: Business logic is decoupled from HTTP layer

### ORM vs Raw SQL (Be Prepared to Discuss)
| Use Case | Best Choice |
|----------|-------------|
| Simple CRUD | ORM ✅ |
| Complex joins | SQL ✅ |
| Performance tuning | SQL ✅ |
| Fast development | ORM ✅ |
| Type safety | ORM ✅ |

**Interview Answer**:
> "I used Prisma ORM to improve developer productivity and code maintainability. It provides type safety, auto-completion, and cleaner code compared to raw SQL. However, I understand that for complex queries or performance-critical operations, raw SQL might be more appropriate. Prisma also allows raw queries when needed via `prisma.$queryRaw`."

## 🔧 Development Tools

### Prisma Studio
Visual database browser:
```bash
npm run prisma:studio
```
Opens at `http://localhost:5555`

### Environment Variables
Create `.env` file:
```env
PORT=3000
NODE_ENV=development
JWT_SECRET=your_super_secret_key_change_this
DATABASE_URL=postgresql://postgres:Milan&123@localhost:5432/buyer_portal
CORS_ORIGIN=http://localhost:5173
```

## 🐛 Error Handling

### Custom Error Classes
```javascript
// Validation Error (400)
throw new ValidationError('Email is required');

// Unauthorized (401)
throw new UnauthorizedError('Invalid token');

// Not Found (404)
throw new NotFoundError('User not found');

// Conflict (409)
throw new ConflictError('Email already exists');
```

### Prisma Errors
Automatically handled:
- `P2002`: Unique constraint violation → 409 Conflict
- `P2025`: Record not found → 404 Not Found

## 🎯 Code Examples

### Service Layer (Business Logic)
```javascript
// services/auth.service.js
async login(credentials) {
  const { email, password } = credentials;
  
  // Find user with Prisma
  const user = await prisma.user.findUnique({
    where: { email }
  });
  
  // Verify credentials
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new UnauthorizedError('Invalid credentials');
  }
  
  // Generate token
  return { token, user };
}
```

### Controller Layer (HTTP Handling)
```javascript
// controllers/auth.controller.js
async login(req, res, next) {
  try {
    const result = await authService.login(req.body);
    return successResponse(res, result, 'Login successful');
  } catch (error) {
    next(error);
  }
}
```

## 📊 Response Format

### Success Response
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "jwt_token_here",
    "user": { ... }
  }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Invalid credentials"
}
```

## 🔒 Security Features

1. **Password Hashing**: bcrypt with salt rounds
2. **JWT Authentication**: 7-day expiry
3. **Input Validation**: Custom validation middleware
4. **Error Handling**: No sensitive data leaks
5. **CORS**: Configured origin
6. **SQL Injection**: Protected by Prisma ORM

## 🚀 Next Steps

1. ✅ Run `npx prisma generate`
2. ✅ Run `npx prisma db pull` (to sync with existing DB)
3. ✅ Test endpoints with Postman/Thunder Client
4. ✅ Open Prisma Studio to view data
5. ✅ Update frontend to use new endpoints

## 📝 Migration from Old Code

### Old (Raw SQL)
```javascript
const result = await pool.query(
  'SELECT * FROM users WHERE email = $1',
  [email]
);
const user = result.rows[0];
```

### New (Prisma ORM)
```javascript
const user = await prisma.user.findUnique({
  where: { email }
});
```

## 🎉 Benefits Summary

✅ **Cleaner Code**: No SQL strings in business logic  
✅ **Type Safety**: Auto-completion and error prevention  
✅ **Maintainability**: Clear separation of concerns  
✅ **Scalability**: Easy to extend and test  
✅ **Professional**: Industry-standard architecture  
✅ **Interview-Ready**: Shows advanced understanding  

---

**Made with ❤️ using Prisma ORM & Clean Architecture**
