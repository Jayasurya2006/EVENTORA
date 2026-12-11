import { Prisma } from '@prisma/client';
import { prisma } from '../src/config/database';
import { hashPassword } from '../src/utils/password';
import { passwordRule } from '../src/validators/auth.validator';

interface SeedOptions {
  adminEmail?: string | undefined;
  adminPassword?: string | undefined;
}

const day = (n: number, hour = 19, minute = 0) => {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + n);
  d.setUTCHours(hour, minute, 0, 0);
  return d;
};

const sampleEvents = () => [
  {
    eventCode: 'MUS-NEON-01',
    name: 'Neon Nights: Synthwave Live',
    category: 'Music',
    venue: 'The Warehouse, Chennai',
    ticketPrice: '1499.00',
    totalSeats: 400,
    eventDateTime: day(9, 14, 30),
    description: 'Four hours of analog synths, live drums and a full light show.',
  },
  {
    eventCode: 'MUS-JAZZ-02',
    name: 'Midnight Jazz at Blue Hall',
    category: 'Music',
    venue: 'Blue Hall, Bengaluru',
    ticketPrice: '899.00',
    totalSeats: 120,
    eventDateTime: day(14, 15, 0),
    description: 'An intimate quartet set, candlelit tables and small-batch cocktails.',
  },
  {
    eventCode: 'MUS-CARN-03',
    name: 'Carnatic Evenings: Raga Revival',
    category: 'Music',
    venue: 'Narada Gana Sabha, Chennai',
    ticketPrice: '600.00',
    totalSeats: 250,
    eventDateTime: day(21, 12, 30),
    description: 'Three generations of vocalists reinterpret classical ragas.',
  },
  {
    eventCode: 'TEC-DEV-04',
    name: 'DevSummit 2027: Build in Public',
    category: 'Technology',
    venue: 'Convention Centre, Hyderabad',
    ticketPrice: '2499.00',
    totalSeats: 600,
    eventDateTime: day(30, 4, 0),
    description: 'Talks, workshops and a demo hall for engineers building real products.',
  },
  {
    eventCode: 'TEC-AI-05',
    name: 'Applied AI Workshop Day',
    category: 'Technology',
    venue: 'Innovation Hub, Coimbatore',
    ticketPrice: '1999.00',
    totalSeats: 80,
    eventDateTime: day(18, 4, 0),
    description: 'Hands-on labs: ship a small ML feature from dataset to deployment.',
  },
  {
    eventCode: 'FOD-STREET-06',
    name: 'Street Food Carnival',
    category: 'Food',
    venue: 'Marina Grounds, Chennai',
    ticketPrice: '250.00',
    totalSeats: 1500,
    eventDateTime: day(7, 11, 30),
    description: 'Sixty vendors, one long table. Entry includes five tasting tokens.',
  },
  {
    eventCode: 'FOD-CHEF-07',
    name: "Chef's Table: Coastal Tasting Menu",
    category: 'Food',
    venue: 'Saltwater Kitchen, Kochi',
    ticketPrice: '3200.00',
    totalSeats: 24,
    eventDateTime: day(12, 14, 0),
    description: 'A seven-course dinner built around the morning catch.',
  },
  {
    eventCode: 'ART-LIGHT-08',
    name: 'Light & Shadow: Contemporary Art Show',
    category: 'Art',
    venue: 'Gallery Nine, Mumbai',
    ticketPrice: '350.00',
    totalSeats: 300,
    eventDateTime: day(5, 5, 30),
    description: 'Large-scale installations from fourteen emerging artists.',
  },
  {
    eventCode: 'SPT-MARA-09',
    name: 'City Night Run 10K',
    category: 'Sports',
    venue: 'Beach Road, Visakhapatnam',
    ticketPrice: '500.00',
    totalSeats: 2000,
    eventDateTime: day(25, 0, 30),
    description: 'A flat, fast 10K under street lights, with finisher medals.',
  },
  {
    eventCode: 'SPT-CRIC-10',
    name: 'Box Cricket Championship Finals',
    category: 'Sports',
    venue: 'Turf Arena, Pune',
    ticketPrice: '300.00',
    totalSeats: 500,
    eventDateTime: day(16, 13, 0),
    description: 'Eight teams, one night, a very loud crowd.',
  },
  {
    eventCode: 'COM-STAND-11',
    name: 'Laugh Riot: Stand-up Special',
    category: 'Comedy',
    venue: 'The Comedy Cellar, Delhi',
    ticketPrice: '799.00',
    totalSeats: 160,
    eventDateTime: day(10, 15, 0),
    description: 'Five comics, one mic, zero filters.',
  },
  {
    eventCode: 'THE-HAMLET-12',
    name: 'Hamlet, Reimagined',
    category: 'Theatre',
    venue: 'Prithvi Theatre, Mumbai',
    ticketPrice: '650.00',
    totalSeats: 200,
    eventDateTime: day(20, 14, 0),
    description: 'A bold, minimalist staging of Shakespeare’s tragedy.',
  },
  {
    eventCode: 'WEL-YOGA-13',
    name: 'Sunrise Yoga & Sound Bath',
    category: 'Wellness',
    venue: 'Lakeside Pavilion, Mysuru',
    ticketPrice: '450.00',
    totalSeats: 60,
    eventDateTime: day(8, 0, 30),
    description: 'Gentle flow at dawn followed by a guided sound bath.',
  },
];

/** Idempotent: safe to run many times. Creates the admin only if missing; never overwrites data. */
export async function seed(options: SeedOptions): Promise<void> {
  const { adminEmail, adminPassword } = options;
  if (!adminEmail || !adminPassword) {
    throw new Error(
      'SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD must be set (no default admin is created).',
    );
  }
  const pwCheck = passwordRule.safeParse(adminPassword);
  if (!pwCheck.success) {
    throw new Error(`SEED_ADMIN_PASSWORD is too weak: ${pwCheck.error.issues[0]?.message}`);
  }

  const email = adminEmail.trim().toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email } });
  if (!existing) {
    await prisma.user.create({
      data: {
        fullName: 'EVENTORA Admin',
        email,
        passwordHash: await hashPassword(adminPassword),
        role: 'ADMIN',
      },
    });
  }

  for (const e of sampleEvents()) {
    await prisma.event.upsert({
      where: { eventCode: e.eventCode },
      update: {}, // keep live seat counts and edits
      create: {
        ...e,
        ticketPrice: new Prisma.Decimal(e.ticketPrice),
        availableSeats: e.totalSeats,
      },
    });
  }
}

if (require.main === module) {
  seed({
    adminEmail: process.env.SEED_ADMIN_EMAIL,
    adminPassword: process.env.SEED_ADMIN_PASSWORD,
  })
    .then(() => console.log('Seed complete.'))
    .catch((err) => {
      console.error(err instanceof Error ? err.message : err);
      process.exitCode = 1;
    })
    .finally(() => prisma.$disconnect());
}
