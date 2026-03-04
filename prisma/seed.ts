import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...\n');

  // Clear existing data (in correct order to respect foreign keys)
  console.log('🗑️  Cleaning existing data...');
  await prisma.scheduleItemTrack.deleteMany();
  await prisma.scheduleItem.deleteMany();
  await prisma.track.deleteMany();
  await prisma.registration.deleteMany();
  await prisma.hotelAssignment.deleteMany();
  await prisma.travelInfo.deleteMany();
  await prisma.hotel.deleteMany();
  await prisma.feedback.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.reaction.deleteMany();
  await prisma.post.deleteMany();
  await prisma.eventTag.deleteMany();
  await prisma.tag.deleteMany();
  await prisma.eventHighlight.deleteMany();
  await prisma.event.deleteMany();
  await prisma.venue.deleteMany();
  await prisma.refreshToken.deleteMany();
  await prisma.account.deleteMany();
  await prisma.session.deleteMany();
  await prisma.user.deleteMany();
  console.log('✅ Cleaned existing data\n');

  // Create Users
  console.log('👥 Creating users...');
  const hashedPassword = await bcrypt.hash('password123', 10);

  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@example.com',
      username: 'admin',
      firstName: 'Admin',
      lastName: 'User',
      password: hashedPassword,
      emailVerifiedAt: new Date(),
      role: 'ADMIN',
      company: 'Event Management Inc',
      designation: 'System Administrator',
    },
  });

  const users = await Promise.all([
    prisma.user.create({
      data: {
        email: 'john.doe@example.com',
        username: 'johndoe',
        firstName: 'John',
        lastName: 'Doe',
        password: hashedPassword,
        emailVerifiedAt: new Date(),
        role: 'USER',
        company: 'Tech Corp',
        designation: 'Software Engineer',
        department: 'Engineering',
        experienceYears: 5,
      },
    }),
    prisma.user.create({
      data: {
        email: 'jane.smith@example.com',
        username: 'janesmith',
        firstName: 'Jane',
        lastName: 'Smith',
        password: hashedPassword,
        emailVerifiedAt: new Date(),
        role: 'USER',
        company: 'Startup Inc',
        designation: 'Product Manager',
        department: 'Product',
        experienceYears: 7,
      },
    }),
    prisma.user.create({
      data: {
        email: 'mike.wilson@example.com',
        username: 'mikewilson',
        firstName: 'Mike',
        lastName: 'Wilson',
        password: hashedPassword,
        emailVerifiedAt: new Date(),
        role: 'USER',
        company: 'Design Studio',
        designation: 'UX Designer',
        department: 'Design',
        experienceYears: 4,
      },
    }),
    prisma.user.create({
      data: {
        email: 'sarah.johnson@example.com',
        username: 'sarahjohnson',
        firstName: 'Sarah',
        lastName: 'Johnson',
        password: hashedPassword,
        emailVerifiedAt: new Date(),
        role: 'USER',
        company: 'Data Analytics Co',
        designation: 'Data Scientist',
        department: 'Analytics',
        experienceYears: 6,
      },
    }),
  ]);

  console.log(`✅ Created ${users.length + 1} users (1 admin, ${users.length} regular)\n`);

  // Create Tags
  console.log('🏷️  Creating tags...');
  const tags = await Promise.all([
    prisma.tag.create({ data: { name: 'Technology', slug: 'technology' } }),
    prisma.tag.create({ data: { name: 'Business', slug: 'business' } }),
    prisma.tag.create({ data: { name: 'Design', slug: 'design' } }),
    prisma.tag.create({ data: { name: 'AI/ML', slug: 'ai-ml' } }),
    prisma.tag.create({ data: { name: 'Web Development', slug: 'web-dev' } }),
    prisma.tag.create({ data: { name: 'Networking', slug: 'networking' } }),
  ]);
  console.log(`✅ Created ${tags.length} tags\n`);

  // Create Venues
  console.log('🏢 Creating venues...');
  const venues = await Promise.all([
    prisma.venue.create({
      data: {
        name: 'Tech Convention Center',
        address: '123 Tech Boulevard',
        city: 'San Francisco',
        state: 'CA',
        zipCode: '94105',
        country: 'USA',
        latitude: 37.7749,
        longitude: -122.4194,
        capacity: 5000,
        description: 'Modern convention center with state-of-the-art facilities',
        amenities: ['WiFi', 'Parking', 'Catering', 'AV Equipment', 'Breakout Rooms'],
        parking: 'Underground parking available for 500 vehicles',
        publicTransport: 'BART Station 2 blocks away, Bus stop at entrance',
        contactEmail: 'info@techconvention.com',
        contactPhone: '+1-415-555-0100',
      },
    }),
    prisma.venue.create({
      data: {
        name: 'Innovation Hub',
        address: '456 Innovation Drive',
        city: 'Austin',
        state: 'TX',
        zipCode: '78701',
        country: 'USA',
        latitude: 30.2672,
        longitude: -97.7431,
        capacity: 2000,
        description: 'Creative space designed for tech conferences and workshops',
        amenities: ['WiFi', 'Catering', 'Recording Studio', 'Lounge Area'],
        parking: 'Street parking and nearby garage',
        publicTransport: 'MetroRapid Line 801/803',
        contactEmail: 'hello@innovationhub.com',
        contactPhone: '+1-512-555-0200',
      },
    }),
    prisma.venue.create({
      data: {
        name: 'Startup Campus',
        address: '789 Startup Lane',
        city: 'Seattle',
        state: 'WA',
        zipCode: '98101',
        country: 'USA',
        latitude: 47.6062,
        longitude: -122.3321,
        capacity: 1500,
        description: 'Hip campus-style venue perfect for tech meetups',
        amenities: ['WiFi', 'Coffee Bar', 'Outdoor Space', 'Whiteboards'],
        parking: 'Limited street parking',
        publicTransport: 'Light Rail Station 5 min walk',
        contactEmail: 'events@startupcampus.com',
        contactPhone: '+1-206-555-0300',
      },
    }),
  ]);
  console.log(`✅ Created ${venues.length} venues\n`);

  // Create Hotels
  console.log('🏨 Creating hotels...');
  const hotels = await Promise.all([
    prisma.hotel.create({
      data: {
        name: 'Grand Tech Hotel',
        address: '100 Hotel Plaza',
        city: 'San Francisco',
        state: 'CA',
        country: 'USA',
        roomCount: 250,
        contactEmail: 'reservations@grandtechhotel.com',
        contactPhone: '+1-415-555-1000',
        description: '5-star hotel with conference facilities',
        amenities: ['WiFi', 'Pool', 'Gym', 'Restaurant', 'Bar', 'Spa', 'Business Center'],
      },
    }),
    prisma.hotel.create({
      data: {
        name: 'Innovation Suites',
        address: '200 Downtown Street',
        city: 'Austin',
        state: 'TX',
        country: 'USA',
        roomCount: 150,
        contactEmail: 'info@innovationsuites.com',
        contactPhone: '+1-512-555-2000',
        description: 'Modern hotel near convention center',
        amenities: ['WiFi', 'Breakfast', 'Gym', 'Meeting Rooms'],
      },
    }),
    prisma.hotel.create({
      data: {
        name: 'Waterfront Hotel',
        address: '300 Harbor View',
        city: 'Seattle',
        state: 'WA',
        country: 'USA',
        roomCount: 200,
        contactEmail: 'stay@waterfronthotel.com',
        contactPhone: '+1-206-555-3000',
        description: 'Waterfront hotel with stunning views',
        amenities: ['WiFi', 'Restaurant', 'Room Service', 'Concierge'],
      },
    }),
  ]);
  console.log(`✅ Created ${hotels.length} hotels\n`);

  // Create Events with Tracks and Schedule
  console.log('📅 Creating events with tracks and schedules...');

  // Event 1: Tech Summit 2026
  const event1 = await prisma.event.create({
    data: {
      title: 'Tech Summit 2026',
      slug: 'tech-summit-2026',
      description: 'The premier technology conference featuring the latest innovations in AI, web development, and cloud computing. Join industry leaders for three days of keynotes, workshops, and networking.',
      startTime: new Date('2026-06-15T09:00:00Z'),
      endTime: new Date('2026-06-17T18:00:00Z'),
      timezone: 'America/Los_Angeles',
      venue: 'Tech Convention Center, San Francisco',
      venueId: venues[0].id,
      latitude: venues[0].latitude,
      longitude: venues[0].longitude,
      capacity: 500,
      bannerPath: '/uploads/tech-summit-banner.jpg',
      status: 'PUBLISHED',
      visibility: 'PUBLIC',
      enableFeed: true,
      enableFeedback: true,
      requireApproval: false,
      enableWaitlist: true,
    },
  });

  // Create tracks for Event 1
  const event1Tracks = await Promise.all([
    prisma.track.create({
      data: {
        eventId: event1.id,
        name: 'AI & Machine Learning',
        slug: 'ai-ml',
        description: 'Sessions about artificial intelligence and machine learning',
        color: '#FF5733',
        icon: 'psychology',
        order: 1,
      },
    }),
    prisma.track.create({
      data: {
        eventId: event1.id,
        name: 'Web Development',
        slug: 'web-dev',
        description: 'Modern web technologies and frameworks',
        color: '#3498db',
        icon: 'code',
        order: 2,
      },
    }),
    prisma.track.create({
      data: {
        eventId: event1.id,
        name: 'Cloud & DevOps',
        slug: 'cloud-devops',
        description: 'Cloud infrastructure and DevOps practices',
        color: '#2ecc71',
        icon: 'cloud',
        order: 3,
      },
    }),
    prisma.track.create({
      data: {
        eventId: event1.id,
        name: 'Data Science',
        slug: 'data-science',
        description: 'Data analytics and visualization',
        color: '#9b59b6',
        icon: 'analytics',
        order: 4,
      },
    }),
  ]);

  // Create schedule items for Event 1
  const event1ScheduleItems = [
    {
      title: 'Opening Keynote: The Future of AI',
      description: 'Join our CEO as he explores the cutting-edge developments in artificial intelligence and their impact on society.',
      speakers: [
        {
          name: 'Dr. Emily Chen',
          title: 'CEO & Chief AI Officer',
          company: 'AI Innovations Inc',
          bio: '15 years pioneering AI research at MIT and Stanford',
          photo: 'https://i.pravatar.cc/150?img=1',
        },
      ],
      startTime: new Date('2026-06-15T09:00:00Z'),
      endTime: new Date('2026-06-15T10:00:00Z'),
      location: 'Main Hall',
      type: 'keynote',
      trackIds: [event1Tracks[0].id], // AI & ML
      tags: ['AI', 'keynote', 'innovation'],
      isHighlight: true,
      order: 1,
    },
    {
      title: 'Building Scalable React Applications',
      description: 'Learn best practices for architecting large-scale React applications with real-world examples.',
      speakers: [
        {
          name: 'Alex Rivera',
          title: 'Senior Frontend Engineer',
          company: 'Meta',
          bio: 'React core team contributor',
        },
      ],
      startTime: new Date('2026-06-15T10:30:00Z'),
      endTime: new Date('2026-06-15T11:30:00Z'),
      location: 'Room A',
      type: 'workshop',
      trackIds: [event1Tracks[1].id], // Web Dev
      difficultyLevel: 'intermediate',
      targetAudience: 'developers',
      capacity: 50,
      prerequisites: 'Basic React knowledge',
      tags: ['React', 'JavaScript', 'frontend'],
      order: 2,
    },
    {
      title: 'Machine Learning for Beginners',
      description: 'Introduction to ML concepts, algorithms, and practical applications using Python.',
      speakers: [
        {
          name: 'Dr. James Wilson',
          title: 'ML Researcher',
          company: 'Google DeepMind',
        },
      ],
      startTime: new Date('2026-06-15T10:30:00Z'),
      endTime: new Date('2026-06-15T12:00:00Z'),
      location: 'Room B',
      type: 'talk',
      trackIds: [event1Tracks[0].id, event1Tracks[3].id], // AI & ML + Data Science
      difficultyLevel: 'beginner',
      targetAudience: 'developers',
      capacity: 100,
      tags: ['machine-learning', 'python', 'beginner'],
      order: 3,
    },
    {
      title: 'Kubernetes in Production',
      description: 'Deploy and manage containerized applications at scale with Kubernetes.',
      speakers: [
        {
          name: 'Maria Garcia',
          title: 'DevOps Lead',
          company: 'Netflix',
        },
      ],
      startTime: new Date('2026-06-15T13:00:00Z'),
      endTime: new Date('2026-06-15T14:30:00Z'),
      location: 'Room C',
      type: 'workshop',
      trackIds: [event1Tracks[2].id], // Cloud & DevOps
      difficultyLevel: 'advanced',
      targetAudience: 'developers',
      capacity: 40,
      prerequisites: 'Docker experience required',
      tags: ['kubernetes', 'docker', 'devops'],
      order: 4,
    },
    {
      title: 'Coffee Break & Networking',
      description: 'Refreshments and networking opportunity',
      startTime: new Date('2026-06-15T14:30:00Z'),
      endTime: new Date('2026-06-15T15:00:00Z'),
      location: 'Main Lobby',
      type: 'break',
      order: 5,
    },
    {
      title: 'Data Visualization with D3.js',
      description: 'Create stunning interactive visualizations for web applications.',
      speakers: [
        {
          name: 'Lisa Park',
          title: 'Data Visualization Engineer',
          company: 'The New York Times',
        },
      ],
      startTime: new Date('2026-06-15T15:00:00Z'),
      endTime: new Date('2026-06-15T16:30:00Z'),
      location: 'Room A',
      type: 'workshop',
      trackIds: [event1Tracks[1].id, event1Tracks[3].id], // Web Dev + Data Science
      difficultyLevel: 'intermediate',
      capacity: 60,
      tags: ['d3js', 'visualization', 'javascript'],
      order: 6,
    },
    {
      title: 'AI Ethics Panel Discussion',
      description: 'Industry leaders discuss ethical considerations in AI development.',
      speakers: [
        {
          name: 'Dr. Emily Chen',
          title: 'CEO',
          company: 'AI Innovations Inc',
        },
        {
          name: 'Prof. David Lee',
          title: 'AI Ethics Researcher',
          company: 'Stanford University',
        },
        {
          name: 'Sarah Thompson',
          title: 'Chief Ethics Officer',
          company: 'OpenAI',
        },
      ],
      startTime: new Date('2026-06-15T16:45:00Z'),
      endTime: new Date('2026-06-15T17:45:00Z'),
      location: 'Main Hall',
      type: 'panel',
      trackIds: [event1Tracks[0].id], // AI & ML
      tags: ['ethics', 'AI', 'panel'],
      isHighlight: true,
      order: 7,
    },
  ];

  for (const item of event1ScheduleItems) {
    const { trackIds, ...itemData } = item;
    const scheduleItem = await prisma.scheduleItem.create({
      data: {
        ...itemData,
        eventId: event1.id,
        speakers: item.speakers as any,
        tags: item.tags as any,
      },
    });

    // Create track relationships
    if (trackIds) {
      await Promise.all(
        trackIds.map((trackId) =>
          prisma.scheduleItemTrack.create({
            data: {
              scheduleItemId: scheduleItem.id,
              trackId,
            },
          })
        )
      );
    }
  }

  // Link tags to event
  await Promise.all([
    prisma.eventTag.create({ data: { eventId: event1.id, tagId: tags[0].id } }),
    prisma.eventTag.create({ data: { eventId: event1.id, tagId: tags[3].id } }),
    prisma.eventTag.create({ data: { eventId: event1.id, tagId: tags[4].id } }),
  ]);

  // Event 2: Startup Innovation Week
  const event2 = await prisma.event.create({
    data: {
      title: 'Startup Innovation Week 2026',
      slug: 'startup-innovation-week-2026',
      description: 'A week-long event for entrepreneurs, investors, and innovators. Pitch competitions, workshops, and networking events.',
      startTime: new Date('2026-07-10T09:00:00Z'),
      endTime: new Date('2026-07-14T18:00:00Z'),
      timezone: 'America/Chicago',
      venue: 'Innovation Hub, Austin',
      venueId: venues[1].id,
      latitude: venues[1].latitude,
      longitude: venues[1].longitude,
      capacity: 300,
      bannerPath: '/uploads/startup-week-banner.jpg',
      status: 'PUBLISHED',
      visibility: 'PUBLIC',
      enableFeed: true,
      enableFeedback: true,
      requireApproval: true,
      enableWaitlist: true,
    },
  });

  // Create tracks for Event 2
  const event2Tracks = await Promise.all([
    prisma.track.create({
      data: {
        eventId: event2.id,
        name: 'Entrepreneurship',
        slug: 'entrepreneurship',
        description: 'Starting and growing startups',
        color: '#e74c3c',
        icon: 'rocket_launch',
        order: 1,
      },
    }),
    prisma.track.create({
      data: {
        eventId: event2.id,
        name: 'Funding & Investment',
        slug: 'funding',
        description: 'VC funding, angel investment, and fundraising',
        color: '#f39c12',
        icon: 'payments',
        order: 2,
      },
    }),
    prisma.track.create({
      data: {
        eventId: event2.id,
        name: 'Product Development',
        slug: 'product',
        description: 'Building and launching products',
        color: '#1abc9c',
        icon: 'shopping_bag',
        order: 3,
      },
    }),
  ]);

  // Create a few schedule items for Event 2
  const event2ScheduleItems = [
    {
      title: 'Pitch Competition Finals',
      description: 'Watch the top 10 startups pitch to a panel of investors for a chance to win $100,000 in funding.',
      startTime: new Date('2026-07-10T14:00:00Z'),
      endTime: new Date('2026-07-10T17:00:00Z'),
      location: 'Main Stage',
      type: 'session',
      trackIds: [event2Tracks[0].id, event2Tracks[1].id],
      isHighlight: true,
      capacity: 300,
      order: 1,
    },
    {
      title: 'How to Raise Your Seed Round',
      description: 'A practical workshop on preparing for and executing a successful seed fundraise.',
      speakers: [
        {
          name: 'Michael Chang',
          title: 'Partner',
          company: 'Sequoia Capital',
        },
      ],
      startTime: new Date('2026-07-11T10:00:00Z'),
      endTime: new Date('2026-07-11T11:30:00Z'),
      location: 'Workshop Room 1',
      type: 'workshop',
      trackIds: [event2Tracks[1].id],
      difficultyLevel: 'beginner',
      capacity: 50,
      order: 2,
    },
    {
      title: 'Product-Market Fit Workshop',
      description: 'Learn frameworks and tactics for finding product-market fit faster.',
      speakers: [
        {
          name: 'Jessica Martinez',
          title: 'VP Product',
          company: 'Airbnb',
        },
      ],
      startTime: new Date('2026-07-11T10:00:00Z'),
      endTime: new Date('2026-07-11T12:00:00Z'),
      location: 'Workshop Room 2',
      type: 'workshop',
      trackIds: [event2Tracks[2].id],
      difficultyLevel: 'intermediate',
      capacity: 40,
      order: 3,
    },
  ];

  for (const item of event2ScheduleItems) {
    const { trackIds, ...itemData } = item;
    const scheduleItem = await prisma.scheduleItem.create({
      data: {
        ...itemData,
        eventId: event2.id,
        speakers: item.speakers as any,
      },
    });

    if (trackIds) {
      await Promise.all(
        trackIds.map((trackId) =>
          prisma.scheduleItemTrack.create({
            data: {
              scheduleItemId: scheduleItem.id,
              trackId,
            },
          })
        )
      );
    }
  }

  // Link tags
  await Promise.all([
    prisma.eventTag.create({ data: { eventId: event2.id, tagId: tags[1].id } }),
    prisma.eventTag.create({ data: { eventId: event2.id, tagId: tags[5].id } }),
  ]);

  // Event 3: Design Conference (Draft)
  const event3 = await prisma.event.create({
    data: {
      title: 'Design Conference 2026',
      slug: 'design-conference-2026',
      description: 'Explore the latest trends in UX/UI design, design systems, and creative tools.',
      startTime: new Date('2026-09-20T09:00:00Z'),
      endTime: new Date('2026-09-22T18:00:00Z'),
      timezone: 'America/Los_Angeles',
      venue: 'Startup Campus, Seattle',
      venueId: venues[2].id,
      latitude: venues[2].latitude,
      longitude: venues[2].longitude,
      capacity: 200,
      status: 'DRAFT',
      visibility: 'PRIVATE',
      enableFeed: false,
      enableFeedback: false,
    },
  });

  // Create tracks for Event 3
  await Promise.all([
    prisma.track.create({
      data: {
        eventId: event3.id,
        name: 'UX Design',
        slug: 'ux-design',
        color: '#e67e22',
        icon: 'palette',
        order: 1,
      },
    }),
    prisma.track.create({
      data: {
        eventId: event3.id,
        name: 'Design Systems',
        slug: 'design-systems',
        color: '#95a5a6',
        icon: 'grid_view',
        order: 2,
      },
    }),
  ]);

  await prisma.eventTag.create({ data: { eventId: event3.id, tagId: tags[2].id } });

  console.log(`✅ Created 3 events with tracks and schedules\n`);

  // Create Registrations
  console.log('🎟️  Creating registrations...');
  const registrations = await Promise.all([
    prisma.registration.create({
      data: {
        userId: users[0].id,
        eventId: event1.id,
        status: 'CONFIRMED',
      },
    }),
    prisma.registration.create({
      data: {
        userId: users[1].id,
        eventId: event1.id,
        status: 'CONFIRMED',
        checkedInAt: new Date('2026-06-15T08:45:00Z'),
        checkedInBy: adminUser.id,
      },
    }),
    prisma.registration.create({
      data: {
        userId: users[2].id,
        eventId: event1.id,
        status: 'CONFIRMED',
      },
    }),
    prisma.registration.create({
      data: {
        userId: users[3].id,
        eventId: event2.id,
        status: 'PENDING',
      },
    }),
    prisma.registration.create({
      data: {
        userId: users[0].id,
        eventId: event2.id,
        status: 'CONFIRMED',
      },
    }),
  ]);
  console.log(`✅ Created ${registrations.length} registrations\n`);

  // Create Hotel Assignments
  console.log('🛏️  Creating hotel assignments...');
  await Promise.all([
    prisma.hotelAssignment.create({
      data: {
        userId: users[0].id,
        eventId: event1.id,
        hotelId: hotels[0].id,
        roomNumber: '501',
        checkInDate: new Date('2026-06-14'),
        checkOutDate: new Date('2026-06-18'),
      },
    }),
    prisma.hotelAssignment.create({
      data: {
        userId: users[1].id,
        eventId: event1.id,
        hotelId: hotels[0].id,
        roomNumber: '502',
        checkInDate: new Date('2026-06-14'),
        checkOutDate: new Date('2026-06-18'),
        specialRequests: 'Ground floor room preferred',
      },
    }),
  ]);
  console.log('✅ Created hotel assignments\n');

  // Create Travel Info
  console.log('✈️  Creating travel information...');
  await Promise.all([
    prisma.travelInfo.create({
      data: {
        userId: users[0].id,
        eventId: event1.id,
        arrivalDateTime: new Date('2026-06-14T14:30:00Z'),
        arrivalFlight: 'UA 1234',
        departureDateTime: new Date('2026-06-18T16:00:00Z'),
        departureFlight: 'UA 5678',
        transportMode: 'flight',
      },
    }),
  ]);
  console.log('✅ Created travel information\n');

  // Create Posts
  console.log('💬 Creating posts...');
  await Promise.all([
    prisma.post.create({
      data: {
        eventId: event1.id,
        userId: users[0].id,
        content: 'Really excited for Tech Summit 2026! The speaker lineup looks amazing! 🚀',
        status: 'APPROVED',
        moderatedBy: adminUser.id,
        moderatedAt: new Date(),
      },
    }),
    prisma.post.create({
      data: {
        eventId: event1.id,
        userId: users[1].id,
        content: 'Looking forward to the AI Ethics panel. This is such an important topic!',
        status: 'APPROVED',
        moderatedBy: adminUser.id,
        moderatedAt: new Date(),
      },
    }),
    prisma.post.create({
      data: {
        eventId: event1.id,
        userId: users[2].id,
        content: 'Who else is attending the React workshop? Would love to connect!',
        status: 'PENDING',
      },
    }),
  ]);
  console.log('✅ Created posts\n');

  // Create Feedback
  console.log('⭐ Creating feedback...');
  await Promise.all([
    prisma.feedback.create({
      data: {
        eventId: event1.id,
        userId: users[1].id,
        overallRating: 5,
        contentRating: 5,
        venueRating: 4,
        networkingRating: 5,
        comments: 'Excellent conference! The speakers were world-class and the venue was perfect.',
        wouldRecommend: true,
      },
    }),
  ]);
  console.log('✅ Created feedback\n');

  // Create Event Highlight
  console.log('✨ Creating event highlight...');
  await prisma.eventHighlight.create({
    data: {
      eventId: event1.id,
      title: 'Tech Summit 2026',
      subtitle: 'The Future of Technology',
      imagePath: '/uploads/tech-summit-banner.jpg',
      order: 1,
      isActive: true,
    },
  });
  console.log('✅ Created event highlight\n');

  // Summary
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('🎉 Database seeded successfully!\n');
  console.log('📊 Summary:');
  console.log(`   - Users: ${users.length + 1} (1 admin, ${users.length} regular)`);
  console.log(`   - Events: 3 (2 published, 1 draft)`);
  console.log(`   - Tracks: ${event1Tracks.length + event2Tracks.length + 2}`);
  console.log(`   - Schedule Items: ${event1ScheduleItems.length + event2ScheduleItems.length}`);
  console.log(`   - Venues: ${venues.length}`);
  console.log(`   - Hotels: ${hotels.length}`);
  console.log(`   - Tags: ${tags.length}`);
  console.log(`   - Registrations: ${registrations.length}`);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  console.log('🔑 Login Credentials:');
  console.log('   Admin:');
  console.log('     Email: admin@example.com');
  console.log('     Password: password123');
  console.log('\n   Regular Users:');
  console.log('     Email: john.doe@example.com');
  console.log('     Email: jane.smith@example.com');
  console.log('     Email: mike.wilson@example.com');
  console.log('     Email: sarah.johnson@example.com');
  console.log('     Password: password123 (all users)');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
