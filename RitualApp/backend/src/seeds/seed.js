const mongoose = require('mongoose');
const User = require('../models/User');
const Service = require('../models/Service');
const Package = require('../models/Package');

const runSeed = async () => {
  try {

    await Promise.all([User.deleteMany(), Service.deleteMany(), Package.deleteMany()]);

    const admin = await User.create({
      name: 'Admin',
      email: 'admin@ritualedge.com',
      phone: '9999999999',
      password: 'admin123',
      role: 'admin',
      isVerified: true,
    });

    const customer = await User.create({
      name: 'Rahul Sharma',
      email: 'rahul@example.com',
      phone: '9876543210',
      password: 'password123',
      role: 'customer',
      isVerified: true,
      address: { city: 'Delhi', state: 'Delhi', pincode: '110001' },
    });

    const providers = await User.create([
      {
        name: 'Pandit Ramesh Ji',
        email: 'ramesh@example.com',
        phone: '9876543211',
        password: 'password123',
        role: 'provider',
        isVerified: true,
        providerProfile: {
          status: 'approved',
          businessName: 'Shri Ram Pooja Services',
          description: 'Experienced pandit for all Hindu rituals',
          categories: ['pandit', 'online_puja'],
          experience: 15,
          serviceAreas: ['Delhi', 'Noida', 'Gurgaon'],
          rating: 4.8,
          reviewCount: 120,
        },
      },
      {
        name: 'Royal Caterers',
        email: 'royal@example.com',
        phone: '9876543212',
        password: 'password123',
        role: 'provider',
        isVerified: true,
        providerProfile: {
          status: 'approved',
          businessName: 'Royal Caterers & Events',
          description: 'Premium vegetarian and non-veg catering',
          categories: ['catering'],
          experience: 10,
          serviceAreas: ['Delhi', 'Noida', 'Gurgaon', 'Faridabad'],
          rating: 4.5,
          reviewCount: 85,
        },
      },
      {
        name: 'ClickPerfect Studio',
        email: 'click@example.com',
        phone: '9876543213',
        password: 'password123',
        role: 'provider',
        isVerified: true,
        providerProfile: {
          status: 'approved',
          businessName: 'ClickPerfect Photography',
          description: 'Capturing moments that last forever',
          categories: ['photography', 'videography'],
          experience: 8,
          serviceAreas: ['Delhi', 'Mumbai', 'Jaipur'],
          rating: 4.7,
          reviewCount: 200,
        },
      },
      {
        name: 'Dream Decor',
        email: 'decor@example.com',
        phone: '9876543214',
        password: 'password123',
        role: 'provider',
        isVerified: true,
        providerProfile: {
          status: 'approved',
          businessName: 'Dream Decoration Services',
          description: 'Transform your venue into paradise',
          categories: ['decoration'],
          experience: 12,
          serviceAreas: ['Delhi', 'Noida', 'Gurgaon'],
          rating: 4.6,
          reviewCount: 95,
        },
      },
      {
        name: 'Grand Venue Hall',
        email: 'venue@example.com',
        phone: '9876543215',
        password: 'password123',
        role: 'provider',
        isVerified: true,
        providerProfile: {
          status: 'approved',
          businessName: 'Grand Venue & Banquet',
          description: 'Luxury venues for every occasion',
          categories: ['venue', 'hotel'],
          experience: 20,
          serviceAreas: ['Delhi', 'Gurgaon'],
          rating: 4.4,
          reviewCount: 150,
        },
      },
    ]);

    const services = await Service.create([
      {
        provider: providers[0]._id,
        name: 'Satyanarayan Puja',
        category: 'pandit',
        description: 'Complete Satyanarayan Puja with all samagri and vidhi',
        images: [
          'https://images.unsplash.com/photo-1600693571498-89e0e6e11cca?w=600&h=400&fit=crop',
          'https://images.unsplash.com/photo-1609234656388-0693f3569e5f?w=600&h=400&fit=crop',
        ],
        basePrice: 5100,
        priceUnit: 'per_event',
        features: ['All samagri included', 'Hindi & Sanskrit mantras', '2-3 hours duration'],
        serviceAreas: ['Delhi', 'Noida', 'Gurgaon'],
        tags: ['puja', 'satyanarayan', 'pooja'],
        rating: 4.8,
        reviewCount: 45,
      },
      {
        provider: providers[0]._id,
        name: 'Wedding Ceremony (Vivah Sanskar)',
        category: 'pandit',
        description: 'Full wedding ceremony with all Vedic rituals',
        images: [
          'https://images.unsplash.com/photo-1545987796-200d7bfc6f70?w=600&h=400&fit=crop',
          'https://images.unsplash.com/photo-1600693571498-89e0e6e11cca?w=600&h=400&fit=crop',
        ],
        basePrice: 21000,
        priceUnit: 'per_event',
        features: ['Complete Vedic rituals', 'Mandap setup guidance', '4-5 hours', 'All samagri'],
        serviceAreas: ['Delhi', 'Noida', 'Gurgaon'],
        tags: ['wedding', 'vivah', 'marriage'],
        rating: 4.9,
        reviewCount: 75,
      },
      {
        provider: providers[1]._id,
        name: 'Veg Thali Catering',
        category: 'catering',
        description: 'Pure vegetarian thali with 12+ items',
        images: [
          'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600&h=400&fit=crop',
          'https://images.unsplash.com/photo-1567337710282-00832b415979?w=600&h=400&fit=crop',
        ],
        basePrice: 600,
        priceUnit: 'per_plate',
        features: ['12+ dishes', 'Live counters', 'Dessert included', 'Minimum 50 plates'],
        serviceAreas: ['Delhi', 'Noida', 'Gurgaon', 'Faridabad'],
        tags: ['veg', 'catering', 'thali'],
        rating: 4.5,
        reviewCount: 60,
      },
      {
        provider: providers[1]._id,
        name: 'Premium Wedding Catering',
        category: 'catering',
        description: 'Grand buffet with 20+ multi-cuisine items',
        images: [
          'https://images.unsplash.com/photo-1596797038530-2c107229654b?w=600&h=400&fit=crop',
          'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600&h=400&fit=crop',
        ],
        basePrice: 1200,
        priceUnit: 'per_plate',
        features: ['20+ dishes', 'Live food stations', 'Welcome drinks', 'Chaat counter'],
        serviceAreas: ['Delhi', 'Noida', 'Gurgaon'],
        tags: ['wedding', 'premium', 'buffet'],
        rating: 4.6,
        reviewCount: 40,
      },
      {
        provider: providers[2]._id,
        name: 'Wedding Photography Package',
        category: 'photography',
        description: 'Complete wedding photography with pre-wedding shoot',
        images: [
          'https://images.unsplash.com/photo-1554048612-b6a482bc67e5?w=600&h=400&fit=crop',
          'https://images.unsplash.com/photo-1519741497674-611481863552?w=600&h=400&fit=crop',
        ],
        basePrice: 75000,
        priceUnit: 'per_event',
        features: ['Pre-wedding shoot', 'Candid + Traditional', '500+ edited photos', 'Photo album'],
        serviceAreas: ['Delhi', 'Mumbai', 'Jaipur'],
        tags: ['wedding', 'photography', 'candid'],
        rating: 4.7,
        reviewCount: 90,
      },
      {
        provider: providers[2]._id,
        name: 'Event Videography',
        category: 'videography',
        description: 'Cinematic event video coverage with highlights reel',
        images: [
          'https://images.unsplash.com/photo-1579566346927-c68383817a25?w=600&h=400&fit=crop',
          'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?w=600&h=400&fit=crop',
        ],
        basePrice: 50000,
        priceUnit: 'per_event',
        features: ['4K recording', 'Drone shots', 'Cinematic edit', 'Highlights reel'],
        serviceAreas: ['Delhi', 'Mumbai'],
        tags: ['video', 'cinematic', 'drone'],
        rating: 4.8,
        reviewCount: 55,
      },
      {
        provider: providers[3]._id,
        name: 'Floral Wedding Decoration',
        category: 'decoration',
        description: 'Premium floral decoration for wedding venues',
        images: [
          'https://images.unsplash.com/photo-1478146059778-26028b07395a?w=600&h=400&fit=crop',
          'https://images.unsplash.com/photo-1507504031003-b417219a0fde?w=600&h=400&fit=crop',
        ],
        basePrice: 80000,
        priceUnit: 'per_event',
        features: ['Fresh flowers', 'Stage setup', 'Entry gate', 'Photo booth area'],
        serviceAreas: ['Delhi', 'Noida', 'Gurgaon'],
        tags: ['floral', 'wedding', 'decoration'],
        rating: 4.6,
        reviewCount: 35,
      },
      {
        provider: providers[4]._id,
        name: 'Grand Banquet Hall',
        category: 'venue',
        description: 'Luxury banquet hall with 500 guest capacity',
        images: [
          'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=600&h=400&fit=crop',
          'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=600&h=400&fit=crop',
        ],
        basePrice: 150000,
        priceUnit: 'per_day',
        features: ['500 pax capacity', 'AC hall', 'Parking', 'Bridal room', 'DJ setup area'],
        serviceAreas: ['Delhi', 'Gurgaon'],
        tags: ['banquet', 'venue', 'wedding hall'],
        rating: 4.4,
        reviewCount: 70,
      },
    ]);

    await Package.create([
      {
        name: 'Complete Wedding Package',
        eventType: 'wedding',
        description: 'Everything you need for a perfect wedding',
        image: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=800&h=400&fit=crop',
        tier: 'premium',
        includedCategories: [
          { category: 'pandit', description: 'Wedding ceremony pandit', isRequired: true },
          { category: 'catering', description: 'Buffet catering for guests', isRequired: true },
          { category: 'photography', description: 'Wedding photography', isRequired: true },
          { category: 'videography', description: 'Video coverage', isRequired: false },
          { category: 'decoration', description: 'Venue decoration', isRequired: true },
          { category: 'venue', description: 'Wedding venue', isRequired: true },
        ],
        estimatedPriceRange: { min: 200000, max: 1000000 },
        suggestedServices: services.map((s) => s._id),
        popularity: 95,
      },
      {
        name: 'Simple Puja Package',
        eventType: 'puja',
        description: 'Organize any puja with ease',
        image: 'https://images.unsplash.com/photo-1600693571498-89e0e6e11cca?w=800&h=400&fit=crop',
        tier: 'basic',
        includedCategories: [
          { category: 'pandit', description: 'Experienced pandit', isRequired: true },
          { category: 'decoration', description: 'Simple puja decoration', isRequired: false },
          { category: 'catering', description: 'Prasad & food', isRequired: false },
        ],
        estimatedPriceRange: { min: 5000, max: 25000 },
        suggestedServices: [services[0]._id],
        popularity: 80,
      },
      {
        name: 'Havan Ceremony Package',
        eventType: 'havan',
        description: 'Complete havan ceremony arrangement',
        image: 'https://images.unsplash.com/photo-1609234656388-0693f3569e5f?w=800&h=400&fit=crop',
        tier: 'standard',
        includedCategories: [
          { category: 'pandit', description: 'Havan specialist pandit', isRequired: true },
          { category: 'event_supplies', description: 'Havan samagri', isRequired: true },
          { category: 'catering', description: 'Prasad preparation', isRequired: false },
        ],
        estimatedPriceRange: { min: 7000, max: 35000 },
        suggestedServices: [services[0]._id, services[2]._id],
        popularity: 60,
      },
      {
        name: 'Birthday Celebration Package',
        eventType: 'birthday',
        description: 'Make birthdays memorable',
        image: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=800&h=400&fit=crop',
        tier: 'standard',
        includedCategories: [
          { category: 'venue', description: 'Party venue', isRequired: false },
          { category: 'catering', description: 'Birthday catering', isRequired: true },
          { category: 'decoration', description: 'Theme decoration', isRequired: true },
          { category: 'photography', description: 'Event photography', isRequired: false },
        ],
        estimatedPriceRange: { min: 15000, max: 100000 },
        suggestedServices: [services[2]._id, services[6]._id, services[4]._id],
        popularity: 70,
      },
    ]);

    console.log('Seed data created successfully!');
    console.log('Admin: admin@ritualedge.com / admin123');
    console.log('Customer: rahul@example.com / password123');
    console.log('Provider: ramesh@example.com / password123');
  } catch (error) {
    console.error('Seed error:', error);
    throw error;
  }
};

module.exports = runSeed;

if (require.main === module) {
  require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });
  mongoose.connect(process.env.MONGODB_URI).then(() => {
    console.log('Connected to MongoDB');
    return runSeed();
  }).then(() => process.exit(0)).catch(() => process.exit(1));
}
