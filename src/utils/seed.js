import dotenv from 'dotenv'
import connectDB from '../config/db.js'
import User from '../models/User.js'

dotenv.config()

/**
 * Run with: npm run seed
 * Creates the first admin account so you have a way into the
 * admin dashboard before any other admin exists.
 */
const seedAdmin = async () => {
  await connectDB()

  const existingAdmin = await User.findOne({ role: 'admin' })
  if (existingAdmin) {
    console.log(`⚠️  Admin already exists: ${existingAdmin.email}`)
    process.exit(0)
  }

  const admin = await User.create({
    name: 'Watahapath Admin',
    email: 'admin@watahapath.lk',
    password: 'Admin@12345', // change this immediately after first login
    role: 'admin',
    status: 'active',
  })

  console.log('✅ Admin user created:')
  console.log(`   Email: ${admin.email}`)
  console.log(`   Password: Admin@12345`)
  console.log('   ⚠️  Change this password after first login!')

  process.exit(0)
}

seedAdmin().catch((err) => {
  console.error('Seed failed:', err)
  process.exit(1)
})
