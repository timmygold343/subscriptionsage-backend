# SubscriptionSage Backend

Backend API for SubscriptionSage - Premium UI Components Platform

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- PostgreSQL database
- npm or yarn

### Installation

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Set up environment variables**
   ```bash
   cp env.example .env
   # Edit .env with your actual values
   ```

3. **Set up the database**
   ```bash
   npm run db:push
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```

5. **Build for production**
   ```bash
   npm run build
   npm start
   ```

## 📁 Project Structure

```
backend/
├── index.ts              # Server entry point
├── routes.ts             # API routes
├── db.ts                 # Database connection
├── storage.ts            # Database operations
├── paypal.ts             # PayPal integration
├── shared/               # Shared schemas
│   └── schema.ts         # Database schemas
├── drizzle.config.ts     # Database configuration
└── package.json          # Dependencies
```

## 🔧 Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `DATABASE_URL` | PostgreSQL connection string | Yes |
| `SESSION_SECRET` | JWT secret key | Yes |
| `PAYPAL_CLIENT_ID` | PayPal client ID | Yes |
| `PAYPAL_CLIENT_SECRET` | PayPal client secret | Yes |
| `PAYSTACK_SECRET_KEY` | Paystack secret key | Yes |
| `PORT` | Server port (default: 5000) | No |
| `FRONTEND_URL` | Frontend URL for CORS | No |

## 🛠️ API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user

### Templates
- `GET /api/templates` - Get all templates
- `GET /api/templates/:id` - Get template by ID
- `POST /api/templates` - Create template (admin)
- `DELETE /api/templates/:id` - Delete template (admin)
- `GET /api/templates/:id/download` - Download template (subscribers)

### Favorites
- `GET /api/favorites` - Get user favorites
- `POST /api/favorites` - Add favorite
- `DELETE /api/favorites/:templateId` - Remove favorite

### Payments
- `POST /api/paystack/initialize` - Initialize Paystack payment
- `GET /api/paystack/verify/:reference` - Verify Paystack payment
- `POST /api/paystack/webhook` - Paystack webhook
- `GET /api/paypal/setup` - Setup PayPal
- `POST /api/paypal/order` - Create PayPal order
- `POST /api/paypal/order/:orderID/capture` - Capture PayPal order

### Admin
- `GET /api/admin/stats` - Get admin statistics

### Health
- `GET /health` - Health check

## 🚀 Deployment

### Railway
1. Connect your GitHub repository
2. Set environment variables
3. Deploy automatically

### Render
1. Create new Web Service
2. Connect repository
3. Set build command: `npm run build`
4. Set start command: `npm start`
5. Add environment variables

### Docker
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 5000
CMD ["npm", "start"]
```

## 📝 Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run check` - TypeScript type checking
- `npm run db:push` - Push database schema
