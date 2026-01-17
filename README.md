# FUT Game - Football Ultimate Team

A full-featured Football Ultimate Team game website built with Next.js 14, TypeScript, PostgreSQL, and Prisma.

## 🎮 Features

### MVP Features (Phase 1)

#### 1. **Player Card Collection System**
- Browse and view player cards with detailed stats
- Card rarity/tier system (Common, Rare, Special, Inform, Icon, Hero)
- Card inventory management
- Card pack opening simulation with animated reveals

#### 2. **Squad Building Mode**
- Create and manage multiple squads (11-player formations)
- Support for multiple formations (4-3-3, 4-4-2, 3-5-2, 4-2-3-1)
- Squad save/load functionality
- Chemistry and rating calculations

#### 3. **Card Trading/Marketplace**
- Buy/sell player cards for in-game coins
- Listing system with buy-now and bidding options
- Trading history tracking
- Real-time marketplace updates

#### 4. **Basic Match Mechanics**
- Turn-based/simulated match system
- Squad-vs-squad simulation with realistic results
- Match results and rewards (coins + experience)
- Match history tracking

#### 5. **Progression System**
- User level and experience tracking
- Seasonal rewards system
- Dual currency system (coins and premium coins)
- User statistics and achievements

#### 6. **Authentication System**
- Secure user registration and login
- JWT-based session management
- Protected routes and API endpoints

#### 7. **Payment Integration**
- Stripe integration for premium coin purchases
- Secure webhook handling for payment verification
- Transaction history tracking

## 🛠️ Tech Stack

- **Frontend**: Next.js 14+ (App Router), React 19, TypeScript
- **Styling**: Tailwind CSS 4
- **Backend**: Next.js API Routes
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: NextAuth.js v5 (beta)
- **Payments**: Stripe
- **Real-time**: Socket.io (ready for WebSocket integration)
- **State Management**: Zustand
- **Drag & Drop**: dnd-kit

## 📦 Installation

### Prerequisites

- Node.js 18+ 
- PostgreSQL database

### Setup

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd fut-game
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```

   Update `.env` with your configuration:
   ```env
   DATABASE_URL="postgresql://user:password@localhost:5432/fut_game"
   NEXTAUTH_URL="http://localhost:3000"
   NEXTAUTH_SECRET="your-secret-key"
   STRIPE_SECRET_KEY="sk_test_..."
   STRIPE_PUBLISHABLE_KEY="pk_test_..."
   STRIPE_WEBHOOK_SECRET="whsec_..."
   ```

4. **Set up the database**
   ```bash
   npm run db:setup
   ```
   
   This command will:
   - Generate Prisma client
   - Push schema to database
   - Seed database with sample data

5. **Run the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🗄️ Database Schema

The application uses a comprehensive database schema with the following main models:

- **User**: User accounts with coins, level, experience
- **PlayerCard**: Base player card data with stats
- **UserCard**: User-owned card instances
- **Squad**: User-created squads with formations
- **SquadSlot**: Individual positions in squads
- **Listing**: Marketplace listings
- **Bid**: Marketplace bids
- **Transaction**: Financial transaction history
- **Match**: Match records and results
- **MatchEvent**: In-match events (goals, cards, etc.)
- **Pack**: Card pack definitions
- **PackOpening**: Pack opening history
- **Season**: Seasonal competition periods
- **UserSeason**: User progress in seasons
- **Payment**: Stripe payment records

## 🚀 API Endpoints

### Authentication
- `POST /api/register` - User registration
- `POST /api/auth/[...nextauth]` - NextAuth endpoints

### Cards
- `GET /api/cards` - Get all available cards
- `GET /api/cards/user` - Get user's card collection
- `POST /api/cards` - Create new card (admin)

### Packs
- `GET /api/packs` - Get available packs
- `POST /api/packs/open` - Open a pack

### Squads
- `GET /api/squads` - Get user's squads
- `POST /api/squads` - Create new squad
- `GET /api/squads/[id]` - Get squad details
- `PUT /api/squads/[id]` - Update squad
- `DELETE /api/squads/[id]` - Delete squad

### Marketplace
- `GET /api/marketplace/listings` - Get active listings
- `POST /api/marketplace/listings` - Create listing
- `POST /api/marketplace/bid` - Place bid
- `POST /api/marketplace/buy` - Buy now

### Matches
- `GET /api/matches` - Get match history
- `POST /api/matches` - Create new match
- `POST /api/matches/[id]/simulate` - Simulate match

### User
- `GET /api/user/profile` - Get user profile

### Seasons
- `GET /api/seasons/current` - Get current season

### Payments
- `POST /api/payments/create-intent` - Create Stripe payment intent
- `POST /api/payments/webhook` - Handle Stripe webhooks

## 📱 Pages

- `/` - Landing page
- `/login` - Sign in page
- `/register` - Registration page
- `/dashboard` - User dashboard
- `/cards` - Card collection
- `/packs` - Pack opening
- `/squads` - Squad builder
- `/marketplace` - Card marketplace

## 🎨 Styling & UI

The application features a modern, gaming-inspired UI with:
- Gradient backgrounds (purple/pink theme)
- Glass-morphism effects
- Card rarity-based color coding
- Responsive design for all screen sizes
- Smooth animations and transitions

## 🔐 Security

- Passwords hashed with bcryptjs
- JWT-based authentication
- Protected API routes
- CSRF protection
- SQL injection prevention via Prisma
- XSS protection

## 📊 Game Economy

### Currencies
- **Coins**: Earned through matches, can be used for packs and marketplace
- **Premium Coins**: Purchased with real money, used for premium packs

### Starting Resources
- New users start with 1,000 coins
- 0 premium coins

### Pack Prices
- Bronze Pack: 500 coins
- Silver Pack: 1,000 coins
- Gold Pack: 2,500 coins
- Ultimate Pack: 100 premium coins

## 🔄 Future Enhancements (Post-MVP)

- Advanced match mechanics with player AI
- Seasonal events and limited-time modes
- Team chemistry system & chemistry styles
- Advanced analytics and player stats
- Social features (friend lists, leagues)
- Mobile app version
- Real football data integration
- Live WebSocket multiplayer matches
- Tournament system
- Achievements and badges
- Card trading (player-to-player)
- Squad sharing and community squads

## 🧪 Testing

```bash
# Run tests (when implemented)
npm test

# Run linting
npm run lint
```

## 🏗️ Project Structure

```
fut-game/
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   ├── dashboard/         # Dashboard page
│   ├── cards/             # Cards page
│   ├── packs/             # Packs page
│   ├── squads/            # Squads page
│   ├── marketplace/       # Marketplace page
│   ├── login/             # Login page
│   ├── register/          # Register page
│   └── page.tsx           # Home page
├── components/            # React components
│   └── nav-bar.tsx        # Navigation bar
├── lib/                   # Utility functions
│   ├── auth.ts            # Authentication config
│   └── prisma.ts          # Prisma client
├── prisma/                # Database
│   ├── schema.prisma      # Database schema
│   └── seed.ts            # Database seeder
└── public/                # Static files
```

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- Inspired by EA Sports FIFA Ultimate Team
- Built with modern web technologies
- Designed for scalability and performance

## 📧 Support

For support, email support@futgame.com or open an issue on GitHub.

---

**Note**: This is an MVP implementation. Some features are simplified for initial release and can be expanded based on user feedback and requirements.
