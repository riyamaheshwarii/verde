# VERDÉ — AI-Powered Sustainable Fashion Platform 🌿

VERDÉ is an AI-powered sustainable fashion platform designed to make discovering, styling, and shopping for fashion more personalized and accessible.

It combines an intelligent AI stylist, personalized outfit recommendations, and a modern e-commerce experience to help users explore fashion through their preferences, budgets, and style choices.

## ✨ Features

### 🤖 AI Personal Stylist
- Interactive AI-powered fashion assistant.
- Provides personalized fashion advice and outfit suggestions.
- Recommends products based on user queries.
- Uses real products from the platform's database.
- Maintains chat history for previous conversations.

### 👗 AI Outfit Builder
- Generates outfit combinations using available products.
- Helps users discover coordinated looks.
- Supports personalized styling suggestions.

### 🛍️ E-Commerce Experience
- Browse products through a dedicated shopping page.
- View detailed product information.
- Explore product categories and collections.
- Add products to the shopping cart.
- Complete checkout and place orders.
- View order confirmation and order details.

### 🎨 Customer Style Profiles
- Save personal style preferences.
- Select preferred colors and categories.
- Set budget preferences.
- Configure sustainability priorities.
- Store customer preferences in the database.

### 🔐 Admin Dashboard
- Password-protected admin access.
- View store statistics and order information.
- Add and manage products.
- Update product stock and availability.
- Manage customer orders and order statuses.

## 🛠️ Tech Stack

| Category | Technologies |
|---|---|
| Frontend | Next.js 16, React, TypeScript |
| Styling | Tailwind CSS, Custom CSS |
| Backend | Next.js API Routes |
| Database | PostgreSQL |
| ORM | Prisma |
| Database Hosting | Supabase |
| AI Integration | Google Gemini API |
| State Management | Zustand |
| Validation | Zod |
| Icons | Lucide React |
| Deployment | Vercel |

## 🏗️ Project Structure

```text
verde-ai/
│
├── prisma/
│   ├── schema.prisma
│   └── seed.ts
│
├── public/
│
├── src/
│   ├── app/
│   │   ├── admin/
│   │   ├── api/
│   │   ├── cart/
│   │   ├── checkout/
│   │   ├── components/
│   │   ├── outfit-builder/
│   │   ├── order-success/
│   │   ├── products/
│   │   ├── profile/
│   │   ├── shop/
│   │   ├── stylist/
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   │
│   ├── lib/
│   └── store/
│
├── .env.example
├── .gitignore
├── package.json
├── prisma.config.ts
└── README.md
```

## ⚙️ Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/riyamaheshwarii/verde.git
cd verde-ai
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root.

```env
DATABASE_URL="your_supabase_transaction_pooler_url"
DIRECT_URL="your_supabase_direct_connection_url"

GEMINI_API_KEY="your_gemini_api_key"

ADMIN_PASSWORD="your_admin_password"
ADMIN_SESSION_SECRET="your_random_session_secret"
```

Replace the placeholder values with your own credentials.

**Important:** Never commit your `.env` file or expose API keys, database credentials, or admin secrets publicly.

### 4. Set up the database

Generate the Prisma client:

```bash
npx prisma generate
```

Apply database migrations:

```bash
npx prisma migrate deploy
```

If setting up a fresh development database and migrations are not yet present, use:

```bash
npx prisma migrate dev
```

### 5. Seed the database

```bash
npx prisma db seed
```

### 6. Run the development server

```bash
npm run dev
```

Open:

http://localhost:3000

## 🔑 Environment Variables

| Variable | Description |
|---|---|
| `DATABASE_URL` | Supabase PostgreSQL connection URL using the transaction pooler |
| `DIRECT_URL` | Direct PostgreSQL connection URL |
| `GEMINI_API_KEY` | Google Gemini API key |
| `ADMIN_PASSWORD` | Admin dashboard password |
| `ADMIN_SESSION_SECRET` | Secret used for admin session authentication |

## 🧠 AI Integration

VERDÉ integrates Google's Gemini API to power its conversational fashion assistant and outfit-generation experience.

The application retrieves available products from PostgreSQL and uses product information to generate relevant styling recommendations.

Recommended products are validated against the database to prevent the AI from recommending products that do not exist in the store.

## 🌱 Sustainability

VERDÉ is designed around the idea of more conscious fashion discovery.

The platform includes product sustainability scores and allows users to prioritize sustainability while exploring fashion recommendations.

*Note: Sustainability scores in the demo catalogue are illustrative values, not independently verified environmental certifications.*

## 🚀 Deployment

The application is designed to be deployed using Vercel.

1. Push the project to GitHub.
2. Import the GitHub repository into Vercel.
3. Configure the required environment variables.
4. Ensure the production database is configured and migrations are applied.
5. Deploy the application.

## 🔮 Future Scope

- Integration with real payment gateways.
- Advanced product discovery and filtering.
- More sophisticated personalization algorithms.
- Verified sustainability information and product certifications.
- Enhanced analytics and customer insights.
- Improved production security and scalability.

## 👩‍💻 Author

**Riya Maheshwari**

B.Tech — Computer Science and Engineering

SRM Institute of Science and Technology

---

*VERDÉ — Discover your style. Choose more consciously.* 🌿