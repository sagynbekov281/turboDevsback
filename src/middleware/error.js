exports.wrap = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
exports.notFound = (req, res) => res.status(404).json({ error: 'not found' });
exports.errorHandler = (err, req, res, next) => {
  console.error(err);
  const bad = err.status && err.status < 500;
  res.status(bad ? err.status : 500).json({ error: bad ? 'Bad request' : 'Server error' });
};
