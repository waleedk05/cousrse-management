export class DatabaseError extends Error {
  constructor(message, details = null) {
    super(message);
    this.name = "DatabaseError";
    this.details = details;
  }
}

export class ValidationError extends Error {
  constructor(message, details = null) {
    super(message);
    this.name = "ValidationError";
    this.details = details;
  }
}

export class NotFoundError extends Error {
  constructor(message, details = null) {
    super(message);
    this.name = "NotFoundError";
    this.details = details;
  }
}

export class ImportError extends Error {
  constructor(message, details = null) {
    super(message);
    this.name = "ImportError";
    this.details = details;
  }
}

export class ExportError extends Error {
  constructor(message, details = null) {
    super(message);
    this.name = "ExportError";
    this.details = details;
  }
}
