import mongoose, { Document, Schema } from 'mongoose';

export interface IActivity extends Document {
  action: 'created' | 'updated' | 'deleted' | 'login' | 'logout';
  targetType: 'user' | 'admin';
  targetId: string;
  targetName: string;
  adminId: string;
  adminName: string;
  details: string;
  createdAt: Date;
}

const activitySchema = new Schema<IActivity>(
  {
    action: {
      type: String,
      enum: ['created', 'updated', 'deleted', 'login', 'logout'],
      required: true,
    },
    targetType: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
    targetId: {
      type: String,
      default: '',
    },
    targetName: {
      type: String,
      default: '',
    },
    adminId: {
      type: String,
      required: true,
    },
    adminName: {
      type: String,
      default: '',
    },
    details: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

const Activity = mongoose.model<IActivity>('Activity', activitySchema);

export default Activity;
