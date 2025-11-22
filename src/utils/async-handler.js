const asyncHandler = (requestHandler) => {
  return (req, res, next) => {
    Promise
    .resolve(requestHandler(req, res, next))
    .catch((err) => next(err));
  };
};

export { asyncHandler };


///we write asyncHandler function to avoid many try catch block, here asyncHandler is a higher order function which takes another function named requestHandler as argument.. here asyncHandler is a wrapper for that function.
