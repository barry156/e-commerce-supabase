# E-Commerce Platform - Next.js + Supabase + ChatGPT

A modern, full-featured e-commerce application built with Next.js, Supabase, and ChatGPT integration.

## Features

### Core E-Commerce Features
- **Product Catalog**: Dynamic product listings with search and filtering
- **Categories**: Organized product categorization
- **Shopping Cart**: Real-time cart management with Supabase
- **Checkout Process**: Complete order flow with address management
- **Order History**: User order tracking and management
- **User Authentication**: Secure email/password authentication via Supabase

### Admin Dashboard
- **Product Management**: Full CRUD operations for products
- **Category Management**: Manage product categories
- **Order Management**: View and update order statuses
- **Analytics Dashboard**: Overview of key metrics (products, orders, revenue)

### AI-Powered Chat Assistant
- **ChatGPT Integration**: Intelligent shopping assistant
- **Product Recommendations**: Context-aware product suggestions
- **Natural Language**: German language support
- **Chat History**: Conversation tracking in database

## Tech Stack

- **Framework**: Next.js 13 (App Router)
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Styling**: Tailwind CSS + shadcn/ui
- **AI**: OpenAI ChatGPT API
- **Language**: TypeScript

## Getting Started

### Prerequisites

- Node.js 18+ installed
- Supabase account (already configured)
- OpenAI API key (for chat functionality)
- Stripe account (optional, for payments)

### Installation

1. Clone the repository
2. Install dependencies:
```bash
npm install
```

3. Configure environment variables in `.env`:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
NEXT_PUBLIC_OPENAI_API_KEY=your_openai_api_key
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=your_stripe_key (optional)
STRIPE_SECRET_KEY=your_stripe_secret (optional)
```

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000)

### Build for Production

```bash
npm run build
npm start
```

## Database Schema

The application uses the following main tables:

- **categories**: Product categories
- **products**: Product catalog
- **cart_items**: Shopping cart items
- **orders**: Customer orders
- **order_items**: Order line items
- **chat_history**: AI chat conversations

All tables have Row Level Security (RLS) enabled for data protection.

## Project Structure

```
/app
  /admin - Admin dashboard
  /anmelden - Authentication
  /bestellungen - Order history
  /kategorien - Categories
  /kasse - Checkout
  /produkte - Products
  /warenkorb - Shopping cart
/components
  /admin - Admin components
  /ui - shadcn/ui components
  chat-widget.tsx - ChatGPT widget
  navigation.tsx - Main navigation
/contexts
  auth-context.tsx - Authentication context
/hooks
  use-cart.ts - Shopping cart hook
/lib
  supabase.ts - Supabase client
  stripe-config.ts - Stripe configuration
```

## Features in Detail

### Shopping Experience
- Responsive design for all devices
- Real-time search and filtering
- Product detail pages with images
- Add to cart functionality
- Secure checkout process
- Free shipping over 50€

### Admin Features
- Create, edit, and delete products
- Manage product categories
- View and update order statuses
- Dashboard with key metrics
- Stock management

### ChatGPT Assistant
- Accessible from all pages (bottom-right button)
- Product recommendations based on catalog
- Answers questions in German
- Maintains conversation context
- Stores chat history in database

## Security

- Row Level Security (RLS) on all tables
- Secure authentication with Supabase
- Environment variables for sensitive data
- Protected admin routes

## Deployment

This application is ready for deployment on Vercel:

1. Push code to GitHub
2. Import project in Vercel
3. Configure environment variables
4. Deploy

## Configuration

### OpenAI API Key
Required for chat functionality. Get your API key from [OpenAI Platform](https://platform.openai.com/api-keys)

### Stripe Integration
Optional for payment processing. Configure Stripe keys in `.env` file.

## Support

For issues or questions, please check the documentation or create an issue in the repository.

## License

Private - All rights reserved
