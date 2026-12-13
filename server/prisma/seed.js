import dotenv from 'dotenv';
dotenv.config({ path: './server/.env' });
dotenv.config();

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding UniConnect database...');

  // Clean existing data in FK-safe order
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

  // Six Student Seed Accounts (password: 128)
  const u0690 = await prisma.user.create({
    data: {
      email: 'l240690@lhr.nu.edu.pk',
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
      passwordHash,
      displayName: 'Zainab Tariq',
      department: 'Computer Science',
      semester: '4th',
      bio: 'Database systems and backend APIs.',
      rating: 4.9,
      isVerified: true,
      role: 'student'
    }
  });

  const u0981 = await prisma.user.create({
    data: {
      email: 'l240981@lhr.nu.edu.pk',
      passwordHash,
      displayName: 'Hamza Raza',
      department: 'Software Engineering',
      semester: '4th',
      bio: 'Full-stack TypeScript and UI engineering.',
      rating: 4.7,
      isVerified: true,
      role: 'student'
    }
  });

  const u0878 = await prisma.user.create({
    data: {
      email: 'l240878@lhr.nu.edu.pk',
      passwordHash,
      displayName: 'Ayesha Khan',
      department: 'Data Science',
      semester: '4th',
      bio: 'Machine learning, probability, and linear algebra.',
      rating: 4.6,
      isVerified: true,
      role: 'student'
    }
  });

  const u0651 = await prisma.user.create({
    data: {
      email: 'l240651@lhr.nu.edu.pk',
      passwordHash,
      displayName: 'Bilal Ahmed',
      department: 'Computer Science',
      semester: '4th',
      bio: 'Operating systems and C++ problem solving.',
      rating: 4.5,
      isVerified: true,
      role: 'student'
    }
  });

  const u1234 = await prisma.user.create({
    data: {
      email: 'l241234@lhr.nu.edu.pk',
      passwordHash,
      displayName: 'Sara Malik',
      department: 'Artificial Intelligence',
      semester: '4th',
      bio: 'Computer vision and competitive programming.',
      rating: 4.8,
      isVerified: true,
      role: 'student'
    }
  });

  // Admin account for Admin Portal
  await prisma.user.create({
    data: {
      email: 'admin@university.edu',
      passwordHash,
      displayName: 'Campus Admin',
      department: 'Administration',
      semester: 'Faculty',
      isVerified: true,
      role: 'admin'
    }
  });

  // Accepted Study Partners among the 6 accounts
  await prisma.partnerRequest.createMany({
    data: [
      { fromId: u0690.id, toId: u0555.id, status: 'accepted' },
      { fromId: u0690.id, toId: u0981.id, status: 'accepted' },
      { fromId: u0555.id, toId: u0878.id, status: 'accepted' },
      { fromId: u0651.id, toId: u1234.id, status: 'accepted' },
      { fromId: u0878.id, toId: u0690.id, status: 'pending' }
    ]
  });

  // Study Group with a subset of the 6 accounts (0690, 0555, 0981, 0878)
  await prisma.studyGroup.create({
    data: {
      name: 'CS2004 Database & Algo Squad',
      courseCode: 'CS2004',
      description: 'Weekly problem-solving sessions for L24 batch (0690, 0555, 0981, 0878).',
      capacity: 8,
      visibility: 'public',
      creatorId: u0690.id,
      members: {
        create: [
          { userId: u0690.id, role: 'creator' },
          { userId: u0555.id, role: 'member' },
          { userId: u0981.id, role: 'member' },
          { userId: u0878.id, role: 'member' }
        ]
      },
      announcements: {
        create: [
          { authorId: u0690.id, content: 'Meeting Thursday 4 PM in Library Discussion Room 2 for SQL normalization review.' }
        ]
      }
    }
  });

  // Second public group for discovery (subset: 0651, 1234)
  await prisma.studyGroup.create({
    data: {
      name: 'AI & Systems Lab Prep',
      courseCode: 'AI2001',
      description: 'Preparing lab assignments and past papers together.',
      capacity: 10,
      visibility: 'public',
      creatorId: u1234.id,
      members: {
        create: [
          { userId: u1234.id, role: 'creator' },
          { userId: u0651.id, role: 'member' }
        ]
      }
    }
  });

  // Dummy Conversations & Messages (with unread messages for substance)
  const conv1 = await prisma.conversation.create({
    data: { user1Id: u0690.id, user2Id: u0555.id }
  });
  await prisma.message.createMany({
    data: [
      { conversationId: conv1.id, senderId: u0690.id, content: 'Hey Zainab, are you bringing the DBMS notes today?', isRead: true },
      { conversationId: conv1.id, senderId: u0555.id, content: 'Yes! Already packed them, heading to the CS block now.', isRead: false },
      { conversationId: conv1.id, senderId: u0555.id, content: 'Meet outside Lab 3 at 2:15?', isRead: false }
    ]
  });

  const conv2 = await prisma.conversation.create({
    data: { user1Id: u0690.id, user2Id: u0981.id }
  });
  await prisma.message.createMany({
    data: [
      { conversationId: conv2.id, senderId: u0981.id, content: 'Did you push the project schema update yet?', isRead: false }
    ]
  });

  const conv3 = await prisma.conversation.create({
    data: { user1Id: u0555.id, user2Id: u0878.id }
  });
  await prisma.message.createMany({
    data: [
      { conversationId: conv3.id, senderId: u0878.id, content: 'Can we review the probability quiz solutions after class?', isRead: false }
    ]
  });

  const conv4 = await prisma.conversation.create({
    data: { user1Id: u0651.id, user2Id: u1234.id }
  });
  await prisma.message.createMany({
    data: [
      { conversationId: conv4.id, senderId: u1234.id, content: 'Shared the OS lab starter repo in the group.', isRead: false }
    ]
  });

  // Unread Notifications
  await prisma.notification.createMany({
    data: [
      { userId: u0690.id, type: 'message', message: 'Zainab Tariq sent you 2 new messages', referenceId: conv1.id, isRead: false },
      { userId: u0690.id, type: 'message', message: 'Hamza Raza sent you a new message', referenceId: conv2.id, isRead: false },
      { userId: u0690.id, type: 'partner', message: 'Ayesha Khan sent you a study partner request', isRead: false },
      { userId: u0555.id, type: 'message', message: 'Ayesha Khan sent you a new message', referenceId: conv3.id, isRead: false },
      { userId: u0651.id, type: 'message', message: 'Sara Malik sent you a new message', referenceId: conv4.id, isRead: false }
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

  console.log('Database seeded successfully with 6 student accounts (password: 128)!');
  console.log(' - l240690@lhr.nu.edu.pk');
  console.log(' - l240555@lhr.nu.edu.pk');
  console.log(' - l240981@lhr.nu.edu.pk');
  console.log(' - l240878@lhr.nu.edu.pk');
  console.log(' - l240651@lhr.nu.edu.pk');
  console.log(' - l241234@lhr.nu.edu.pk');
}

main()
  .catch((e) => {
    console.error('Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
