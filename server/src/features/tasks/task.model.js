import mongoose from 'mongoose';
import { defaultSchemaOptions } from '../../shared/db/schemaOptions.js';

const taskSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    checked: {
      type: Boolean,
      default: false,
    },
    dateTime: {
      type: Date,
      required: true,
    },
  },
  defaultSchemaOptions,
);

taskSchema.index({ dateTime: 1 });

export const Task =
  mongoose.models.Task || mongoose.model('Task', taskSchema);
