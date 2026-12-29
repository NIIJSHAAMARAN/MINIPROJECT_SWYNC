export const errorHandler = (err, req, res, next) => {
  const status = err.status || (err.code === 11000 ? 409 : 500);
  if (status === 500) console.error(err);
  res.status(status).json({ message: err.code === 11000 ? 'Already exists' : status === 500 ? 'Server error' : err.message });
};
