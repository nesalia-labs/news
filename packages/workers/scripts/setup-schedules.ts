/**
 * QStash Schedule Setup Script
 *
 * Run this script to create the QStash schedules for the discovery cron.
 *
 * Usage:
 *   npx tsx scripts/setup-schedules.ts
 *
 * Environment variables required:
 *   QSTASH_TOKEN - Your QStash token
 *   NEXT_PUBLIC_BASE_URL - Your deployed app URL (e.g., https://your-app.vercel.app)
 */

import 'dotenv/config';
import { Client } from '@upstash/qstash';

const qstash = new Client({
  token: process.env.QSTASH_TOKEN!,
});

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';

const SCHEDULES = [
  { id: 'news-discovery-8am', cron: '0 8 * * *', description: 'Daily discovery at 8am' },
  { id: 'news-discovery-12pm', cron: '0 12 * * *', description: 'Daily discovery at 12pm' },
  { id: 'news-discovery-4pm', cron: '0 16 * * *', description: 'Daily discovery at 4pm' },
  { id: 'news-discovery-8pm', cron: '0 20 * * *', description: 'Daily discovery at 8pm' },
];

async function setupSchedules() {
  console.log('Setting up QStash schedules...');
  console.log(`Base URL: ${BASE_URL}`);

  for (const schedule of SCHEDULES) {
    try {
      await qstash.schedules.create({
        destination: `${BASE_URL}/api/cron/discover`,
        cron: schedule.cron,
        scheduleId: schedule.id,
      });
      console.log(`✅ Created schedule: ${schedule.id} (${schedule.cron}) - ${schedule.description}`);
    } catch (error) {
      console.error(`❌ Failed to create schedule ${schedule.id}:`, error);
    }
  }

  console.log('\nSchedules created! You can verify them in the Upstash console.');
}

async function listSchedules() {
  console.log('Listing existing schedules...');
  const schedules = await qstash.schedules.list();
  console.log(`Found ${schedules.length} schedules:`);
  schedules.forEach((s) => {
    console.log(`  - ${s.id}: ${s.cron} → ${s.destination}`);
  });
}

async function deleteAllSchedules() {
  console.log('Deleting all news discovery schedules...');
  for (const schedule of SCHEDULES) {
    try {
      await qstash.schedules.delete(schedule.id);
      console.log(`✅ Deleted schedule: ${schedule.id}`);
    } catch (error) {
      console.error(`❌ Failed to delete schedule ${schedule.id}:`, error);
    }
  }
}

// Parse command line args
const command = process.argv[2] || 'setup';

if (command === 'list') {
  listSchedules().catch(console.error);
} else if (command === 'delete') {
  deleteAllSchedules().catch(console.error);
} else {
  setupSchedules().catch(console.error);
}
