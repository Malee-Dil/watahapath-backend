import express from 'express'
import dotenv from 'dotenv'
import path from 'path'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import compression from 'compression'
import rateLimit from 'express-rate-limit'
import { fileURLToPath } from 'url'



import connectDB from './config/db.js'

// Routes
import authRoutes from './routes/authRoutes.js'
import productRoutes from './routes/productRoutes.js'
import orderRoutes from './routes/orderRoutes.js'
import adminRoutes from './routes/adminRoutes.js'

// Middleware
import { errorHandler, notFound } from './middleware/errorHandler.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

dotenv.config({
  path: path.join(__dirname, '../.env')
})

// DB connection
connectDB()

const app = express()

/* ─────────────────────────────
   SECURITY MIDDLEWARE
───────────────────────────── */
app.use(helmet())
app.use(compression())

/* ─────────────────────────────
   CORS CONFIG
───────────────────────────── */
app.use(
  cors({
    origin: [
      'http://localhost:3000',
      process.env.CLIENT_URL
    ],
    credentials: true,
  })
)

/* ─────────────────────────────
   BODY PARSING
───────────────────────────── */
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

/* ─────────────────────────────
   DEV LOGGING
───────────────────────────── */
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'))
}

/* ─────────────────────────────
   RATE LIMITING
───────────────────────────── */
const limiter = rateLimit({
  windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  max: Number(process.env.RATE_LIMIT_MAX) || 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests, please try again later.',
  },
})

app.use('/api', limiter)

/* ─────────────────────────────
   HEALTH CHECK
───────────────────────────── */
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Watahapath API is running',
    timestamp: new Date(),
  })
})

/* ─────────────────────────────
   API VERSIONING
───────────────────────────── */
const API_PREFIX = `/api/${process.env.API_VERSION || 'v1'}`

/* ─────────────────────────────
   ROUTES (VERSIONED - PRIMARY)
───────────────────────────── */
app.use(`${API_PREFIX}/auth`, authRoutes)
app.use(`${API_PREFIX}/products`, productRoutes)
app.use(`${API_PREFIX}/orders`, orderRoutes)
app.use(`${API_PREFIX}/admin`, adminRoutes)

/* ─────────────────────────────
   LEGACY ROUTES (FOR FRONTEND COMPATIBILITY)
   ⚠️ Remove later after frontend migration
───────────────────────────── */
app.use('/api/auth', authRoutes)
app.use('/api/products', productRoutes)
app.use('/api/orders', orderRoutes)
app.use('/api/admin', adminRoutes)

/* ─────────────────────────────
   ERROR HANDLING (MUST BE LAST)
───────────────────────────── */
app.use(notFound)
app.use(errorHandler)

/* ─────────────────────────────
   START SERVER
───────────────────────────── */
const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
  console.log(`🚀 Watahapath API running in ${process.env.NODE_ENV} mode on port ${PORT}`)
  console.log(`📡 API Base: ${API_PREFIX}`)
  console.log(`❤️ Health check: http://localhost:${PORT}/api/health`)
})