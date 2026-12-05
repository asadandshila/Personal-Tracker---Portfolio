function transformDocument(_doc, ret) {
  if (ret._id !== undefined) {
    ret.id = String(ret._id);
    delete ret._id;
  }
  delete ret.__v;
  return ret;
}

export const defaultSchemaOptions = {
  timestamps: true,
  toJSON: {
    virtuals: true,
    transform: transformDocument,
  },
  toObject: {
    virtuals: true,
    transform: transformDocument,
  },
};
