const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function testDatabase() {
  try {
    console.log('Testing database connection...')

    // Test users
    const users = await prisma.user.findMany()
    console.log(`✓ Found ${users.length} users`)
    users.forEach(user => {
      console.log(`  - ${user.email} (${user.role})`)
    })

    // Test loan applications
    const loans = await prisma.loanApplication.findMany()
    console.log(`✓ Found ${loans.length} loan applications`)
    loans.forEach(loan => {
      console.log(`  - ${loan.applicantName}: ${loan.loanAmount} TND (${loan.status})`)
    })

    // Test agent configurations
    const configs = await prisma.agentConfiguration.findMany()
    console.log(`✓ Found ${configs.length} agent configurations`)

    // Test debate messages
    const messages = await prisma.agentDebateMessage.findMany()
    console.log(`✓ Found ${messages.length} debate messages`)

    console.log('\n✅ Database test completed successfully!')
  } catch (error) {
    console.error('❌ Database test failed:', error.message)
  } finally {
    await prisma.$disconnect()
  }
}

testDatabase()
