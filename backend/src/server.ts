import express, { Request, Response } from 'express';
import cors from 'cors';
import { MongoClient } from 'mongodb';
const app = express();
const PORT = 3000;
const URI = process.env.MONGO_URI || 'mongodb://localhost:27017';

const client = new MongoClient(URI);

app.use(cors());
app.use(express.json());

/** */
app.get('/api/sensors', async (req: Request, res: Response) => {
  try {
    await client.connect();
    const sensors = await client
      .db('traffic')
      .collection('sensors')
      .find()
      .toArray();
    res.json(sensors);
  } catch (err) {
    res.status(500).json({ error: 'Erreur MongoDB' });
  }
});

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
