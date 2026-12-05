import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { createApp } from '../src/app.js';
import { verifyEnvPassword } from '../src/features/auth/auth.service.js';
import {
  buildCloudinarySignature,
  parseCloudinaryUrl,
} from '../src/shared/services/cloudinaryService.js';
import { FinanceTransaction } from '../src/features/finance/finance.model.js';
import { Habit } from '../src/features/habits/habit.model.js';
import { Profile } from '../src/features/profile/profile.model.js';
import { Task } from '../src/features/tasks/task.model.js';

function createSchemaBackedModel(MongooseModel) {
  const rows = [];

  function matchesFilter(doc, filter = {}) {
    return Object.entries(filter).every(([key, condition]) => {
      if (condition && typeof condition === 'object' && '$ne' in condition) {
        return doc[key] !== condition.$ne;
      }
      return doc[key] === condition;
    });
  }

  function applySort(list, sortSpec = {}) {
    const entries = Object.entries(sortSpec);
    if (entries.length === 0) {
      return list;
    }
    return [...list].sort((a, b) => {
      for (const [field, dir] of entries) {
        const va = a[field] instanceof Date ? a[field].getTime() : a[field];
        const vb = b[field] instanceof Date ? b[field].getTime() : b[field];
        if (va < vb) return -1 * dir;
        if (va > vb) return 1 * dir;
      }
      return 0;
    });
  }

  return {
    async create(payload) {
      const instance = new MongooseModel({
        _id: new mongoose.Types.ObjectId(),
        createdAt: new Date(),
        updatedAt: new Date(),
        ...payload,
      });
      await instance.validate();
      const plain = {
        ...instance.toObject({ transform: false }),
        ownerKey: instance.ownerKey,
      };
      rows.push(plain);
      return instance;
    },

    async findOne(filter = {}) {
      const found = rows.find((item) => matchesFilter(item, filter));
      return found ? new MongooseModel(found) : null;
    },

    async findOneAndUpdate(filter, update, options = {}) {
      const idx = rows.findIndex((item) => matchesFilter(item, filter));
      if (idx === -1) {
        if (!options.upsert) return null;
        return this.create({ ...(update.$set || {}), ...filter });
      }
      const nextRaw = {
        ...rows[idx],
        ...(update.$set || {}),
        updatedAt: new Date(),
      };
      const instance = new MongooseModel(nextRaw);
      await instance.validate();
      rows[idx] = { ...instance.toObject({ transform: false }), ownerKey: nextRaw.ownerKey };
      return instance;
    },

    find(filter = {}) {
      const filtered = rows.filter((item) => matchesFilter(item, filter));
      return {
        async sort(sortSpec = {}) {
          return applySort(filtered, sortSpec).map((item) => new MongooseModel(item));
        },
      };
    },

    async updateMany(filter, update) {
      let modifiedCount = 0;
      for (let i = 0; i < rows.length; i += 1) {
        if (matchesFilter(rows[i], filter)) {
          rows[i] = { ...rows[i], ...(update.$set || {}), updatedAt: new Date() };
          modifiedCount += 1;
        }
      }
      return { modifiedCount };
    },

    async findByIdAndUpdate(id, update) {
      const idx = rows.findIndex((item) => String(item._id) === String(id));
      if (idx === -1) return null;
      const instance = new MongooseModel({
        ...rows[idx],
        ...(update.$set || {}),
        updatedAt: new Date(),
      });
      await instance.validate();
      rows[idx] = instance.toObject({ transform: false });
      return instance;
    },

    async findByIdAndDelete(id) {
      const idx = rows.findIndex((item) => String(item._id) === String(id));
      if (idx === -1) return null;
      const [removed] = rows.splice(idx, 1);
      return new MongooseModel(removed);
    },
  };
}

let server;
let baseUrl;
let token;

