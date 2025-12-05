# Web Scraper API

A simple Node.js Express server that: 
- Scrapes HTML content from websites
- Provides mocked web search functionality for "What is current weather in New York?" 

## Installation

```bash
npm install
```

## Usage

### Start the server

```bash
npm start
```

The server will run on `http://localhost:9065`

### For development (with auto-restart)

```bash
npm run dev
```

## API Endpoints

### POST /scrape

Scrapes the HTML content from a provided URL.

**Request Body:**
```json
{
  "url": "https://example.com"
}
```

**Response:**
```json
{
  "type": "text/html",
  "data": "<html>...</html>"
}
```

### POST /web-search

Performs a web search and returns mocked search results. The response adheres to a Zod schema for validation.

**Request Body:**
```json
{
  "query": "What is current weather in New York?"
}
```

**Response:**
```json
{
  "results": [
    {
      "url": "https://weather.com/weather/today/l/New+York+NY",
      "title": "New York Weather Today | Weather.com",
      "author": "Weather Channel",
      "text": "Current weather conditions in New York: Partly cloudy, 72°F. High 75°F, Low 65°F. Humidity 65%.",
      "highlights": [
        "Current weather conditions in New York",
        "Partly cloudy, 72°F",
        "High 75°F, Low 65°F"
      ],
      "highlightScores": [0.95, 0.92, 0.88],
      "publishedAt": "2024-01-15T10:30:45.123Z",
      "score": 0.95,
      "favicon": "https://weather.com/favicon.ico"
    }
  ]
}
```

