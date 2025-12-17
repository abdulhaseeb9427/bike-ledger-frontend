const isDevelopment = import.meta.env.DEV;

export const logger = {
  error: (message, error) => {
    if (isDevelopment) {
      console.error(message, error);
    }
  },
  warn: (message, data) => {
    if (isDevelopment) {
      console.warn(message, data);
    }
  },
  info: (message, data) => {
    if (isDevelopment) {
      console.log(message, data);
    }
  },
};

