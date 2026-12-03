
const express = require('express');
const router = express.Router();

const authMiddleWare = require('../auth/authMiddleWare');
const { requireRole } = authMiddleWare;
const withOrg = require('../auth/withOrg');

const { clients, events } = require('../models/models');

router.use(authMiddleWare);

// Escape search input
function escapeRegex(value) {
  return String(value || '').replace(
    /[.*+?^${}()|[\]\\]/g,
    '\\$&'
  );
}

// Allow only editable client fields
function clientFields(body) {
  const data = {};

  for (const field of [
    'firstName',
    'middleName',
    'lastName',
    'email',
    'phoneNumber',
    'address'
  ]) {
    if (body[field] !== undefined) {
      data[field] = body[field];
    }
  }

  return data;
}

// GET all clients
router.get('/', async (req, res, next) => {
  try {
    const results = await clients.find(
      withOrg({}, req, 'orgs')
    );

    res.json(results);
  } catch (error) {
    next(error);
  }
});

// GET client by ID
router.get('/id/:id', async (req, res, next) => {
  try {
    const client = await clients.findOne(
      withOrg({ _id: req.params.id }, req, 'orgs')
    );

    if (!client) {
      return res.status(404).json({
        error: 'Client not found'
      });
    }

    res.json(client);
  } catch (error) {
    next(error);
  }
});

// Search clients
router.get('/search', async (req, res, next) => {
  try {
    const query = withOrg({}, req, 'orgs');

    switch (req.query.searchBy) {
      case 'name':
        if (req.query.firstName) {
          query.firstName = {
            $regex: escapeRegex(req.query.firstName),
            $options: 'i'
          };
        }

        if (req.query.lastName) {
          query.lastName = {
            $regex: escapeRegex(req.query.lastName),
            $options: 'i'
          };
        }
        break;

      case 'number':
        if (req.query.phoneNumber) {
          query['phoneNumber.primary'] = {
            $regex: escapeRegex(req.query.phoneNumber),
            $options: 'i'
          };
        }
        break;

      default:
        return res.status(400).json({
          error: 'Invalid search option'
        });
    }

    res.json(await clients.find(query));
  } catch (error) {
    next(error);
  }
});

// Create client - Editor only
router.post('/', requireRole('editor'), async (req, res, next) => {
  try {
    await clients.create({
      ...clientFields(req.body),
      orgs: [req.user.orgId]
    });

    res.status(200).send(
      'New client created successfully'
    );
  } catch (error) {
    next(error);
  }
});

// Update client - Editor only
router.put('/update/:id', requireRole('editor'), async (req, res, next) => {
  try {
    const client = await clients.findOneAndUpdate(
      withOrg({ _id: req.params.id }, req, 'orgs'),
      { $set: clientFields(req.body) },
      { new: true, runValidators: true }
    );

    if (!client) {
      return res.status(404).json({
        error: 'Client not found'
      });
    }

    res.status(200).send(
      'Client updated successfully'
    );
  } catch (error) {
    next(error);
  }
});

// Delete client - Editor only
router.delete('/:id', requireRole('editor'), async (req, res, next) => {
  try {
    const filter = withOrg(
      { _id: req.params.id },
      req,
      'orgs'
    );

    const client = await clients.findOne(filter);

    if (!client) {
      return res.status(404).json({
        error: 'Client not found'
      });
    }

    const registeredEvent = await events.exists(
      withOrg({ attendees: req.params.id }, req)
    );

    if (registeredEvent) {
      return res.status(406).json({
        error: "Client is signed up for events and can't be deleted."
      });
    }

    // Preserve clients shared with other organizations
    if (client.orgs.length > 1) {
      await clients.updateOne(
        filter,
        { $pull: { orgs: req.user.orgId } }
      );
    } else {
      await clients.findOneAndDelete(filter);
    }

    res.status(200).send(
      'Client deleted successfully'
    );
  } catch (error) {
    next(error);
  }
});

// GET dashboard clients by ZIP code
router.get('/byzip', async (req, res, next) => {
  try {
    const results = await clients.aggregate([
      {
        $match: withOrg(
          {
            'address.zip': {
              $exists: true,
              $ne: ''
            }
          },
          req,
          'orgs'
        )
      },
      {
        $group: {
          _id: '$address.zip',
          count: { $sum: 1 }
        }
      }
    ]);

    res.json(results);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
