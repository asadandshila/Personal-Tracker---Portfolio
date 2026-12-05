import crypto from 'node:crypto';
import mongoose from 'mongoose';
import { defaultSchemaOptions } from '../../shared/db/schemaOptions.js';

const dynamicFieldSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      default: () => crypto.randomUUID(),
    },
    label: {
      type: String,
      required: true,
      trim: true,
    },
    text: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { _id: false },
);

const profileSchema = new mongoose.Schema(
  {
    ownerKey: {
      type: String,
      default: 'owner',
      unique: true,
      select: false,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    bio: {
      type: String,
      trim: true,
      default: '',
    },
    avatarUrl: {
      type: String,
      trim: true,
      default: '',
    },
    addresses: {
      type: [dynamicFieldSchema],
      default: [],
    },
    education: {
      type: [dynamicFieldSchema],
      default: [],
    },
  },
  defaultSchemaOptions,
);

export const Profile =
  mongoose.models.Profile || mongoose.model('Profile', profileSchema);