before(async () => {
  const env = {
    port: 0,
    appPassword: 'test-env-password',
    tokenSecret: 'test-token-secret',
    mongoUri: 'mongodb://127.0.0.1:27017/personal_tracker_test',
  };

  const models = {
    Profile: createSchemaBackedModel(Profile),
    Habit: createSchemaBackedModel(Habit),
    FinanceTransaction: createSchemaBackedModel(FinanceTransaction),
    Task: createSchemaBackedModel(Task),
    uploadAvatar: async (imageDataUri) => {
      assert.ok(imageDataUri.startsWith('data:image/'));
      return 'https://res.cloudinary.com/dzhdjp4vm/image/upload/v1/personal-tracker/profile/owner-avatar.jpg';
    },
  };

  const { app } = createApp(env, models);

  await new Promise((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      const address = server.address();
      baseUrl = `http://127.0.0.1:${address.port}`;
      resolve();
    });
  });
});

after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

async function apiFetch(pathname, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };
  const response = await fetch(`${baseUrl}${pathname}`, {
    ...options,
    headers,
  });
  const text = await response.text();
  const data = text ? JSON.parse(text) : null;
  return { status: response.status, data };
}

test('Mongoose models enforce schema validation and map _id to id in JSON', async () => {
  const badFinance = new FinanceTransaction({
    purpose: 'Invalid',
    amount: -5,
    type: 'INVALID',
    profitLossAmount: 0,
  });
  await assert.rejects(() => badFinance.validate(), (err) => {
    assert.ok(err.errors.amount);
    assert.ok(err.errors.type);
    return true;
  });

  const validHabit = new Habit({
    taskName: 'Meditate',
    time: '07:00',
    checked: true,
    lastCheckedDate: '2026-12-04',
  });
  await validHabit.validate();
  const json = validHabit.toJSON();
  assert.ok(json.id);
  assert.equal(json._id, undefined);

  const badTask = new Task({ name: 'Missing date' });
  await assert.rejects(() => badTask.validate(), (err) => {
    assert.ok(err.errors.dateTime);
    return true;
  });
});

test('health endpoint is accessible without auth', async () => {
  const res = await apiFetch('/api/health');
  assert.equal(res.status, 200);
  assert.equal(res.data.status, 'ok');
});

test('public profile is readable without auth while write and tracker routes reject missing token', async () => {
  const publicProfile = await apiFetch('/api/profile');
  assert.equal(publicProfile.status, 200);
  assert.ok(publicProfile.data.profile);

  const profileWrite = await apiFetch('/api/profile', {
    method: 'PUT',
    body: JSON.stringify({ name: 'Unauthorized' }),
  });
  assert.equal(profileWrite.status, 401);

  const habits = await apiFetch('/api/habits');
  assert.equal(habits.status, 401);
});

test('login rejects wrong password and succeeds with ENV password', async () => {
  const bad = await apiFetch('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ password: 'wrong' }),
  });
  assert.equal(bad.status, 401);

  const ok = await apiFetch('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ password: 'test-env-password' }),
  });
  assert.equal(ok.status, 200);
  assert.equal(ok.data.authenticated, true);
  assert.ok(ok.data.token);
  assert.equal(ok.data.token.split('.').length, 3);
  assert.ok(Date.parse(ok.data.expiresAt) > Date.now());
  token = ok.data.token;

  const verify = await apiFetch('/api/auth/verify');
  assert.equal(verify.status, 200);
  assert.equal(verify.data.authenticated, true);
  assert.equal(verify.data.expiresAt, ok.data.expiresAt);

  const tampered = await apiFetch('/api/auth/verify', {
    headers: { Authorization: `Bearer ${token}tampered` },
  });
  assert.equal(tampered.status, 401);
});

