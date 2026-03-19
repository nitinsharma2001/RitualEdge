const UNSPLASH_BASE = 'https://images.unsplash.com';

const CATEGORY_IMAGES = {
  pandit: [
    `${UNSPLASH_BASE}/photo-1600693571498-89e0e6e11cca?w=600&h=400&fit=crop`,
    `${UNSPLASH_BASE}/photo-1609234656388-0693f3569e5f?w=600&h=400&fit=crop`,
    `${UNSPLASH_BASE}/photo-1545987796-200d7bfc6f70?w=600&h=400&fit=crop`,
  ],
  catering: [
    `${UNSPLASH_BASE}/photo-1555939594-58d7cb561ad1?w=600&h=400&fit=crop`,
    `${UNSPLASH_BASE}/photo-1567337710282-00832b415979?w=600&h=400&fit=crop`,
    `${UNSPLASH_BASE}/photo-1596797038530-2c107229654b?w=600&h=400&fit=crop`,
  ],
  photography: [
    `${UNSPLASH_BASE}/photo-1554048612-b6a482bc67e5?w=600&h=400&fit=crop`,
    `${UNSPLASH_BASE}/photo-1542038784456-1ea8e935640e?w=600&h=400&fit=crop`,
    `${UNSPLASH_BASE}/photo-1519741497674-611481863552?w=600&h=400&fit=crop`,
  ],
  videography: [
    `${UNSPLASH_BASE}/photo-1579566346927-c68383817a25?w=600&h=400&fit=crop`,
    `${UNSPLASH_BASE}/photo-1492691527719-9d1e07e534b4?w=600&h=400&fit=crop`,
    `${UNSPLASH_BASE}/photo-1574717024653-61fd2cf4d44d?w=600&h=400&fit=crop`,
  ],
  venue: [
    `${UNSPLASH_BASE}/photo-1519167758481-83f550bb49b3?w=600&h=400&fit=crop`,
    `${UNSPLASH_BASE}/photo-1464366400600-7168b8af9bc3?w=600&h=400&fit=crop`,
    `${UNSPLASH_BASE}/photo-1505236858219-8359eb29e329?w=600&h=400&fit=crop`,
  ],
  decoration: [
    `${UNSPLASH_BASE}/photo-1478146059778-26028b07395a?w=600&h=400&fit=crop`,
    `${UNSPLASH_BASE}/photo-1530103862676-de8c9debad1d?w=600&h=400&fit=crop`,
    `${UNSPLASH_BASE}/photo-1507504031003-b417219a0fde?w=600&h=400&fit=crop`,
  ],
  transport: [
    `${UNSPLASH_BASE}/photo-1494976388531-d1058494ceb8?w=600&h=400&fit=crop`,
    `${UNSPLASH_BASE}/photo-1549317661-bd32c8ce0db2?w=600&h=400&fit=crop`,
    `${UNSPLASH_BASE}/photo-1580273916550-e323be2ae537?w=600&h=400&fit=crop`,
  ],
  clothing: [
    `${UNSPLASH_BASE}/photo-1610030469983-98e550d6193c?w=600&h=400&fit=crop`,
    `${UNSPLASH_BASE}/photo-1583391733956-6c78276477e2?w=600&h=400&fit=crop`,
    `${UNSPLASH_BASE}/photo-1614252369475-531eba835eb1?w=600&h=400&fit=crop`,
  ],
  cleaning: [
    `${UNSPLASH_BASE}/photo-1581578731548-c64695cc6952?w=600&h=400&fit=crop`,
    `${UNSPLASH_BASE}/photo-1628177142898-93e36e4e3a50?w=600&h=400&fit=crop`,
    `${UNSPLASH_BASE}/photo-1563453392212-326f5e854473?w=600&h=400&fit=crop`,
  ],
  online_puja: [
    `${UNSPLASH_BASE}/photo-1600693571498-89e0e6e11cca?w=600&h=400&fit=crop`,
    `${UNSPLASH_BASE}/photo-1609234656388-0693f3569e5f?w=600&h=400&fit=crop`,
    `${UNSPLASH_BASE}/photo-1545987796-200d7bfc6f70?w=600&h=400&fit=crop`,
  ],
};

