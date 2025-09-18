## Farmer Price Helper – Market Price Forecast

An interactive Next.js app that visualizes historical market prices and a simple 7‑day forecast for Indian crops. The UI features a modern green gradient theme, search with suggestions, and smooth animations.

### Features
- Crop search with typeahead suggestions
- Historical price chart with 7‑day forecast (weighted moving average + trend)
- Animated hero, cards, and chart using `framer-motion`
- Clean green color scheme inspired by agri platforms
- API integration with `data.gov.in` (with a local mock fallback for development)

### Prerequisites
- Node.js 18+ recommended

### Setup
1. Install dependencies:

```powershell
npm install
```

2. (Optional) Create a `.env` file in the project root and add your Data.gov API key:

```env
DATA_GOV_KEY=your_api_key_here
```

If this is not set, the app will use locally generated mock data so you can still test the UI.

### Run locally

```powershell
npm run dev
```

Open `http://localhost:3000` in your browser.

### Build and start

```powershell
npm run build
npm start
```

### Tech stack
- Next.js 15 (App Router)
- React 19
- Tailwind CSS v4 (via `@tailwindcss/postcss`)
- Recharts (line chart)
- Framer Motion (animations)

### Notes
- API route: `src/app/api/forecast/route.ts`
- Main page: `src/app/page.tsx`
- Chart component: `src/components/PriceChart.tsx`

### License
MIT (see repository for details)