test('verifyEnvPassword supports both plaintext and bcrypt-hashed APP_PASSWORD', async () => {
  const hash = await bcrypt.hash('secret-env-pass', 10);
  assert.equal(await verifyEnvPassword('secret-env-pass', hash), true);
  assert.equal(await verifyEnvPassword('wrong-pass', hash), false);
  assert.equal(await verifyEnvPassword('plain-pass', 'plain-pass'), true);
  assert.equal(await verifyEnvPassword('wrong-pass', 'plain-pass'), false);
});

test('profile supports name, bio, dynamic addresses and educational info', async () => {
  const initial = await apiFetch('/api/profile');
  assert.equal(initial.status, 200);
  assert.deepEqual(initial.data.profile, {
    name: '',
    bio: '',
    avatarUrl: '',
    addresses: [],
    education: [],
  });

  const updated = await apiFetch('/api/profile', {
    method: 'PUT',
    body: JSON.stringify({
      name: 'Asaduzzaman',
      bio: 'Stay consistent every day',
      addresses: [
        { label: 'Home', text: 'Dhaka, Bangladesh' },
        { label: 'Office', text: 'Banani, Dhaka' },
      ],
      education: [
        { label: 'B.Sc.', text: 'CSE, University' },
        { label: 'HSC', text: 'Science College' },
      ],
    }),
  });
  assert.equal(updated.status, 200);
  assert.equal(updated.data.profile.name, 'Asaduzzaman');
  assert.equal(updated.data.profile.addresses.length, 2);
  assert.equal(updated.data.profile.education.length, 2);

  const fetched = await apiFetch('/api/profile');
  assert.equal(fetched.status, 200);
  assert.equal(fetched.data.profile.bio, 'Stay consistent every day');
});

test('habits tracker supports create, toggle checked, and reset daily', async () => {
  const created = await apiFetch('/api/habits', {
    method: 'POST',
    body: JSON.stringify({
      taskName: 'Read 20 pages',
      time: '06:30',
      checked: false,
    }),
  });
  assert.equal(created.status, 201);
  const habitId = created.data.habit.id;

  const toggled = await apiFetch(`/api/habits/${habitId}`, {
    method: 'PATCH',
    body: JSON.stringify({ checked: true }),
  });
  assert.equal(toggled.status, 200);
  assert.equal(toggled.data.habit.checked, true);

  const reset = await apiFetch('/api/habits/reset-daily', { method: 'POST' });
  assert.equal(reset.status, 200);
  const resetHabit = reset.data.habits.find((h) => h.id === habitId);
  assert.equal(resetHabit.checked, false);

  const deleted = await apiFetch(`/api/habits/${habitId}`, { method: 'DELETE' });
  assert.equal(deleted.status, 204);
});

test('finance tracker supports IN/OUT transactions and profitLossAmount summary', async () => {
  const createdIn = await apiFetch('/api/finance', {
    method: 'POST',
    body: JSON.stringify({
      purpose: 'Client Project',
      amount: 1000,
      type: 'IN',
      profitLossAmount: 850,
    }),
  });
  assert.equal(createdIn.status, 201);

  const createdOut = await apiFetch('/api/finance', {
    method: 'POST',
    body: JSON.stringify({
      purpose: 'Software License',
      amount: 150,
      type: 'OUT',
      profitLossAmount: -150,
    }),
  });
  assert.equal(createdOut.status, 201);

  const list = await apiFetch('/api/finance');
  assert.equal(list.status, 200);
  assert.ok(list.data.transactions.length >= 2);
  assert.equal(list.data.summary.totalIn, 1000);
  assert.equal(list.data.summary.totalOut, 150);
  assert.equal(list.data.summary.totalProfitLoss, 700);
});

