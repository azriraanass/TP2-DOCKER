import fs from 'fs';
import csv from 'csv-parser';
import { MongoClient } from 'mongodb';

const URI = process.env.MONGO_URI || 'mongodb://localhost:27017';

interface Sensor {
  sensor_id: string;
  latitude: number;
  longitude: number;
}

async function importData(): Promise<void> {
  const client = new MongoClient(URI);
  await client.connect();
  console.log('Connecté à MongoDB');

  // Réinitialisation de la collection avant l'import
  const collection = client.db('traffic').collection('sensors');
  await collection.deleteMany({});

  const sensors: Sensor[] = [];

  // Lecture et parsing du fichier CSV
  await new Promise<void>((resolve, reject) => {
    fs.createReadStream('/app/data/graph_sensor_locations_bay.csv')
      .pipe(csv({ headers: ['sensor_id', 'latitude', 'longitude'] }))
      .on('data', (row: any) => {
        sensors.push({
          sensor_id: row['sensor_id'],
          latitude: parseFloat(row['latitude']),
          longitude: parseFloat(row['longitude'])
        });
      })
      .on('end', resolve)
      .on('error', reject);
  });

  await collection.insertMany(sensors);
  console.log(`${sensors.length} capteurs insérés dans MongoDB`);

  await client.close();
}

importData().catch(console.error);