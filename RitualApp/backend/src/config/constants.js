module.exports = {
  ROLES: {
    CUSTOMER: 'customer',
    PROVIDER: 'provider',
    ADMIN: 'admin',
  },

  SERVICE_CATEGORIES: [
    'pandit',
    'catering',
    'photography',
    'videography',
    'venue',
    'hotel',
    'decoration',
    'clothing',
    'tailoring',
    'event_supplies',
    'transport',
    'logistics',
    'cleaning',
    'online_puja',
  ],

  EVENT_TYPES: [
    'wedding',
    'puja',
    'havan',
    'mundan',
    'engagement',
    'birthday',
    'anniversary',
    'housewarming',
    'naming_ceremony',
    'thread_ceremony',
    'funeral',
    'corporate_event',
    'other',
  ],

  BOOKING_STATUS: {
    PENDING: 'pending',
    CONFIRMED: 'confirmed',
    ASSIGNED: 'assigned',
    IN_PROGRESS: 'in_progress',
    COMPLETED: 'completed',
    CANCELLED: 'cancelled',
  },

  PAYMENT_STATUS: {
    PENDING: 'pending',
    PROCESSING: 'processing',
    COMPLETED: 'completed',
    FAILED: 'failed',
    REFUNDED: 'refunded',
  },

  PROVIDER_STATUS: {
    PENDING: 'pending',
    APPROVED: 'approved',
    REJECTED: 'rejected',
    SUSPENDED: 'suspended',
  },

  NOTIFICATION_TYPES: {
    BOOKING: 'booking',
    PAYMENT: 'payment',
    REVIEW: 'review',
    SYSTEM: 'system',
    PROMOTION: 'promotion',
  },

  COMMISSION_RATE: 0.10,
  FEATURED_LISTING_FEE: 500,
  PREMIUM_SUBSCRIPTION_MONTHLY: 999,
};
