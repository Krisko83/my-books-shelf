export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
    if (!error) {
        return fallback;
    }

    if (typeof error === 'string') {
        return error;
    }

 
    const data = error.response?.data;

    if (data) {
        if (typeof data === 'string') {
            return data;
        }

        const message =
            data.msg ||
            data.error_description ||
            data.message ||
            data.error;

        if (message) {
            return String(message);
        }
    }
 
    if (error.request && !error.response) {
        return 'Network error. Please check your connection.';
    }

    return error.message ? String(error.message) : fallback;
}
