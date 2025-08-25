interface Notification {
  id: string;
  type: 'KYC_APPROVED' | 'KYC_REJECTED' | 'KYC_ESCALATED' | 'ACCOUNT_ACTIVATED' | 'SLA_WARNING' | 'SLA_BREACH' | 'SLA_ESCALATION' | 'SYSTEM_ALERT';
  title: string;
  message: string;
  recipient: string; // user ID or role
  recipientType: 'USER' | 'ROLE';
  status: 'UNREAD' | 'READ' | 'DISMISSED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  createdAt: string;
  readAt?: string;
  data?: Record<string, any>; // Additional context data
  actionUrl?: string; // URL to navigate to when clicked
}

interface NotificationTemplate {
  type: Notification['type'];
  title: string;
  messageTemplate: string;
  priority: Notification['priority'];
  recipientType: 'USER' | 'ROLE';
  defaultRecipient?: string;
}

// Notification templates
const NOTIFICATION_TEMPLATES: Record<string, NotificationTemplate> = {
  KYC_APPROVED: {
    type: 'KYC_APPROVED',
    title: 'KYC Application Approved',
    messageTemplate: 'Your KYC application has been approved. Your account will be activated shortly.',
    priority: 'HIGH',
    recipientType: 'USER'
  },
  KYC_REJECTED: {
    type: 'KYC_REJECTED',
    title: 'KYC Application Rejected',
    messageTemplate: 'Your KYC application has been rejected. Reason: {reason}',
    priority: 'HIGH',
    recipientType: 'USER'
  },
  KYC_ESCALATED: {
    type: 'KYC_ESCALATED',
    title: 'KYC Application Escalated',
    messageTemplate: 'KYC application for {customerName} has been escalated for review.',
    priority: 'HIGH',
    recipientType: 'ROLE',
    defaultRecipient: 'branch_manager'
  },
  ACCOUNT_ACTIVATED: {
    type: 'ACCOUNT_ACTIVATED',
    title: 'Account Activated',
    messageTemplate: 'Congratulations! Your account {accountNumber} has been activated and is ready to use.',
    priority: 'HIGH',
    recipientType: 'USER'
  },
  SLA_WARNING: {
    type: 'SLA_WARNING',
    title: 'SLA Warning',
    messageTemplate: 'Application {applicationId} is approaching SLA deadline. Time remaining: {timeRemaining}',
    priority: 'MEDIUM',
    recipientType: 'ROLE'
  },
  SLA_BREACH: {
    type: 'SLA_BREACH',
    title: 'SLA Breach Alert',
    messageTemplate: 'Application {applicationId} has breached SLA deadline. Immediate action required.',
    priority: 'URGENT',
    recipientType: 'ROLE',
    defaultRecipient: 'branch_manager'
  },
  SLA_ESCALATION: {
    type: 'SLA_ESCALATION',
    title: 'SLA Escalation',
    messageTemplate: '{entityType} {entityId} has been escalated due to SLA breach. SLA: {slaName}',
    priority: 'URGENT',
    recipientType: 'ROLE'
  },
  SYSTEM_ALERT: {
    type: 'SYSTEM_ALERT',
    title: 'System Alert',
    messageTemplate: '{message}',
    priority: 'MEDIUM',
    recipientType: 'ROLE',
    defaultRecipient: 'admin'
  }
};

// In-memory notification store
const mockNotifications = new Map<string, Notification>();

