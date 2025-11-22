class ApiError extends Error { //Error is inbuilt class and ApiError is extending from Error
  constructor(
    statusCode,
    message = "Something went wrong",
    errors = [], //for any error comes we push into the errors array
    stack = "",     
  ) {
    super(message); //super call the constructor of the parent class(here Error)   means call the constructor of the Error with its own message.
    this.statusCode = statusCode;
    this.data = null;
    this.message = message;
    this.success = false;
    this.errors = errors;

    if (stack) {
      this.stack = stack;
    } else {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}

export { ApiError };


/*    ...VISUAL REPRESENTATION...
        ┌────────────────────┐
        │      Error         │  ← Parent class (built-in)
        │  constructor(msg)  │
        │  this.message=msg  │
        │  this.stack=trace  │
        └────────┬───────────┘
                 │
                 │  extends
                 ▼
        ┌────────────────────┐
        │     ApiError       │  ← Child class (your code)
        │  constructor(...)  │
        │  super(message)    │  ← calls Error constructor
        │  this.statusCode=… │
        └────────────────────┘

*/
