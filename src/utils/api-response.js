class ApiResponse {
  constructor(statusCode, data, message = "Success") {
    this.statusCode = statusCode;
    this.data = data;
    this.message = message;
    this.success = statusCode < 400; //becasue anything above 400 would consider as an error..
  }
}

export { ApiResponse };
