
const express = require('express');
const router = express.Router();

const { services, events } = require('../models/models');

const authMiddleWare = require('../auth/authMiddleWare');
const { requireRole } = authMiddleWare;
const withOrg = require('../auth/withOrg');

router.use(authMiddleWare);

// Escape search input
function escapeRegex(value) {
  return String(value || '').replace(
    /[.*+?^${}()|[\]\\]/g,
    '\\$&'
  );
}

// Allow only editable service fields
function serviceFields(body) {
  const data = {};

  for (const field of [
    'name',
    'description',
    'status'
  ]) {
    if (body[field] !== undefined) {
      data[field] = body[field];
    }
  }

  return data;
}

// GET all services
router.get('/', async (req, res, next) => {
  try {
    const results = await services
      .find(withOrg({}, req))
      .sort({ name: 1 });

    res.json(results);
  } catch (error) {
    next(error);
  }
});

// GET service by ID
router.get('/id/:id', async (req, res, next) => {
  try {
    const service = await services.findOne(
      withOrg({ _id: req.params.id }, req)
    );

    if (!service) {
      return res.status(404).json({
        error: 'Service not found'
      });
    }

    res.json(service);
  } catch (error) {
    next(error);
  }
});

// Search services
router.get('/search', async (req, res, next) => {
  try {
    const query = withOrg({}, req);

    switch (req.query.searchBy) {
      case 'name':
        query.name = {
          $regex: escapeRegex(req.query.name),
          $options: 'i'
        };
        break;

      case 'description':
        query.description = {
          $regex: escapeRegex(req.query.description),
          $options: 'i'
        };
        break;

      default:
        return res.status(400).json({
          error: 'Invalid search option'
        });
    }

    res.json(await services.find(query));
  } catch (error) {
    next(error);
  }
});

// Create service - Editor only
router.post('/', requireRole('editor'), async (req, res, next) => {
  try {
    await services.create({
      ...serviceFields(req.body),
      org: req.user.orgId
    });

    res.status(200).send(
      'New service created successfully'
    );
  } catch (error) {
    next(error);
  }
});

// Update service - Editor only
router.put('/update/:id', requireRole('editor'), async (req, res, next) => {
  try {
    const service = await services.findOneAndUpdate(
      withOrg({ _id: req.params.id }, req),
      { $set: serviceFields(req.body) },
      { new: true, runValidators: true }
    );

    if (!service) {
      return res.status(404).json({
        error: 'Service not found'
      });
    }

    res.status(200).send(
      'Service updated successfully'
    );
  } catch (error) {
    next(error);
  }
});

// Delete service - Editor only
router.delete('/:id', requireRole('editor'), async (req, res, next) => {
  try {
    const filter = withOrg(
      { _id: req.params.id },
      req
    );

    const service = await services.findOne(filter);

    if (!service) {
      return res.status(404).json({
        error: 'Service not found'
      });
    }

    const serviceEvents = await events.exists(
      withOrg({ services: req.params.id }, req)
    );

    if (serviceEvents) {
      return res.status(400).json({
        error: 'Service cannot be deleted because it is being used by events.'
      });
    }

    await services.findOneAndDelete(filter);

    res.status(200).send(
      'Service deleted successfully'
    );
  } catch (error) {
    next(error);
  }
});

module.exports = router;
