// src/pages/candidate/Notifications.tsx
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Bell, Mail, Calendar, CheckCircle, XCircle, Eye } from 'lucide-react';
import Sidebar from '../../components/candidate/Sidebar';
import axios from 'axios';
import toast from 'react-hot-toast';

interface Notification {
  _id: string;
  type: 'interview' | 'status_update' | 'message' | 'application';
  title: string;
  message: string;
  metadata: {
    jobId?: string;
    jobTitle?: string;
    interviewDate?: string;
    interviewTime?: string;
    status?: string;
  };
  isRead: boolean;
  createdAt: string;
}

const Notifications: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const response = await axios.get('/api/candidate/notifications');
      setNotifications(response.data.data.notifications);
    } catch (error) {
      toast.error('Failed to fetch notifications');
      console.error('Error fetching notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (notificationId: string) => {
    try {
      await axios.patch(`/api/candidate/notifications/${notificationId}/read`);
      setNotifications(prev =>
        prev.map(notif =>
          notif._id === notificationId ? { ...notif, isRead: true } : notif
        )
      );
    } catch (error) {
      toast.error('Failed to mark notification as read');
    }
  };

  const markAllAsRead = async () => {
    try {
      await axios.patch('/api/candidate/notifications/read-all');
      setNotifications(prev => prev.map(notif => ({ ...notif, isRead: true })));
      toast.success('All notifications marked as read');
    } catch (error) {
      toast.error('Failed to mark all notifications as read');
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'interview':
        return <Calendar className="w-5 h-5 text-blue-500" />;
      case 'status_update':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'message':
        return <Mail className="w-5 h-5 text-purple-500" />;
      default:
        return <Bell className="w-5 h-5 text-orange-500" />;
    }
  };

  const getNotificationColor = (type: string) => {
    switch (type) {
      case 'interview':
        return 'bg-blue-50 border-blue-200';
      case 'status_update':
        return 'bg-green-50 border-green-200';
      case 'message':
        return 'bg-purple-50 border-purple-200';
      default:
        return 'bg-orange-50 border-orange-200';
    }
  };

  const filteredNotifications = notifications.filter(notif => 
    filter === 'all' || !notif.isRead
  );

  if (loading) {
    return (
      <div className="flex h-screen bg-background">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading notifications...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      
      <div className="flex-1 overflow-auto">
        <div className="p-8 space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Notifications</h1>
              <p className="text-gray-600 mt-1">Stay updated with your job applications</p>
            </div>
            <div className="flex items-center space-x-3">
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value as any)}
                className="px-4 py-2 bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              >
                <option value="all">All Notifications</option>
                <option value="unread">Unread Only</option>
              </select>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={markAllAsRead}
                className="px-4 py-2 bg-gradient-to-r from-orange-500 to-red-500 text-white font-medium rounded-2xl shadow-lg hover:shadow-xl transition-all"
              >
                Mark All as Read
              </motion.button>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100">
              <div className="text-2xl font-bold text-gray-900 mb-1">
                {notifications.length}
              </div>
              <div className="text-gray-600">Total</div>
            </div>
            <div className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100">
              <div className="text-2xl font-bold text-gray-900 mb-1">
                {notifications.filter(n => !n.isRead).length}
              </div>
              <div className="text-gray-600">Unread</div>
            </div>
            <div className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100">
              <div className="text-2xl font-bold text-gray-900 mb-1">
                {notifications.filter(n => n.type === 'interview').length}
              </div>
              <div className="text-gray-600">Interviews</div>
            </div>
            <div className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100">
              <div className="text-2xl font-bold text-gray-900 mb-1">
                {notifications.filter(n => n.type === 'status_update').length}
              </div>
              <div className="text-gray-600">Updates</div>
            </div>
          </div>

          {/* Notifications List */}
          <div className="space-y-4">
            {filteredNotifications.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-12"
              >
                <div className="text-gray-400 text-6xl mb-4">🔔</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No notifications</h3>
                <p className="text-gray-600">You're all caught up! New notifications will appear here.</p>
              </motion.div>
            ) : (
              filteredNotifications.map((notification, index) => (
                <motion.div
                  key={notification._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className={`bg-surface rounded-3xl p-6 shadow-soft border transition-all ${
                    notification.isRead 
                      ? 'border-gray-100' 
                      : 'border-orange-200 bg-orange-50'
                  } ${getNotificationColor(notification.type)}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-4 flex-1">
                      <div className="flex-shrink-0">
                        {getNotificationIcon(notification.type)}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <h3 className={`font-semibold ${
                            notification.isRead ? 'text-gray-700' : 'text-gray-900'
                          }`}>
                            {notification.title}
                          </h3>
                          {!notification.isRead && (
                            <span className="px-2 py-1 bg-orange-500 text-white text-xs rounded-full">
                              New
                            </span>
                          )}
                        </div>
                        <p className="text-gray-600 mb-3">{notification.message}</p>
                        
                        {/* Metadata */}
                        {notification.metadata.jobTitle && (
                          <div className="flex items-center space-x-4 text-sm text-gray-500">
                            <span>Job: {notification.metadata.jobTitle}</span>
                            {notification.metadata.interviewDate && (
                              <span>Date: {new Date(notification.metadata.interviewDate).toLocaleDateString()}</span>
                            )}
                            {notification.metadata.interviewTime && (
                              <span>Time: {notification.metadata.interviewTime}</span>
                            )}
                            {notification.metadata.status && (
                              <span className={`px-2 py-1 rounded-full text-xs ${
                                notification.metadata.status === 'shortlisted' 
                                  ? 'bg-green-100 text-green-800'
                                  : notification.metadata.status === 'rejected'
                                  ? 'bg-red-100 text-red-800'
                                  : 'bg-blue-100 text-blue-800'
                              }`}>
                                {notification.metadata.status}
                              </span>
                            )}
                          </div>
                        )}
                        
                        <div className="text-xs text-gray-400 mt-2">
                          {new Date(notification.createdAt).toLocaleString()}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      {!notification.isRead && (
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => markAsRead(notification._id)}
                          className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                          title="Mark as read"
                        >
                          <Eye className="w-4 h-4" />
                        </motion.button>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Notifications;