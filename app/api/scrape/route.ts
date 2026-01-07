import { NextRequest, NextResponse } from 'next/server';
import * as cheerio from 'cheerio';

// Types
interface Project {
  id: number;
  name: string;
  location: string;
  price: string;
  builder: string;
  lat: number;
  lng: number;
}

// Helper to delay (for rate limiting/visual effect)
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Mock Geocoding (Fallback)
// Generates a random coordinate near a city center
const getMockCoordinates = (city: string) => {
  // Approximate centers
  const cities: Record<string, { lat: number; lng: number }> = {
    'Hyderabad': { lat: 17.3850, lng: 78.4867 },
    'Bangalore': { lat: 12.9716, lng: 77.5946 },
    'Mumbai': { lat: 19.0760, lng: 72.8777 },
    'Delhi': { lat: 28.7041, lng: 77.1025 },
    'Pune': { lat: 18.5204, lng: 73.8567 },
    'Chennai': { lat: 13.0827, lng: 80.2707 },
    'Kolkata': { lat: 22.5726, lng: 88.3639 },
  };

  const center = cities[city] || cities['Hyderabad']; // Default to Hyd if unknown

  // Random jitter (approx 5-10km radius)
  // 0.1 deg is approx 11km
  const lat = center.lat + (Math.random() - 0.5) * 0.15;
  const lng = center.lng + (Math.random() - 0.5) * 0.15;

  return { lat, lng };
};

// Real Geocoding Integration (PositionStack)
// Note: This is rate limited and requires a key. We will try to use it, but fall back gracefully.
async function geocodeAddress(address: string, city: string): Promise<{ lat: number; lng: number }> {
  const API_KEY = process.env.POSITIONSTACK_API_KEY; // User needs to provide this

  if (!API_KEY) {
    return getMockCoordinates(city);
  }

  try {
    const query = `${address}, ${city}`;
    const response = await fetch(`http://api.positionstack.com/v1/forward?access_key=${API_KEY}&query=${encodeURIComponent(query)}&limit=1`);
    const data = await response.json();

    if (data && data.data && data.data.length > 0) {
      return {
        lat: data.data[0].latitude,
        lng: data.data[0].longitude
      };
    }
  } catch (e) {
    console.error("Geocoding failed for", address, e);
  }

  return getMockCoordinates(city);
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const city = searchParams.get('city') || 'Hyderabad';
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      try {
        // 1. Fetch MagicBricks Page
        // MagicBricks URL structure: https://www.magicbricks.com/new-projects-{City}
        // Note: Real scraping often requires headers to mimic a browser.
        const url = `https://www.magicbricks.com/new-projects-${city}`;
        console.log(`Scraping URL: ${url}`);

        const response = await fetch(url, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
          }
        });

        if (!response.ok) {
          throw new Error(`Failed to fetch MagicBricks: ${response.statusText}`);
        }

        const html = await response.text();
        const $ = cheerio.load(html);

        // 2. Parsers
        // MagicBricks internal structure changes, so we need robust selectors.
        // Based on common patterns: cards are usually in `.proj-card` or similar containers.
        // If scraping fails completely (due to antibot), we will detect 0 projects and stream mocks.

        // Selectors (Best guess based on typical MB layout)
        const projectCards = $('.proj-card__item'); // Common class for new projects

        let foundProjects = 0;

        // Determine if we found any cards. If not, use 'm-srp-card__container' (another common class)
        let cards = projectCards;
        if (cards.length === 0) {
          cards = $('.m-srp-card__container');
        }

        // If still 0, maybe it's blocked. We'll simulate if 0.
        const isBlockedOrEmpty = cards.length === 0;

        if (isBlockedOrEmpty) {
          // FALLBACK: Generate Mock Stream if we can't scrape
          controller.enqueue(encoder.encode(JSON.stringify({ type: 'info', message: 'Scraping blocked or no projects found. Switching to simulation mode.' }) + '\n'));

          for (let i = 0; i < 8; i++) {
            await delay(800); // Simulate network
            const mockCoords = getMockCoordinates(city);
            const project: Project = {
              id: Date.now() + i,
              name: `${city} Luxury Heights ${i + 1}`,
              builder: `Premium Builders ${i + 1}`,
              location: `Prime Area ${i + 1}, ${city}`,
              price: `₹${(1 + Math.random() * 2).toFixed(1)} Cr`,
              lat: mockCoords.lat,
              lng: mockCoords.lng
            };
            controller.enqueue(encoder.encode(JSON.stringify(project) + '\n'));
          }
        } else {
          // REAL SCRAPING STREAM
          // We iterate and process one by one
          const cardArray = cards.toArray();

          for (let i = 0; i < cardArray.length; i++) {
            const el = cardArray[i];

            // Extract Details
            const name = $(el).find('.m-srp-card__title').text().trim() || $(el).find('.proj-card__title').text().trim() || "Unknown Project";
            const builder = $(el).find('.m-srp-card__developer').text().trim() || $(el).find('.proj-card__builder-name').text().trim() || "Unknown Builder";
            const location = $(el).find('.m-srp-card__society').text().trim() || $(el).find('.proj-card__society-name').text().trim() || `${city} Area`;
            const price = $(el).find('.m-srp-card__price').text().trim() || $(el).find('.proj-card__price').text().trim() || "Price on Request";

            // Skip if barely any data (often ads)
            if (name === "Unknown Project") continue;

            // Geocode (with artificial delay to prevent rate limit issues and show UI progress)
            await delay(300);
            const coords = await geocodeAddress(location, city);

            const project: Project = {
              id: i,
              name,
              builder,
              location,
              price,
              lat: coords.lat,
              lng: coords.lng
            };

            // Send chunk
            controller.enqueue(encoder.encode(JSON.stringify(project) + '\n'));
            foundProjects++;

            if (foundProjects >= 20) break; // Limit to 20 for demo
          }
        }

      } catch (error) {
        // Send error as a special chunk or just close
        console.error("Stream error:", error);
        controller.enqueue(encoder.encode(JSON.stringify({ type: 'error', message: 'Scraping failed' }) + '\n'));
      } finally {
        controller.close();
      }
    }
  });

  return new NextResponse(stream, {
    headers: {
      'Content-Type': 'application/x-ndjson', // Newline Delimited JSON
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  });
}
