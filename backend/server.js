const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*', methods: ['GET', 'POST'] } });

// ─── ROUTE DEFINITIONS ──────────────────────────────────
const routesData = [
  {
    id: '47L',
    name: 'Secunderabad to Lingampally',
    speed: 0.00015,
    path: [
      { lat: 17.4334, lng: 78.5029, name: 'Secunderabad Bus Station' },
      { lat: 17.4375, lng: 78.4822, name: 'Paradise' },
      { lat: 17.4378, lng: 78.4700, name: 'Rasoolpura' },
      { lat: 17.4385, lng: 78.4600, name: 'Prakash Nagar' },
      { lat: 17.4348, lng: 78.4483, name: 'Begumpet' },
      { lat: 17.4455, lng: 78.4200, name: 'Panjagutta' },
      { lat: 17.4483, lng: 78.3967, name: 'Madhapur' },
      { lat: 17.4485, lng: 78.3815, name: 'Hitec City' },
      { lat: 17.4273, lng: 78.3674, name: 'Police Station Gachibowli' },
      { lat: 17.4165, lng: 78.3518, name: 'Gachibowli' },
      { lat: 17.4666, lng: 78.3322, name: 'Kothaguda' },
      { lat: 17.4851, lng: 78.3184, name: 'Lingampally Bus Stop' },
    ]
  },
  {
    id: '218',
    name: 'MGBS to JNTU Kukatpally',
    speed: 0.00012,
    path: [
      { lat: 17.3789, lng: 78.4816, name: 'MGBS' },
      { lat: 17.3924, lng: 78.4912, name: 'Koti' },
      { lat: 17.3927, lng: 78.4695, name: 'Abids' },
      { lat: 17.4027, lng: 78.4616, name: 'Lakdikapul' },
      { lat: 17.4115, lng: 78.4560, name: 'Liberty' },
      { lat: 17.4375, lng: 78.4482, name: 'Ameerpet' },
      { lat: 17.4579, lng: 78.4246, name: 'Erragadda' },
      { lat: 17.4843, lng: 78.4024, name: 'KPHB Colony' },
      { lat: 17.4933, lng: 78.3914, name: 'JNTU Kukatpally' },
    ]
  },
  {
    id: '113M',
    name: 'Uppal to Mehdipatnam',
    speed: 0.00014,
    path: [
      { lat: 17.3984, lng: 78.5583, name: 'Uppal X Roads' },
      { lat: 17.3895, lng: 78.5408, name: 'Nagole' },
      { lat: 17.3687, lng: 78.5223, name: 'Dilsukhnagar' },
      { lat: 17.3924, lng: 78.4912, name: 'Koti Bus Stand' },
      { lat: 17.4065, lng: 78.4960, name: 'RTC X Roads' },
      { lat: 17.4027, lng: 78.4616, name: 'Lakdikapul' },
      { lat: 17.3916, lng: 78.4357, name: 'Mehdipatnam Bus Stop' },
    ]
  }
];

// ─── GENERATE BUSES ─────────────────────────────────────
let buses = [];
let busCounter = 1001;

routesData.forEach(route => {
  for (let i = 0; i < 5; i++) {
    const segmentIndex = i % (route.path.length - 1);
    const startPoint = route.path[segmentIndex];
    const nextPoint = route.path[segmentIndex + 1];
    const t = Math.random();
    const lat = startPoint.lat + (nextPoint.lat - startPoint.lat) * t;
    const lng = startPoint.lng + (nextPoint.lng - startPoint.lng) * t;

    buses.push({
      id: `TS-${busCounter++}`,
      routeId: route.id,
      routeName: route.name,
      currentLoc: { lat, lng },
      targetIndex: segmentIndex + 1,
      path: route.path,
      speed: route.speed * (0.8 + Math.random() * 0.4),
      speedKmh: Math.floor(25 + Math.random() * 25),
      lastUpdated: Date.now(),
    });
  }
});

function calcDist(lat1, lng1, lat2, lng2) {
  return Math.sqrt(Math.pow(lat2 - lat1, 2) + Math.pow(lng2 - lng1, 2));
}

// ─── SIMULATION LOOP ────────────────────────────────────
setInterval(() => {
  buses.forEach(bus => {
    const target = bus.path[bus.targetIndex];
    const dist = calcDist(bus.currentLoc.lat, bus.currentLoc.lng, target.lat, target.lng);

    if (dist < bus.speed) {
      bus.currentLoc.lat = target.lat;
      bus.currentLoc.lng = target.lng;
      bus.targetIndex = (bus.targetIndex + 1) % bus.path.length;
    } else {
      const nx = (target.lat - bus.currentLoc.lat) / dist;
      const ny = (target.lng - bus.currentLoc.lng) / dist;
      bus.currentLoc.lat += nx * bus.speed;
      bus.currentLoc.lng += ny * bus.speed;
    }
    bus.speedKmh = Math.floor(20 + Math.random() * 30);
    bus.lastUpdated = Date.now();
  });
  io.emit('buses_update', buses);
}, 3000);

// ─── ENDPOINTS ──────────────────────────────────────────
app.get('/buses', (req, res) => res.json(buses));

app.get('/bus/:id', (req, res) => {
  const bus = buses.find(b => b.id === req.params.id);
  bus ? res.json(bus) : res.status(404).json({ error: 'Bus not found' });
});

app.post('/update-location', (req, res) => {
  const { bus_id, lat, lng } = req.body;
  const bus = buses.find(b => b.id === bus_id);
  if (bus) {
    bus.currentLoc = { lat: parseFloat(lat), lng: parseFloat(lng) };
    io.emit('buses_update', buses);
    res.json({ success: true, bus });
  } else {
    res.status(404).json({ error: 'Bus not found' });
  }
});

server.listen(5000, () => console.log('✅ Backend running on port 5000'));
