
const express = require('express');
const router = express.Router();

const authMiddleWare = require('../auth/authMiddleWare');
const { requireRole } = authMiddleWare;
const withOrg = require('../auth/withOrg');

const { events, clients, services } = require('../models/models');

router.use(authMiddleWare);

// Escape search input
function escapeRegex(value) {
  return String(value || '').replace(
    /[.*+?^${}()|[\]\\]/g,
    '\\$&'
  );
}

// Validate MongoDB IDs
function validId(id) {
  return typeof id === 'string' &&
    /^[a-fA-F0-9]{24}$/.test(id);
}

// Allow only editable event fields
function eventFields(body) {
  const data = {};

  for (const field of [
    'name',
    'description',
    'date',
    'address',
    'services'
  ]) {
    if (body[field] !== undefined) {
      data[field] = body[field];
    }
  }

  return data;
}

// Validate organization services
async function validServices(ids, req) {
  if (!Array.isArray(ids)) return false;
  if (!ids.every(validId)) return false;

  const uniqueIds = [...new Set(ids)];

  const count = await services.countDocuments(
    withOrg(
      { _id: { $in: uniqueIds } },
      req
    )
  );

  return count === uniqueIds.length;
}

// GET all events
router.get('/', async (req, res, next) => {
  try {
    const results = await events
      .find(withOrg({}, req))
      .sort({ date: -1 });

    res.json(results);
  } catch (error) {
    next(error);
  }
});

// GET event by ID
router.get('/id/:id', async (req, res, next) => {
  try {
    const event = await events.findOne(
      withOrg({ _id: req.params.id }, req)
    );

    if (!event) {
      return res.status(404).json({
        error: 'Event not found'
      });
    }

    res.json(event);
  } catch (error) {
    next(error);
  }
});

// Search events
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

      case 'date':
        query.date = req.query.eventDate;
        break;

      default:
        return res.status(400).json({
          error: 'Invalid search option'
        });
    }

    res.json(await events.find(query));
  } catch (error) {
    next(error);
  }
});

// GET registered events for a client
router.get('/client/:id', async (req, res, next) => {
  try {
    const client = await clients.exists(
      withOrg({ _id: req.params.id }, req, 'orgs')
    );

    if (!client) {
      return res.status(404).json({
        error: 'Client not found'
      });
    }

    const results = await events.find(
      withOrg({ attendees: req.params.id }, req)
    );

    res.json(results);
  } catch (error) {
    next(error);
  }
});

// GET events not registered by a client
router.get('/client/:id/not-registered', async (req, res, next) => {
  try {
    const client = await clients.exists(
      withOrg({ _id: req.params.id }, req, 'orgs')
    );

    if (!client) {
      return res.status(404).json({
        error: 'Client not found'
      });
    }

    const results = await events.find(
      withOrg(
        { attendees: { $nin: [req.params.id] } },
        req
      )
    );

    res.json(results);
  } catch (error) {
    next(error);
  }
});

// GET event attendees
router.get('/attendees/:id', async (req, res, next) => {
  try {
    const event = await events.findOne(
      withOrg({ _id: req.params.id }, req)
    );

    if (!event) {
      return res.status(404).json({
        error: 'Event not found'
      });
    }

    const attendees = await clients.find(
      withOrg(
        { _id: { $in: event.attendees } },
        req,
        'orgs'
      )
    );

    res.json(attendees);
  } catch (error) {
    next(error);
  }
});

// GET events associated with a service
router.get('/service/:id', async (req, res, next) => {
  try {
    const service = await services.exists(
      withOrg({ _id: req.params.id }, req)
    );

    if (!service) {
      return res.status(404).json({
        error: 'Service not found'
      });
    }

    const results = await events.find(
      withOrg({ services: req.params.id }, req)
    ).select('_id name date address.line1');

    res.json(results);
  } catch (error) {
    next(error);
  }
});

