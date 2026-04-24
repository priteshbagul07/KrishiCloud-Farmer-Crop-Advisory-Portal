// Name: Pritesh Bagul (123B1D038)
// GET /api/crops — static crop info list used in dropdowns & advisory

const express = require('express');
const router  = express.Router();

const CROPS = [
  { name: 'Wheat',     season: 'Rabi',   tips: 'Irrigate at tillering stage. Watch for rust disease.' },
  { name: 'Rice',      season: 'Kharif', tips: 'Maintain 5cm water level. Check for brown plant hopper.' },
  { name: 'Maize',     season: 'Kharif', tips: 'Apply nitrogen in 3 splits. Control stem borer early.' },
  { name: 'Sugarcane', season: 'Annual', tips: 'Ratoon management is key. Watch for red rot disease.' },
  { name: 'Cotton',    season: 'Kharif', tips: 'Monitor for bollworm. Avoid excess irrigation.' },
  { name: 'Soybean',   season: 'Kharif', tips: 'Inoculate seeds with Rhizobium. Control yellow mosaic virus.' },
  { name: 'Tomato',    season: 'All',    tips: 'Stake plants at 30cm height. Watch for leaf curl virus.' },
  { name: 'Onion',     season: 'Rabi',   tips: 'Lift when tops fall. Cure in shade for 2 weeks.' },
  { name: 'Potato',    season: 'Rabi',   tips: 'Earth up at 30 days. Control late blight with fungicide.' },
  { name: 'Other',     season: 'Varies', tips: 'Consult local Krishi Vigyan Kendra for specific advice.' },
];

// GET /api/crops
router.get('/', (req, res) => res.json(CROPS));

module.exports = router;
