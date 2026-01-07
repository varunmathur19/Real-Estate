# Real Estate Scraper Project

A Next.js application that simulates real-time scraping of real estate projects from MagicBricks and displays them on an interactive map.

## 🚀 Features

- **Dynamic Routing**: accepts `/city/[cityName]`
- **Simulated Real-time Scraping**: Incremental fetching effect
- **Interactive Map**: Built with Leaflet.js
- **Project Listings**: Clean UI with cards

## 🛠️ Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Styling**: Tailwind CSS
- **Map**: Leaflet / React-Leaflet
- **State**: Zustand
- **Icons**: Lucide React

## 📦 Setup & Run

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Run Development Server**
   ```bash
   npm run dev
   ```

3. **Open App**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 📝 Implementation Details

- **Scraper**: Located in `app/api/scrape/route.ts`. Returns mock data matching the requested city.
- **Incremental Loading**: The frontend fetches the full list but displays items one-by-one with a delay to simulate the "scraping" feel required by the assignment.
- **Map**: Uses `react-leaflet`. Note that `MapView` is dynamically imported to disable SSR (Server Side Rendering) which is required for Leaflet to work in Next.js.
