// backend/server.js

import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const app = express();
const PORT = process.env.PORT || 3000;

// --- CORS Configuration ---
// Allows the frontend (and potentially local dev) to access the API.
const allowedOrigins = [
  'http://localhost:5173', // Your local frontend dev server (Vite default)
  process.env.FRONTEND_URL, // Your Netlify URL (set in Render environment variables)
  'https://app.netlify.com' // Netlify build environment
];

const corsOptions = {
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    
    // Check if the origin is in our list or is the Render API itself
    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      // For this project, we'll allow all requests, but a production site should restrict this line to:
      // callback(new Error('Not allowed by CORS'));
      callback(null, true); 
    }
  },
  methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
  credentials: true,
};

app.use(cors(corsOptions));
app.use(express.json());

// --- API Endpoints ---

// 1. GET /api/games - Retrieves the full list of games for the homepage
app.get('/api/games', async (req, res) => {
  try {
    const games = await prisma.game.findMany({
      // Sort by isFeatured first, then alphabetically
      orderBy: [
        { isFeatured: 'desc' },
        { title: 'asc' },
      ],
      select: {
        id: true,
        title: true,
        description: true,
        tags: true,
        thumbnail: true,
        isFeatured: true,
      }
    });
    res.json(games);
  } catch (error) {
    console.error('Error fetching games:', error);
    res.status(500).json({ error: 'Failed to fetch game list.' });
  }
});

// 2. GET /api/games/:id - Retrieves a single game with full details (including embed and license)
app.get('/api/games/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const game = await prisma.game.findUnique({
      where: { id: parseInt(id) },
    });

    if (!game) {
      return res.status(404).json({ error: 'Game not found.' });
    }

    res.json(game);
  } catch (error) {
    console.error(`Error fetching game ID ${id}:`, error);
    res.status(500).json({ error: 'Failed to fetch game details.' });
  }
});

// 3. Simple root health check
app.get('/', (req, res) => {
  res.send('Gameforge API is running and ready.');
});


// --- Server Start ---
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});