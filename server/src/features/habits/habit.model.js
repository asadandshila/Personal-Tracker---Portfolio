import mongoose from 'mongoose';
import { defaultSchemaOptions } from '../../shared/db/schemaOptions.js';

const habitSchema = new mongoose.Schema(
  {
    taskName: {
      type: String,
      required: true,
      trim: true,
    },
    time: {
      type: String,
      required: true,
      trim: true,
    },
    checked: {
      type: Boolean,
      default: false,
    },
    lastCheckedDate: {
      type: String,
      required: true,
      trim: true,
    },
  },
  defaultSchemaOptions,
);

export const Habit =
  mongoose.models.Habit || mongoose.model('Habit', habitSchema);
