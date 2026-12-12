const jwt = require('jsonwebtoken');

// Read token from "token" cookie or "Authorization: Bearer <token>" (no cookie-parser allowed)
function extractToken(cookieHeader = '', authHeader = '') {
  const match = cookieHeader.split(';').map((c) => c.trim()).find((c) => c.startsWith('token='));
  if (match) return decodeURIComponent(match.slice(6));
  if (authHeader.startsWith('Bearer ')) return authHeader.slice(7);
  return null;
}

function authenticate(req, res, next) {
  const token = extractToken(req.headers.cookie, req.headers.authorization);
  if (!token) return res.status(403).json({ message: 'No token provided' });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET); // { id, username, role }
    next();
  } catch {
    res.status(401).json({ message: 'Invalid or expired token' });
  }
}

// RBAC: authorize('admin')
const authorize = (...roles) => (req, res, next) =>
  roles.includes(req.user.role) ? next() : res.status(403).json({ message: 'Forbidden: insufficient role' });

module.exports = { authenticate, authorize, extractToken };
