import mongoose from 'mongoose'

/**
 * Connects to MongoDB using the URI from environment variables.
 * Exits the process if connection fails — there's no point running
 * an API server that can't reach its database.
 */
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI)
    console.log(`✅ MongoDB connected: ${conn.connection.host}`)
  } catch (err) {
    console.error(`❌ MongoDB connection error: ${err.message}`)
    process.exit(1)
  }
}

// Log connection issues that happen after the initial connect
mongoose.connection.on('disconnected', () => {
  console.warn('⚠️  MongoDB disconnected')
})

mongoose.connection.on('error', (err) => {
  console.error(`MongoDB error: ${err.message}`)
})

export default connectDB
