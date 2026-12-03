
const jwt = require('jsonwebtoken');

// Verify authentication token
function requireAuth(req, res, next) {
  const header = req.header('Authorization');

  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({
      error: 'Authentication required'
    });
  }

  const token = header.split(' ')[1];

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET,
      { algorithms: ['HS256'] }
    );

    // Verify organization
    if (
      !decoded.orgId ||
      decoded.orgId !== process.env.ORG_ID
    ) {
      return res.status(401).json({
        error: 'Invalid organization'
      });
    }

    // Verify user role
    if (!['editor', 'viewer'].includes(decoded.role)) {
      return res.status(403).json({
        error: 'Invalid user role'
      });
    }

    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      error: 'Invalid or expired token'
    });
  }
}

// Verify user permissions
function requireRole(role) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        error: 'Authentication required'
      });
    }

    if (req.user.role !== role) {
      return res.status(403).json({
        error: 'Permission denied'
      });
    }

    next();
  };
}

module.exports = requireAuth;
module.exports.requireAuth = requireAuth;
module.exports.requireRole = requireRole;
