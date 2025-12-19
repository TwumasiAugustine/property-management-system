/**
 * Standard error messages used across the application
 * Keep keys stable to allow centralized usage in services/controllers/middleware
 */

export const ERROR_MESSAGES = {
	USER_NOT_FOUND: 'User not found.',
	INVALID_CREDENTIALS: 'Invalid credentials provided.',
	AUTH_REQUIRED: 'Authentication required.',
	FORBIDDEN: 'You do not have permission to perform this action.',
	VALIDATION_FAILED: 'Validation failed for the provided data.',
	RESOURCE_NOT_FOUND: 'Requested resource not found.',
	INTERNAL_SERVER_ERROR: 'An unexpected error occurred. Please try again later.',
	TOKEN_EXPIRED: 'Authentication token expired.',
	TOKEN_INVALID: 'Authentication token is invalid.',
	DUPLICATE_RESOURCE: 'Resource already exists.',
	FILE_TOO_LARGE: 'Uploaded file exceeds allowed size.',
	INVALID_FILE_TYPE: 'Uploaded file type is not supported.',
	PAYMENT_FAILED: 'Payment processing failed.',
	PAYMENT_VERIFICATION_FAILED: 'Payment verification failed.',
	ROLE_NOT_FOUND: 'Role not found.',
	PERMISSION_DENIED: 'Permission denied for this operation.',
	SEED_FAILED: 'Failed to seed initial data.',
	OPERATION_FAILED: 'Operation failed. Please try again.'
} as const;

export type ErrorMessageKey = keyof typeof ERROR_MESSAGES;

export const getErrorMessage = (key: ErrorMessageKey): string => {
	return ERROR_MESSAGES[key];
};

export default ERROR_MESSAGES;

