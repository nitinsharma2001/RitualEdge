export const formatPrice = (price) => {
  if (!price && price !== 0) return '₹0';
  return '₹' + Number(price).toLocaleString('en-IN');
};

export const formatDate = (date) => {
  if (!date) return '';
  const d = new Date(date);
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export const formatDateTime = (date) => {
  if (!date) return '';
  const d = new Date(date);
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const getStatusColor = (status) => {
  const map = {
    pending: '#F59E0B',
    confirmed: '#3B82F6',
    assigned: '#8B5CF6',
    in_progress: '#6366F1',
    completed: '#10B981',
    cancelled: '#EF4444',
    processing: '#3B82F6',
    failed: '#EF4444',
    refunded: '#F97316',
    approved: '#10B981',
    rejected: '#EF4444',
    suspended: '#6B7280',
  };
  return map[status] || '#6B7280';
};

export const getCategoryIcon = (category) => {
  const map = {
    pandit: 'book-open-variant',
    catering: 'food',
    photography: 'camera',
    videography: 'video',
    venue: 'office-building',
    hotel: 'bed',
    decoration: 'flower',
    clothing: 'tshirt-crew',
    tailoring: 'content-cut',
    event_supplies: 'package-variant',
    transport: 'truck',
    logistics: 'truck-delivery',
    cleaning: 'broom',
    online_puja: 'laptop',
  };
  return map[category] || 'help-circle';
};

export const getCategoryLabel = (category) => {
  const map = {
    pandit: 'Pandit',
    catering: 'Catering',
    photography: 'Photography',
    videography: 'Videography',
    venue: 'Venue',
    hotel: 'Hotel',
    decoration: 'Decoration',
    clothing: 'Clothing',
    tailoring: 'Tailoring',
    event_supplies: 'Event Supplies',
    transport: 'Transport',
    logistics: 'Logistics',
    cleaning: 'Cleaning',
    online_puja: 'Online Puja',
  };
  return map[category] || category;
};

export const timeAgo = (date) => {
  if (!date) return '';
  const d = new Date(date);
  const now = new Date();
  const seconds = Math.floor((now - d) / 1000);
  if (seconds < 60) return 'Just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return formatDate(date);
};

export const getEventLabel = (eventType) => {
  const map = {
    wedding: 'Wedding',
    puja: 'Puja',
    havan: 'Havan',
    mundan: 'Mundan',
    engagement: 'Engagement',
    birthday: 'Birthday',
    anniversary: 'Anniversary',
    housewarming: 'Housewarming',
    naming_ceremony: 'Naming Ceremony',
    thread_ceremony: 'Thread Ceremony',
    funeral: 'Funeral',
    corporate_event: 'Corporate Event',
    other: 'Other',
  };
  return map[eventType] || eventType;
};