// Create event - Editor only
router.post('/', requireRole('editor'), async (req, res, next) => {
  try {
    const data = eventFields(req.body);

    if (
      data.services !== undefined &&
      !(await validServices(data.services, req))
    ) {
      return res.status(400).json({
        error: 'Invalid event services'
      });
    }

    await events.create({
      ...data,
      org: req.user.orgId,
      attendees: []
    });

    res.status(200).send(
      'New event created successfully'
    );
  } catch (error) {
    next(error);
  }
});

// Update event - Editor only
router.put('/update/:id', requireRole('editor'), async (req, res, next) => {
  try {
    const data = eventFields(req.body);

    if (
      data.services !== undefined &&
      !(await validServices(data.services, req))
    ) {
      return res.status(400).json({
        error: 'Invalid event services'
      });
    }

    const event = await events.findOneAndUpdate(
      withOrg({ _id: req.params.id }, req),
      { $set: data },
      { new: true, runValidators: true }
    );

    if (!event) {
      return res.status(404).json({
        error: 'Event not found'
      });
    }

    res.status(200).send(
      'Event updated successfully'
    );
  } catch (error) {
    next(error);
  }
});

// Register attendee - Editor only
router.put('/register', requireRole('editor'), async (req, res, next) => {
  try {
    const eventId = req.query.event;
    const clientId = req.query.client;

    if (!validId(eventId) || !validId(clientId)) {
      return res.status(400).json({
        error: 'Invalid event or client ID'
      });
    }

    const client = await clients.exists(
      withOrg({ _id: clientId }, req, 'orgs')
    );

    if (!client) {
      return res.status(404).json({
        error: 'Client not found'
      });
    }

    const result = await events.updateOne(
      withOrg({ _id: eventId }, req),
      { $addToSet: { attendees: clientId } }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({
        error: 'Event not found'
      });
    }

    if (result.modifiedCount === 0) {
      return res.status(200).json({
        message: 'Already registered'
      });
    }

    res.status(200).json({
      message: 'Client added to event'
    });
  } catch (error) {
    next(error);
  }
});

// Deregister attendee - Editor only
router.put('/deregister', requireRole('editor'), async (req, res, next) => {
  try {
    const eventId = req.query.event;
    const clientId = req.query.client;

    if (!validId(eventId) || !validId(clientId)) {
      return res.status(400).json({
        error: 'Invalid event or client ID'
      });
    }

    const client = await clients.exists(
      withOrg({ _id: clientId }, req, 'orgs')
    );

    if (!client) {
      return res.status(404).json({
        error: 'Client not found'
      });
    }

    const result = await events.updateOne(
      withOrg({ _id: eventId }, req),
      { $pull: { attendees: clientId } }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({
        error: 'Event not found'
      });
    }

    if (result.modifiedCount === 0) {
      return res.status(200).json({
        message: 'Not registered'
      });
    }

    res.status(200).json({
      message: 'Client deregistered from event'
    });
  } catch (error) {
    next(error);
  }
});

// Delete event - Editor only
router.delete('/:id', requireRole('editor'), async (req, res, next) => {
  try {
    const event = await events.findOneAndDelete(
      withOrg(
        {
          _id: req.params.id,
          attendees: { $size: 0 }
        },
        req
      )
    );

    if (!event) {
      const exists = await events.exists(
        withOrg({ _id: req.params.id }, req)
      );

      if (!exists) {
        return res.status(404).json({
          error: 'Event not found'
        });
      }

      return res.status(400).json({
        error: "Event has attendees and can't be deleted."
      });
    }

    res.status(200).send(
      'Event deleted successfully'
    );
  } catch (error) {
    next(error);
  }
});

// GET dashboard event attendance
router.get('/attendance', async (req, res, next) => {
  try {
    const twoMonthsAgo = new Date();

    twoMonthsAgo.setMonth(
      twoMonthsAgo.getMonth() - 2
    );

    const results = await events.find(
      withOrg(
        { date: { $gte: twoMonthsAgo } },
        req
      )
    ).sort({ date: 1 });

    res.json(results);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
