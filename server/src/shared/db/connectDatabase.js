import mongoose from 'mongoose';
import { FinanceTransaction } from '../../features/finance/finance.model.js';
import { Habit } from '../../features/habits/habit.model.js';
import { Profile } from '../../features/profile/profile.model.js';
import { Task } from '../../features/tasks/task.model.js';

export function getTodayDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export async function ensureInitialSeed() {
  const profileCount = await Profile.countDocuments();
  if (profileCount > 0) {
    return;
  }

  const today = getTodayDateString();

  await Profile.create({
    ownerKey: 'owner',
    name: 'Your Name',
    bio: 'Building meaningful habits, finances, and daily momentum.',
    addresses: [
      {
        id: 'addr-1',
        label: 'Home',
        text: '123 Main Street, City',
      },
    ],
    education: [
      {
        id: 'edu-1',
        label: 'B.Sc. in Computer Science',
        text: 'University Name (2020 - 2024)',
      },
    ],
  });

  if ((await Habit.countDocuments()) === 0) {
    await Habit.insertMany([
      {
        taskName: 'Morning Hydration & Stretch',
        time: '07:00',
        checked: false,
        lastCheckedDate: today,
      },
      {
        taskName: 'Deep Focus Work Block',
        time: '09:30',
        checked: false,
        lastCheckedDate: today,
      },
    ]);
  }

  if ((await FinanceTransaction.countDocuments()) === 0) {
    await FinanceTransaction.insertMany([
      {
        purpose: 'Freelance Milestone',
        amount: 500,
        type: 'IN',
        profitLossAmount: 500,
      },
      {
        purpose: 'Cloud Hosting & Tools',
        amount: 45,
        type: 'OUT',
        profitLossAmount: -45,
      },
    ]);
  }

  if ((await Task.countDocuments()) === 0) {
    await Task.create({
      name: 'Review weekly goals & priorities',
      checked: false,
      dateTime: new Date(Date.now() + 3600 * 1000),
    });
  }
}

export async function connectDatabase(mongoUri) {
  await mongoose.connect(mongoUri);
  await ensureInitialSeed();
  return mongoose.connection;
}
