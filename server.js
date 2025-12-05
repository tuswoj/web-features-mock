const express = require('express');
const axios = require('axios');
const { z } = require('zod');

const app = express();
const PORT = 9065;

// Middleware to parse JSON bodies
app.use(express.json());

// Middleware to log incoming requests
app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  const logData = {
    timestamp,
    method: req.method,
    path: req.path,
    url: req.url,
    ip: req.ip || req.connection.remoteAddress,
    headers: req.headers,
  };

  // Log request body if present (for POST/PUT/PATCH requests)
  if (req.body && Object.keys(req.body).length > 0) {
    logData.body = req.body;
  }

  console.log('Incoming request:', JSON.stringify(logData, null, 2));
  next();
});

// Zod schemas for web search
const AiWebSearchResultSchema = z.object({
	url: z.string().url(),
	title: z.string(),
	author: z.string().optional(),
	text: z.string().optional(),
	highlights: z.array(z.string()).optional(),
	highlightScores: z.array(z.number()).optional(),
	publishedAt: z.string().optional(),
	score: z.number().optional(),
	favicon: z.string().optional(),
});

const WebSearchResponseSchema = z.object({
	results: z.array(AiWebSearchResultSchema),
});

// POST endpoint to scrape a website
app.post('/scrape', async (req, res) => {
  try {
    const { url } = req.body;

    // Validate URL is provided
    if (!url) {
      return res.status(400).json({
        error: 'URL is required in request body'
      });
    }

    // Fetch the HTML from the provided URL
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      }
    });

    // Return the scraped HTML
    res.json({
      type: 'text/html',
      data: response.data
    });

  } catch (error) {
    console.error('Error scraping URL:', error.message);
    res.status(500).json({
      error: 'Failed to scrape the provided URL',
      message: error.message
    });
  }
});

// POST endpoint for web search
app.post('/web-search', async (req, res) => {
  try {
    const { query } = req.body;

    // Validate query is provided
    if (!query) {
      return res.status(400).json({
        error: 'query is required in request body'
      });
    }

    // Mocked data for "What is current weather in New York?"
    let mockedResults = [];

    if (query.toLowerCase().includes('weather') && query.toLowerCase().includes('new york')) {
      mockedResults = [
        {
          url: 'https://weather.com/weather/today/l/New+York+NY',
          title: 'New York Weather Today | Weather.com',
          author: 'Weather Channel',
          text: 'Current weather conditions in New York: Partly cloudy, 72°F. High 75°F, Low 65°F. Humidity 65%.',
          highlights: [
            'Current weather conditions in New York',
            'Partly cloudy, 72°F',
            'High 75°F, Low 65°F'
          ],
          highlightScores: [0.95, 0.92, 0.88],
          publishedAt: new Date().toISOString(),
          score: 0.95,
          favicon: 'https://weather.com/favicon.ico'
        },
        {
          url: 'https://www.accuweather.com/en/us/new-york/10007/weather-forecast/349727',
          title: 'New York, NY Weather Forecast | AccuWeather',
          author: 'AccuWeather',
          text: 'New York weather forecast: Today sunny with a high of 74°F. Tonight clear, low 66°F. Tomorrow mostly sunny, high 76°F.',
          highlights: [
            'New York weather forecast',
            'Today sunny with a high of 74°F',
            'Tomorrow mostly sunny, high 76°F'
          ],
          highlightScores: [0.93, 0.90, 0.87],
          publishedAt: new Date().toISOString(),
          score: 0.92,
          favicon: 'https://www.accuweather.com/favicon.ico'
        },
        {
          url: 'https://www.weather.gov/okx/',
          title: 'National Weather Service - New York, NY',
          author: 'National Weather Service',
          text: 'Current conditions at New York LaGuardia Airport: Temperature 71°F, Wind SW at 8 mph, Humidity 68%, Barometer 30.12 in.',
          highlights: [
            'Current conditions at New York LaGuardia Airport',
            'Temperature 71°F',
            'Wind SW at 8 mph'
          ],
          highlightScores: [0.91, 0.89, 0.85],
          publishedAt: new Date().toISOString(),
          score: 0.90,
          favicon: 'https://www.weather.gov/favicon.ico'
        }
      ];
    } else {
      // Generic mocked results for other queries
      mockedResults = [
        {
          url: 'https://example.com/search-result-1',
          title: 'Search Result 1',
          text: 'This is a generic search result for your query.',
          score: 0.85,
          favicon: 'https://example.com/favicon.ico'
        },
        {
          url: 'https://example.com/search-result-2',
          title: 'Search Result 2',
          text: 'Another generic search result.',
          score: 0.80,
          favicon: 'https://example.com/favicon.ico'
        }
      ];
    }

    // Create response object and validate with Zod schema
    const response = {
      results: mockedResults
    };

    // Validate the response against the schema
    const validatedResponse = WebSearchResponseSchema.parse(response);

    // Return the validated response
    res.json(validatedResponse);

  } catch (error) {
    console.error('Error in web search:', error.message);
    if (error instanceof z.ZodError) {
      return res.status(500).json({
        error: 'Response validation failed',
        details: error.errors
      });
    }
    res.status(500).json({
      error: 'Failed to process web search request',
      message: error.message
    });
  }
});

// Health check endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Web Scraper API is running',
    usage: 'POST /scrape with body: { "url": "https://example.com" }'
  });
});

// Start the server
app.listen(PORT, () => {
  console.log(`Web scraper server is running on http://localhost:${PORT}`);
  console.log(`Send POST requests to http://localhost:${PORT}/scrape`);
  console.log(`Send POST requests to http://localhost:${PORT}/web-search`);
});

