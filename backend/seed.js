
require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const {
  orgs,
  users,
  clients,
  services,
  events
} = require('./models/models');

mongoose.set('strictQuery', false);

async function seedDatabase() {
  try {
    if (!process.env.MONGO_URL) {
      throw new Error('MONGO_URL is missing');
    }

    if (
      !process.env.ORG_ID ||
      !mongoose.Types.ObjectId.isValid(process.env.ORG_ID)
    ) {
      throw new Error('Invalid or missing ORG_ID');
    }

    await mongoose.connect(process.env.MONGO_URL);

    const orgId = new mongoose.Types.ObjectId(
      process.env.ORG_ID
    );

    // Create database indexes
    await users.collection.createIndex(
      { org: 1, username: 1 },
      { unique: true }
    );

    await clients.collection.createIndex({ orgs: 1 });

    await clients.collection.createIndex({
      orgs: 1,
      email: 1
    });

    await services.collection.createIndex({
      org: 1,
      name: 1
    });

    await events.collection.createIndex({
      org: 1,
      date: -1
    });

    await events.collection.createIndex({
      org: 1,
      attendees: 1
    });

    console.log('Database indexes created successfully');

    // Create organization
    await orgs.updateOne(
      { _id: orgId },
      {
        $setOnInsert: {
          name: 'Community Center'
        }
      },
      { upsert: true }
    );

    // Required demo accounts
    const accounts = [
      {
        username: process.env.SEED_EDITOR_USERNAME || 'admin',
        password: process.env.SEED_EDITOR_PASSWORD || 'admin',
        role: 'editor'
      },
      {
        username: process.env.SEED_VIEWER_USERNAME || 'user',
        password: process.env.SEED_VIEWER_PASSWORD || 'user',
        role: 'viewer'
      }
    ];

    for (const account of accounts) {
      const hash = await bcrypt.hash(
        account.password,
        10
      );

      await users.updateOne(
        {
          username: account.username,
          org: orgId
        },
        {
          $set: {
            password: hash,
            role: account.role
          },
          $setOnInsert: {
            _id: new mongoose.Types.ObjectId()
          }
        },
        { upsert: true }
      );
    }

    // Create sample client
    const client = await clients.findOneAndUpdate(
      {
        email: 'demo@example.com',
        orgs: orgId
      },
      {
        $setOnInsert: {
          firstName: 'John',
          lastName: 'Smith',
          phoneNumber: {
            primary: '7135550100'
          },
          address: {
            city: 'Houston',
            zip: '77002'
          },
          orgs: [orgId]
        }
      },
      {
        upsert: true,
        new: true
      }
    );

    // Create sample service
    const service = await services.findOneAndUpdate(
      {
        name: 'Food Assistance',
        org: orgId
      },
      {
        $setOnInsert: {
          description: 'Community food assistance program',
          status: 'Active'
        }
      },
      {
        upsert: true,
        new: true
      }
    );

    // Create sample event
    await events.updateOne(
      {
        name: 'Community Food Drive',
        org: orgId
      },
      {
        $setOnInsert: {
          date: new Date(),
          description: 'Community assistance event',
          address: {
            city: 'Houston',
            zip: '77002'
          }
        },
        $addToSet: {
          services: service._id,
          attendees: client._id
        }
      },
      { upsert: true }
    );

    console.log('Database initialization successful!');
    console.log('Editor account initialized');
    console.log('Viewer account initialized');

  } catch (error) {
    console.error(
      'Database initialization failed:',
      error.name
    );

    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedDatabase();
