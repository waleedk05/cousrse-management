function formatPayload(payload) {
  return payload ? ` | ${JSON.stringify(payload)}` : "";
}

export const consoleLogger = {
  info(message, payload) {
    console.info(`[App] ${message}${formatPayload(payload)}`);
  },
  warn(message, payload) {
    console.warn(`[App] ${message}${formatPayload(payload)}`);
  },
  error(message, payload) {
    console.error(`[App] ${message}${formatPayload(payload)}`);
  },
};

export const dbLogger = {
  info(message, payload) {
    console.info(`[DB] ${message}${formatPayload(payload)}`);
  },
  warn(message, payload) {
    console.warn(`[DB] ${message}${formatPayload(payload)}`);
  },
  error(message, payload) {
    console.error(`[DB] ${message}${formatPayload(payload)}`);
  },
};

export const activityLogger = {
  info(message, payload) {
    console.info(`[Activity] ${message}${formatPayload(payload)}`);
  },
};
