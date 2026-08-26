import { ActivityLog } from '../models/ActivityLog.js';
import { IUser } from '../models/User.js';

export const logActivity = async (
  user: IUser | undefined | null,
  action: string,
  module: string,
  description: string,
  recordId?: string,
  ipAddress?: string
) => {
  try {
    await ActivityLog.create({
      user: user?._id,
      userName: user ? user.name : 'System/Guest',
      userRole: user ? user.role : 'public',
      action,
      module,
      description,
      recordId,
      ipAddress: ipAddress || '127.0.0.1',
    });
  } catch (err) {
    console.error('Failed to record activity log:', err);
  }
};