// Helper function to generate notification ID
function generateNotificationId(): string {
  return `NOTIF-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

// Helper function to replace template variables
function replaceTemplateVariables(template: string, variables: Record<string, any>): string {
  return template.replace(/\{(\w+)\}/g, (match, key) => {
    return variables[key] || match;
  });
}

// Create notification
export const createNotification = async ({
  type,
  recipient,
  recipientType,
  variables = {},
  actionUrl,
  customMessage
}: {
  type: Notification['type'];
  recipient: string;
  recipientType?: 'USER' | 'ROLE';
  variables?: Record<string, any>;
  actionUrl?: string;
  customMessage?: string;
}): Promise<{ success: boolean; data?: Notification; error?: string }> => {
  try {
    const template = NOTIFICATION_TEMPLATES[type];
    if (!template) {
      return {
        success: false,
        error: `Unknown notification type: ${type}`
      };
    }

    const notification: Notification = {
      id: generateNotificationId(),
      type,
      title: template.title,
      message: customMessage || replaceTemplateVariables(template.messageTemplate, variables),
      recipient: recipient || template.defaultRecipient || '',
      recipientType: recipientType || template.recipientType,
      status: 'UNREAD',
      priority: template.priority,
      createdAt: new Date().toISOString(),
      data: variables,
      actionUrl
    };

    mockNotifications.set(notification.id, notification);

    // Simulate real-time notification (in a real app, this would use WebSockets or Server-Sent Events)
    console.log('📧 Notification created:', notification);

    return {
      success: true,
      data: notification
    };
  } catch (error) {
    return {
      success: false,
      error: 'Failed to create notification'
    };
  }
};

// Get notifications for a user or role
export const getNotifications = async ({
  recipient,
  recipientType = 'USER',
  status,
  limit = 50,
  offset = 0
}: {
  recipient: string;
  recipientType?: 'USER' | 'ROLE';
  status?: Notification['status'];
  limit?: number;
  offset?: number;
}): Promise<{ success: boolean; data?: { notifications: Notification[]; total: number }; error?: string }> => {
  try {
    const allNotifications = Array.from(mockNotifications.values())
      .filter(notification => {
        const matchesRecipient = notification.recipient === recipient && notification.recipientType === recipientType;
        const matchesStatus = !status || notification.status === status;
        return matchesRecipient && matchesStatus;
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    const notifications = allNotifications.slice(offset, offset + limit);

    return {
      success: true,
      data: {
        notifications,
        total: allNotifications.length
      }
    };
  } catch (error) {
    return {
      success: false,
      error: 'Failed to fetch notifications'
    };
  }
};

// Mark notification as read
export const markNotificationAsRead = async (notificationId: string): Promise<{ success: boolean; error?: string }> => {
  try {
    const notification = mockNotifications.get(notificationId);
    if (!notification) {
      return {
        success: false,
        error: 'Notification not found'
      };
    }

    notification.status = 'READ';
    notification.readAt = new Date().toISOString();
    mockNotifications.set(notificationId, notification);

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: 'Failed to mark notification as read'
    };
  }
};

// Mark all notifications as read for a recipient
export const markAllNotificationsAsRead = async (recipient: string, recipientType: 'USER' | 'ROLE' = 'USER'): Promise<{ success: boolean; error?: string }> => {
  try {
    const notifications = Array.from(mockNotifications.values())
      .filter(notification => 
        notification.recipient === recipient && 
        notification.recipientType === recipientType &&
        notification.status === 'UNREAD'
      );

    notifications.forEach(notification => {
      notification.status = 'READ';
      notification.readAt = new Date().toISOString();
      mockNotifications.set(notification.id, notification);
    });

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: 'Failed to mark notifications as read'
    };
  }
};

// Get unread notification count
export const getUnreadNotificationCount = async (recipient: string, recipientType: 'USER' | 'ROLE' = 'USER'): Promise<{ success: boolean; data?: number; error?: string }> => {
  try {
    const count = Array.from(mockNotifications.values())
      .filter(notification => 
        notification.recipient === recipient && 
        notification.recipientType === recipientType &&
        notification.status === 'UNREAD'
      ).length;

    return {
      success: true,
      data: count
    };
  } catch (error) {
    return {
      success: false,
      error: 'Failed to get unread count'
    };
  }
};

// Delete notification
export const deleteNotification = async (notificationId: string): Promise<{ success: boolean; error?: string }> => {
  try {
    const deleted = mockNotifications.delete(notificationId);
    if (!deleted) {
      return {
        success: false,
        error: 'Notification not found'
      };
    }

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: 'Failed to delete notification'
    };
  }
};

// Helper function to send notification (combines creation with logging)
export const sendNotification = async ({
  type,
  recipient,
  recipientType,
  variables,
  actionUrl,
  customMessage
}: {
  type: Notification['type'];
  recipient: string;
  recipientType?: 'USER' | 'ROLE';
  variables?: Record<string, any>;
  actionUrl?: string;
  customMessage?: string;
}): Promise<{ success: boolean; data?: Notification; error?: string }> => {
  const result = await createNotification({
    type,
    recipient,
    recipientType,
    variables,
    actionUrl,
    customMessage
  });

  if (result.success && result.data) {
    console.log(`📧 Notification sent to ${recipientType === 'ROLE' ? 'role' : 'user'} ${recipient}:`, result.data.title);
  }

  return result;
};

// Export notification store for testing/debugging
export const mockNotificationStore = {
  notifications: mockNotifications,
  templates: NOTIFICATION_TEMPLATES
};

export type { Notification, NotificationTemplate };