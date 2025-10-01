// import app from '../app.js';

// export default async (req, res) => {
//   if (req.method === 'OPTIONS') {
//     res.status(200).end();
//     return;
//   }

//   return app(req, res);
// };
import express from 'express';

const router = express.Router();

// Handle CORS preflight requests
router.options('*', (req, res) => {
  res.status(200).end();
});

// Define a sample GET route
router.get('/your-route', async (req, res) => {
  // Your logic for handling GET requests
  res.send('Handled GET request');
});

// Define more routes as needed
// router.post('/your-post-route', async (req, res) => {
//     // Your logic for handling POST requests
// });

export default router;