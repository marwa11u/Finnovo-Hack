# BFF Bank - AI-Powered Loan Committee Platform

A comprehensive loan analysis platform for Tunisian banks, featuring 5 specialized AI agents that analyze and debate loan applications in real-time. Built with Next.js 14, TypeScript, and Anthropic's Claude AI.

## Features

- 🤖 **Multi-Agent AI Debate System**: 5 specialized agents (Compliance Officer, Customer Advocate, Risk Manager, Product Strategist, Loan Officer)
- 📊 **Real-Time Streaming**: Watch AI agents analyze applications live
- 🇹🇳 **Tunisian Market Specific**: BCT regulations, CIN verification, TND currency, Centrale des Chèques
- 📄 **Document Upload**: AI-powered document classification and verification
- 🎯 **FICO Credit Scoring**: Tunisian-specific credit scoring model
- 🔐 **Role-Based Access**: Admin, Agent, and Viewer roles
- 📱 **Mobile Responsive**: Customer-facing /apply page optimized for mobile

## Tech Stack

- **Frontend**: Next.js 14 (App Router) + TypeScript + Tailwind CSS + shadcn/ui
- **Backend**: Next.js API Routes + Prisma ORM
- **Database**: PostgreSQL (Docker)
- **AI**: Anthropic Claude API (claude-sonnet-4-5)
- **Auth**: NextAuth.js (email/password)
- **Vector Search**: FAISS for policy document vectorization

## Prerequisites

- Node.js 18+ and npm
- Docker and Docker Compose
- Anthropic API key ([Get one here](https://console.anthropic.com/))

## Quick Start

### 1. Clone and Install

```bash
git clone <repository-url>
cd bff-bank/backend
npm install
```

### 2. Set Up Environment Variables

```bash
cp .env.local.example .env.local
```

Edit `.env.local` and add your credentials:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/bff_bank"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="generate-with-openssl-rand-base64-32"
ANTHROPIC_API_KEY="your-anthropic-api-key"
```

Generate NEXTAUTH_SECRET:

```bash
openssl rand -base64 32
```

### 3. Start PostgreSQL

```bash
docker-compose up -d
```

### 4. Set Up Database

```bash
npm run db:migrate
npm run db:seed
```

### 5. Start Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Demo Credentials

- **Email**: admin@bffbank.tn
- **Password**: admin123

## Project Structure

```
bff-bank/
├── backend/                 # Main Next.js application
│   ├── app/                # Next.js App Router
│   │   ├── api/           # API routes
│   │   │   ├── auth/     # NextAuth authentication
│   │   │   ├── loans/    # Loan CRUD & debate
│   │   │   └── upload/   # Document upload
│   │   ├── dashboard/    # Protected dashboard pages
│   │   ├── apply/        # Public application page
│   │   └── page.tsx      # Landing page
│   ├── components/        # React components
│   │   ├── ui/           # shadcn/ui components
│   │   ├── dashboard/    # Dashboard-specific components
│   │   └── agents/       # AI agent components
│   ├── lib/              # Utility functions
│   │   ├── agents/       # AI agent logic
│   │   ├── auth.ts       # NextAuth configuration
│   │   └── prisma.ts     # Prisma client
│   ├── prisma/           # Database schema & migrations
│   │   ├── schema.prisma # Database models
│   │   └── seed.ts       # Seed data
│   ├── public/           # Static assets
│   │   └── uploads/      # Uploaded documents
│   ├── package.json      # Dependencies
│   └── docker-compose.yml # Database configuration
├── frontend/              # Frontend placeholder (future use)
└── README.md             # This file
```

## Database Models

- **User**: Admin, Agent, Viewer roles
- **LoanApplication**: Core loan data with status tracking
- **LoanDocument**: Uploaded documents with AI verification
- **AgentDebateMessage**: AI agent debate history
- **AgentConfiguration**: Customizable agent parameters
- **PolicyDocument**: Bank policy documents with FAISS indexing

## AI Agents

### 1. Compliance Officer
- Verifies KYC/AML compliance
- Validates all documents
- Ensures BCT regulatory adherence
- Checks CIN format and name matching

### 2. Customer Advocate
- Analyzes DTI affordability
- Advocates for underserved segments
- Assesses repayment capacity
- Balances risk with financial inclusion

### 3. Risk Manager
- Calculates FICO scores (Tunisian model)
- Assesses PD/LGD/EL metrics
- Checks Centrale des Chèques
- Evaluates collateral and guarantees

### 4. Product Strategist
- Evaluates product fit
- Identifies cross-selling opportunities
- Assesses revenue potential
- Recommends pricing strategies

### 5. Loan Officer
- Synthesizes all agent inputs
- Makes final lending decision
- Provides clear rationale
- Sets conditions and next steps

## Available Scripts

```bash
npm run dev              # Start development server
npm run build            # Build for production
npm run start            # Start production server
npm run lint             # Run ESLint
npm run db:push          # Push schema to database
npm run db:migrate       # Create and run migrations
npm run db:seed          # Seed database with sample data
npm run db:studio        # Open Prisma Studio
```

## Seed Data

The seed script creates:
- 1 admin user
- 6 sample loan applications
- Documents for Ahmed Ben Ahmed
- Pre-seeded debate demonstrating CIN name mismatch scenario
- Default agent configurations

## Tunisian-Specific Features

- **BCT Compliance**: Full adherence to Banque Centrale de Tunisie regulations
- **CIN Validation**: 8-digit national ID format with name matching
- **TND Currency**: All amounts in Tunisian Dinars
- **Centrale des Chèques**: Integration for payment history verification
- **FICO Tunisia**: Localized credit scoring model
- **Multi-Language**: Support for French and Arabic

## Security

- Password hashing with bcrypt
- Protected API routes with NextAuth
- File upload validation
- SQL injection prevention (Prisma)
- Environment variable protection

## Performance

- React Server Components for optimal performance
- Streaming AI responses for real-time updates
- Optimistic UI updates
- Database query optimization
- Static generation where possible

## Future Enhancements

- Email notifications for application status
- Advanced analytics dashboard
- Export to PDF functionality
- Multi-language support (French/Arabic)
- Real Centrale des Chèques API integration
- Advanced document OCR with Tunisian ID templates
- Audit trail for all actions
- Two-factor authentication

## Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

This project is proprietary software. All rights reserved.

## Support

For support and questions, please contact the development team.

---

**Built with ❤️ for the Tunisian banking sector**