const EVENT_IMAGES = {
  wedding: `${UNSPLASH_BASE}/photo-1519741497674-611481863552?w=800&h=400&fit=crop`,
  puja: `${UNSPLASH_BASE}/photo-1600693571498-89e0e6e11cca?w=800&h=400&fit=crop`,
  havan: `${UNSPLASH_BASE}/photo-1609234656388-0693f3569e5f?w=800&h=400&fit=crop`,
  mundan: `${UNSPLASH_BASE}/photo-1545987796-200d7bfc6f70?w=800&h=400&fit=crop`,
  engagement: `${UNSPLASH_BASE}/photo-1511285560929-80b456fea0bc?w=800&h=400&fit=crop`,
  birthday: `${UNSPLASH_BASE}/photo-1530103862676-de8c9debad1d?w=800&h=400&fit=crop`,
  anniversary: `${UNSPLASH_BASE}/photo-1478146059778-26028b07395a?w=800&h=400&fit=crop`,
  housewarming: `${UNSPLASH_BASE}/photo-1505236858219-8359eb29e329?w=800&h=400&fit=crop`,
  naming_ceremony: `${UNSPLASH_BASE}/photo-1544776193-352d25ca82cd?w=800&h=400&fit=crop`,
  thread_ceremony: `${UNSPLASH_BASE}/photo-1600693571498-89e0e6e11cca?w=800&h=400&fit=crop`,
  funeral: `${UNSPLASH_BASE}/photo-1509042239860-f550ce710b93?w=800&h=400&fit=crop`,
  corporate_event: `${UNSPLASH_BASE}/photo-1540575467063-178a50c2df87?w=800&h=400&fit=crop`,
  other: `${UNSPLASH_BASE}/photo-1492684223066-81342ee5ff30?w=800&h=400&fit=crop`,
};

const BANNER_IMAGES = [
  {
    id: '1',
    image: `${UNSPLASH_BASE}/photo-1519741497674-611481863552?w=800&h=400&fit=crop`,
    title: 'Plan Your Dream Wedding',
    subtitle: 'Mandap, Pandit, Catering & more',
  },
  {
    id: '2',
    image: `${UNSPLASH_BASE}/photo-1600693571498-89e0e6e11cca?w=800&h=400&fit=crop`,
    title: 'Sacred Puja & Ceremonies',
    subtitle: 'Book verified Pandits near you',
  },
  {
    id: '3',
    image: `${UNSPLASH_BASE}/photo-1554048612-b6a482bc67e5?w=800&h=400&fit=crop`,
    title: 'Capture Every Moment',
    subtitle: 'Professional photography & videography',
  },
  {
    id: '4',
    image: `${UNSPLASH_BASE}/photo-1555939594-58d7cb561ad1?w=800&h=400&fit=crop`,
    title: 'Delicious Catering Services',
    subtitle: 'Veg & Non-veg for every occasion',
  },
];

export function getCategoryImage(category, index = 0) {
  const images = CATEGORY_IMAGES[category] || CATEGORY_IMAGES.pandit;
  return images[Math.abs(index) % images.length];
}

export function getCategoryImages(category) {
  return CATEGORY_IMAGES[category] || CATEGORY_IMAGES.pandit;
}

export function getEventImage(eventType) {
  return EVENT_IMAGES[eventType] || EVENT_IMAGES.other;
}

export function getServiceFallbackImage(service, index = 0) {
  if (service?.images?.length > 0) return service.images[0];
  return getCategoryImage(service?.category || 'pandit', index);
}

export { CATEGORY_IMAGES, EVENT_IMAGES, BANNER_IMAGES };
