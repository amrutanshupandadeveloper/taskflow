/**
 * Middleware to validate task creation and update requests.
 */
function validateTaskInput(req, res, next) {
  const { title, priority } = req.body;

  // Enforce title non-empty validation
  if (!title || typeof title !== 'string' || title.trim() === '') {
    return res.status(400).json({
      error: 'Validation Error',
      message: 'Task title is required and cannot be empty.'
    });
  }

  // Enforce priority values if provided
  if (priority && !['Low', 'Medium', 'High'].includes(priority)) {
    return res.status(400).json({
      error: 'Validation Error',
      message: 'Priority must be one of: Low, Medium, High.'
    });
  }

  // Clean title string
  req.body.title = title.trim();
  if (req.body.description) {
    req.body.description = req.body.description.trim();
  }

  next();
}

module.exports = { validateTaskInput };
