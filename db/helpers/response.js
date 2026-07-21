export function ok(data, meta = {}) {
  return {
    success: true,
    data,
    meta,
  };
}

export function fail(error, meta = {}) {
  return {
    success: false,
    error: {
      name: error?.name || "Error",
      message: error?.message || "Unexpected error",
      details: error?.details || null,
    },
    meta,
  };
}
