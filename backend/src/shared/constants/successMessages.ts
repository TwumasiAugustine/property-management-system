/**
 * Standard success messages used across the application
 * Keep keys stable to allow centralized usage in services/controllers/listeners
 */

export const SUCCESS_MESSAGES = {
	USER_CREATED: 'User account created successfully.',
	USER_UPDATED: 'User updated successfully.',
	USER_DELETED: 'User deleted successfully.',
	LOGIN_SUCCESS: 'Logged in successfully.',
	LOGOUT_SUCCESS: 'Logged out successfully.',
	PASSWORD_RESET_REQUESTED: 'Password reset link sent to your email.',
	PASSWORD_RESET_SUCCESS: 'Password reset successfully.',
	PROFILE_UPDATED: 'Profile updated successfully.',
	EMAIL_VERIFIED: 'Email verified successfully.',
	OTP_VERIFIED: 'OTP verified successfully.',

	PROPERTY_CREATED: 'Property created successfully.',
	PROPERTY_UPDATED: 'Property updated successfully.',
	PROPERTY_DELETED: 'Property deleted successfully.',

	LISTING_PUBLISHED: 'Listing published successfully.',
	LISTING_UNPUBLISHED: 'Listing unpublished successfully.',

	BOOKING_CREATED: 'Booking created successfully.',
	LEASE_CREATED: 'Lease created successfully.',

	PAYMENT_INITIATED: 'Payment initiated successfully.',
	PAYMENT_SUCCESS: 'Payment completed successfully.',
	PAYMENT_VERIFIED: 'Payment verified successfully.',

	DOCUMENT_UPLOADED: 'Document uploaded successfully.',
	IMAGE_UPLOADED: 'Image uploaded successfully.',

	ROLE_CREATED: 'Role created successfully.',
	ROLE_UPDATED: 'Role updated successfully.',
	PERMISSION_ASSIGNED: 'Permission assigned successfully.',

	SEED_COMPLETED: 'Initial data seeded successfully.',

	OPERATION_SUCCESS: 'Operation completed successfully.'
} as const;

export type SuccessMessageKey = keyof typeof SUCCESS_MESSAGES;

export const getSuccessMessage = (key: SuccessMessageKey): string => {
	return SUCCESS_MESSAGES[key];
};

export default SUCCESS_MESSAGES;
