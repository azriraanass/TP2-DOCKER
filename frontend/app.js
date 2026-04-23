const BACKEND_URL = 'http://localhost:3000';

const map = L.map('map').setView([37.5, -122.1], 10);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  attribution: '© OpenStreetMap'
}).addTo(map);

// Récupération et affichage des capteurs sur la carte
fetch(`${BACKEND_URL}/api/sensors`)
  .then(res => res.json())
  .then(sensors => {
    sensors.forEach(sensor => {
      L.marker([sensor.latitude, sensor.longitude])
        .addTo(map)
        .bindPopup(`<b>Capteur ID:</b> ${sensor.sensor_id}`);
    });
    console.log(`${sensors.length} capteurs affichés`);
  })
  .catch(err => console.error('Erreur fetch:', err));