test('tasks tracker returns tasks sorted by dateTime', async () => {
  const later = '2026-12-10T15:00:00.000Z';
  const earlier = '2026-12-05T08:00:00.000Z';

  await apiFetch('/api/tasks', {
    method: 'POST',
    body: JSON.stringify({ name: 'Later Task', dateTime: later, checked: false }),
  });
  const earlierRes = await apiFetch('/api/tasks', {
    method: 'POST',
    body: JSON.stringify({ name: 'Earlier Task', dateTime: earlier, checked: false }),
  });

  const list = await apiFetch('/api/tasks');
  assert.equal(list.status, 200);
  const timestamps = list.data.tasks.map((t) => Date.parse(t.dateTime));
  for (let i = 1; i < timestamps.length; i += 1) {
    assert.ok(timestamps[i - 1] <= timestamps[i], 'Tasks must be sorted ascending by dateTime');
  }

  const toggle = await apiFetch(`/api/tasks/${earlierRes.data.task.id}`, {
    method: 'PATCH',
    body: JSON.stringify({ checked: true }),
  });
  assert.equal(toggle.status, 200);
  assert.equal(toggle.data.task.checked, true);
});

test('CORS allows web.asad.suyena.com and blocks unauthorized origins', async () => {
  const preflight = await fetch(`${baseUrl}/api/health`, {
    method: 'OPTIONS',
    headers: {
      Origin: 'https://web.asad.suyena.com',
      'Access-Control-Request-Method': 'GET',
      'Access-Control-Request-Headers': 'Authorization, Content-Type',
    },
  });
  assert.equal(preflight.status, 204);
  assert.equal(
    preflight.headers.get('access-control-allow-origin'),
    'https://web.asad.suyena.com',
  );

  const allowedGet = await fetch(`${baseUrl}/api/health`, {
    headers: { Origin: 'https://web.asad.suyena.com' },
  });
  assert.equal(allowedGet.status, 200);
  assert.equal(
    allowedGet.headers.get('access-control-allow-origin'),
    'https://web.asad.suyena.com',
  );

  const blocked = await fetch(`${baseUrl}/api/health`, {
    headers: { Origin: 'https://unauthorized.example.com' },
  });
  assert.equal(blocked.status, 403);
  assert.equal(blocked.headers.get('access-control-allow-origin'), null);
});

test('Cloudinary parser, signature, and profile avatar upload/delete work cleanly', async () => {
  const creds = parseCloudinaryUrl('cloudinary://123456:mysecret@mycloud');
  assert.deepEqual(creds, {
    cloudName: 'mycloud',
    apiKey: '123456',
    apiSecret: 'mysecret',
  });
  assert.equal(buildCloudinarySignature({ timestamp: 1700000000, folder: 'p' }, 'sec').length, 40);

  const unauthUpload = await fetch(`${baseUrl}/api/profile/avatar`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ image: 'data:image/png;base64,iVBORw0KGgo=' }),
  });
  assert.equal(unauthUpload.status, 401);

  const badUpload = await apiFetch('/api/profile/avatar', {
    method: 'POST',
    body: JSON.stringify({ image: 'not-a-data-uri' }),
  });
  assert.equal(badUpload.status, 400);

  const okUpload = await apiFetch('/api/profile/avatar', {
    method: 'POST',
    body: JSON.stringify({ image: 'data:image/png;base64,iVBORw0KGgo=' }),
  });
  assert.equal(okUpload.status, 200);
  assert.ok(okUpload.data.avatarUrl.startsWith('https://res.cloudinary.com/dzhdjp4vm/'));
  assert.equal(okUpload.data.profile.avatarUrl, okUpload.data.avatarUrl);

  const savedWithoutAvatar = await apiFetch('/api/profile', {
    method: 'PUT',
    body: JSON.stringify({ name: 'Asaduzzaman Updated', bio: 'Still has avatar' }),
  });
  assert.equal(savedWithoutAvatar.status, 200);
  assert.equal(savedWithoutAvatar.data.profile.avatarUrl, okUpload.data.avatarUrl);

  const cleared = await apiFetch('/api/profile/avatar', { method: 'DELETE' });
  assert.equal(cleared.status, 200);
  assert.equal(cleared.data.profile.avatarUrl, '');
});
