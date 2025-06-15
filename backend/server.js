const connectToMongo = require('./db');

connectToMongo().then(async (client) => {
  const db = client.db('virtualartgallerydb');
  const collection = db.collection('testCollection');

  const result = await collection.insertOne({
    name: 'Test1',
    artist: 'test1',
    year: 2025
  });

  console.log('Inserted document:', result.insertedId);

  await client.close();
});
