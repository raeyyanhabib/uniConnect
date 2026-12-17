import dotenv from 'dotenv';
dotenv.config({ path: './server/.env' });
dotenv.config();

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding UniConnect database...');

  // Clean existing data in FK-safe order
  await prisma.campusNewsEvent.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.message.deleteMany();
  await prisma.conversation.deleteMany();
  await prisma.partnerRequest.deleteMany();
  await prisma.transaction.deleteMany();
  await prisma.groupAnnouncement.deleteMany();
  await prisma.groupMember.deleteMany();
  await prisma.studyGroup.deleteMany();
  await prisma.report.deleteMany();
  await prisma.resource.deleteMany();
  await prisma.lostAndFound.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash('128', 10);

  // Five Student Seed Accounts (password: 128)
  const u0690 = await prisma.user.create({
    data: {
      email: 'l240690@lhr.nu.edu.pk',
      username: 'raeyyan',
      passwordHash,
      displayName: 'Raeyyan Habib',
      department: 'Computer Science',
      semester: '4th',
      bio: 'Algorithms, systems design, and late-night lab prep.',
      rating: 4.8,
      isVerified: true,
      role: 'student'
    }
  });

  const u0555 = await prisma.user.create({
    data: {
      email: 'l240555@lhr.nu.edu.pk',
      username: 'abdulrehman',
      passwordHash,
      displayName: 'Abdul Rehman Ahmed',
      department: 'Computer Science',
      semester: '4th',
      bio: 'Database systems and backend APIs.',
      rating: 4.9,
      isVerified: true,
      role: 'student'
    }
  });

  const u0651 = await prisma.user.create({
    data: {
      email: 'l240651@lhr.nu.edu.pk',
      username: 'rohan',
      passwordHash,
      displayName: 'Rohan Sukhera',
      department: 'Software Engineering',
      semester: '4th',
      bio: 'Full-stack TypeScript and UI engineering.',
      rating: 4.7,
      isVerified: true,
      role: 'student'
    }
  });

  const u0981 = await prisma.user.create({
    data: {
      email: 'l240981@lhr.nu.edu.pk',
      username: 'ahmed',
      passwordHash,
      displayName: 'Ahmed Ibrahim',
      department: 'Data Science',
      semester: '4th',
      bio: 'Machine learning, probability, and linear algebra.',
      rating: 4.6,
      isVerified: true,
      role: 'student'
    }
  });

  const u8788 = await prisma.user.create({
    data: {
      email: 'l248788@lhr.nu.edu.pk',
      username: 'faizan',
      passwordHash,
      displayName: 'Faizan Ashraf',
      department: 'Artificial Intelligence',
      semester: '4th',
      bio: 'Computer vision and operating systems.',
      rating: 4.5,
      isVerified: true,
      role: 'student'
    }
  });

  // Admin account for Admin Portal
  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@university.edu',
      username: 'campus_admin',
      passwordHash,
      displayName: 'Campus Admin',
      department: 'Administration',
      semester: 'Faculty',
      isVerified: true,
      role: 'admin'
    }
  });

  // Accepted Study Partners among the seeded accounts
  await prisma.partnerRequest.createMany({
    data: [
      { fromId: u0690.id, toId: u0555.id, status: 'accepted' },
      { fromId: u0690.id, toId: u0651.id, status: 'accepted' },
      { fromId: u0690.id, toId: u0981.id, status: 'accepted' },
      { fromId: u0555.id, toId: u0981.id, status: 'accepted' },
      { fromId: u0651.id, toId: u8788.id, status: 'accepted' },
      { fromId: u8788.id, toId: u0690.id, status: 'pending' }
    ]
  });

  // Study Group with a subset of the seeded accounts (Raeyyan, Abdul Rehman, Rohan, Ahmed)
  await prisma.studyGroup.create({
    data: {
      name: 'CS2004 Database & Algo Squad',
      courseCode: 'CS2004',
      description: 'Weekly problem-solving sessions for L24 batch.',
      capacity: 8,
      visibility: 'public',
      creatorId: u0690.id,
      members: {
        create: [
          { userId: u0690.id, role: 'creator' },
          { userId: u0555.id, role: 'member' },
          { userId: u0651.id, role: 'member' },
          { userId: u0981.id, role: 'member' }
        ]
      },
      announcements: {
        create: [
          { authorId: u0690.id, content: 'Meeting Thursday 4 PM in Library Discussion Room 2 for SQL normalization review.' }
        ]
      }
    }
  });

  // Second public group for discovery (Faizan & Rohan)
  await prisma.studyGroup.create({
    data: {
      name: 'AI & Systems Lab Prep',
      courseCode: 'AI2001',
      description: 'Preparing lab assignments and past papers together.',
      capacity: 10,
      visibility: 'public',
      creatorId: u8788.id,
      members: {
        create: [
          { userId: u8788.id, role: 'creator' },
          { userId: u0651.id, role: 'member' }
        ]
      }
    }
  });

  // Conversations & Messages between accounts
  const conv1 = await prisma.conversation.create({
    data: { user1Id: u0690.id, user2Id: u0555.id }
  });
  await prisma.message.createMany({
    data: [
      { conversationId: conv1.id, senderId: u0690.id, content: 'Hey Abdul Rehman, are you bringing the DBMS notes today?', isRead: true },
      { conversationId: conv1.id, senderId: u0555.id, content: 'Yes, packed them already. Heading to the CS block now.', isRead: false },
      { conversationId: conv1.id, senderId: u0555.id, content: 'Meet outside Lab 3 at 2:15?', isRead: false }
    ]
  });

  const conv2 = await prisma.conversation.create({
    data: { user1Id: u0690.id, user2Id: u0651.id }
  });
  await prisma.message.createMany({
    data: [
      { conversationId: conv2.id, senderId: u0651.id, content: 'Did you push the latest schema update yet?', isRead: false }
    ]
  });

  const conv3 = await prisma.conversation.create({
    data: { user1Id: u0555.id, user2Id: u0981.id }
  });
  await prisma.message.createMany({
    data: [
      { conversationId: conv3.id, senderId: u0981.id, content: 'Can we review the probability quiz solutions after class?', isRead: false }
    ]
  });

  const conv4 = await prisma.conversation.create({
    data: { user1Id: u0651.id, user2Id: u8788.id }
  });
  await prisma.message.createMany({
    data: [
      { conversationId: conv4.id, senderId: u8788.id, content: 'Shared the OS lab starter repo in the group.', isRead: false }
    ]
  });

  // Unread Notifications
  await prisma.notification.createMany({
    data: [
      { userId: u0690.id, type: 'message', message: 'Abdul Rehman Ahmed sent you 2 new messages', referenceId: conv1.id, isRead: false },
      { userId: u0690.id, type: 'message', message: 'Rohan Sukhera sent you a new message', referenceId: conv2.id, isRead: false },
      { userId: u0690.id, type: 'partner', message: 'Faizan Ashraf sent you a study partner request', isRead: false },
      { userId: u0555.id, type: 'message', message: 'Ahmed Ibrahim sent you a new message', referenceId: conv3.id, isRead: false },
      { userId: u0651.id, type: 'message', message: 'Faizan Ashraf sent you a new message', referenceId: conv4.id, isRead: false }
    ]
  });

  // Demo Resources
  await prisma.resource.createMany({
    data: [
      {
        title: 'Introduction to Algorithms (CLRS 4th Edition)',
        description: 'Hardcover copy in excellent condition available for 2-week borrow.',
        category: 'book',
        status: 'available',
        ownerId: u0690.id
      },
      {
        title: 'TI-84 Plus CE Graphing Calculator',
        description: 'Full battery, comes with charging cable.',
        category: 'equipment',
        status: 'available',
        ownerId: u0555.id
      }
    ]
  });

  // Demo Lost & Found
  await prisma.lostAndFound.create({
    data: {
      reporterId: u0690.id,
      itemName: 'Black HP Laptop Charger',
      description: 'Found near CS Auditorium lab on bench.',
      location: 'CS Auditorium',
      status: 'found'
    }
  });

  // University News & Society Events (published + 1 pending submission with president proof)
  await prisma.campusNewsEvent.createMany({
    data: [
      {
        title: 'ACM Student Chapter President Election Result',
        societyName: 'ACM FAST Lahore',
        type: 'news',
        description: 'Student Affairs has verified the election results. Rohan Sukhera takes office as ACM Society President for the 2026-27 term.',
        eventTimings: 'Effective Dec 18, 2026',
        venue: 'CS Block Notice Board',
        proofNote: 'Verified by Student Affairs Office memo #SA-2026-14',
        status: 'published',
        submittedById: adminUser.id
      },
      {
        title: 'Systems & Competitive Programming Workshop',
        societyName: 'FAST Computing Society',
        type: 'event',
        description: 'Hands-on session covering graph algorithms, dynamic programming, and mock ICPC problem sets for L24 and L25 batches.',
        eventTimings: 'Friday, Dec 19, 2:30 PM - 4:30 PM',
        venue: 'CS Auditorium',
        proofNote: 'Approved Society Event Form #FCS-19',
        status: 'published',
        submittedById: u0555.id
      },
      {
        title: 'IEEE Embedded Systems & Robotics Showcase',
        societyName: 'IEEE Student Branch',
        type: 'event',
        description: 'Live microcontroller, PCB prototyping, and autonomous rover demonstrations led by senior engineering teams.',
        eventTimings: 'Tuesday, Dec 23, 11:00 AM - 2:00 PM',
        venue: 'EE Block Courtyard',
        proofNote: 'Approved IEEE Branch Demo Permit #IEEE-26-08',
        status: 'published',
        submittedById: u0651.id
      },
      {
        title: 'AI Research & Vision Lab Open House',
        societyName: 'AI & Robotics Society',
        type: 'event',
        description: 'Faculty and senior thesis demos on computer vision, local LLMs, and robotics.',
        eventTimings: 'Monday, Dec 22, 1:00 PM - 3:00 PM',
        venue: 'Seminar Hall B',
        proofNote: 'President ID #L24-8788, Faculty Advisor Dr. Tariq signed approval letter attached.',
        status: 'pending',
        submittedById: u8788.id
      }
    ]
  });

  console.log('Database seeded successfully with 5 student accounts + admin (password: 128)!');
  console.log(' - l240690@lhr.nu.edu.pk (Raeyyan Habib)');
  console.log(' - l240555@lhr.nu.edu.pk (Abdul Rehman Ahmed)');
  console.log(' - l240651@lhr.nu.edu.pk (Rohan Sukhera)');
  console.log(' - l240981@lhr.nu.edu.pk (Ahmed Ibrahim)');
  console.log(' - l248788@lhr.nu.edu.pk (Faizan Ashraf)');
}

main()
  .catch((e) => {
    console.error('Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
