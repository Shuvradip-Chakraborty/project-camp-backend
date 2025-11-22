import { validationResult } from "express-validator";
import { ApiError } from "../utils/api-error.js";

//it's a validator, most of the validator take three parametes:=> 1.res, 2. req, 3. next.
//mainly it's a MIDDLEWARE.......
export const validate = (res, req, next) => {
  const errors = validationResult(req);

  if (errors.isEmpty()) {
    return next();
  }
  const extractedErrors = []; //if there are errors we push into this empty array
  errors.array.map((err) =>
    extractedErrors.push({
      [err.path]: err.msg,
    }),
  );

  throw new ApiError(422, "Received data is not valid", extractedErrors)
};
