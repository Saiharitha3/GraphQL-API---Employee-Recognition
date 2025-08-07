import { ApolloServer } from '@apollo/server';
import { startStandaloneServer } from '@apollo/server/standalone';
import { readFileSync } from 'fs';
import { PubSub } from 'graphql-subscriptions';
import { WebSocketServer } from 'ws';
import { useServer } from 'graphql-ws/lib/use/ws';
import { createServer } from 'http';
import { expressMiddleware } from '@apollo/server/express4';
import express from 'express';
import cors from 'cors';
import { json } from 'body-parser';
import { join } from 'path';

// TODO: Move to database later
// For now, keeping data in memory for development
const users = [
  {
    id: '1',
    email: 'john.doe@company.com',
    name: 'John Doe',
    role: 'EMPLOYEE',
    team: 'Engineering',
    department: 'Technology',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
    recognitionsReceivedCount: 5,
    recognitionsGivenCount: 3
  },
  {
    id: '2',
    email: 'jane.smith@company.com',
    name: 'Jane Smith',
    role: 'MANAGER',
    team: 'Engineering',
    department: 'Technology',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
    recognitionsReceivedCount: 8,
    recognitionsGivenCount: 12
  },
  {
    id: '3',
    email: 'bob.wilson@company.com',
    name: 'Bob Wilson',
    role: 'HR',
    team: 'HR',
    department: 'Human Resources',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
    recognitionsReceivedCount: 3,
    recognitionsGivenCount: 7
  },
  {
    id: '4',
    email: 'sarah.johnson@company.com',
    name: 'Sarah Johnson',
    role: 'EMPLOYEE',
    team: 'Design',
    department: 'Product',
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-01-15'),
    recognitionsReceivedCount: 4,
    recognitionsGivenCount: 6
  },
  {
    id: '5',
    email: 'mike.chen@company.com',
    name: 'Mike Chen',
    role: 'MANAGER',
    team: 'Design',
    department: 'Product',
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-10'),
    recognitionsReceivedCount: 6,
    recognitionsGivenCount: 15
  },
  {
    id: '6',
    email: 'emily.davis@company.com',
    name: 'Emily Davis',
    role: 'EMPLOYEE',
    team: 'Marketing',
    department: 'Sales',
    createdAt: new Date('2024-02-01'),
    updatedAt: new Date('2024-02-01'),
    recognitionsReceivedCount: 2,
    recognitionsGivenCount: 4
  },
  {
    id: '7',
    email: 'david.rodriguez@company.com',
    name: 'David Rodriguez',
    role: 'MANAGER',
    team: 'Marketing',
    department: 'Sales',
    createdAt: new Date('2024-01-20'),
    updatedAt: new Date('2024-01-20'),
    recognitionsReceivedCount: 7,
    recognitionsGivenCount: 18
  },
  {
    id: '8',
    email: 'lisa.wang@company.com',
    name: 'Lisa Wang',
    role: 'EMPLOYEE',
    team: 'Engineering',
    department: 'Technology',
    createdAt: new Date('2024-01-05'),
    updatedAt: new Date('2024-01-05'),
    recognitionsReceivedCount: 3,
    recognitionsGivenCount: 5
  },
  {
    id: '9',
    email: 'alex.thompson@company.com',
    name: 'Alex Thompson',
    role: 'EMPLOYEE',
    team: 'Engineering',
    department: 'Technology',
    createdAt: new Date('2024-01-08'),
    updatedAt: new Date('2024-01-08'),
    recognitionsReceivedCount: 1,
    recognitionsGivenCount: 2
  },
  {
    id: '10',
    email: 'maria.garcia@company.com',
    name: 'Maria Garcia',
    role: 'HR',
    team: 'HR',
    department: 'Human Resources',
    createdAt: new Date('2024-01-12'),
    updatedAt: new Date('2024-01-12'),
    recognitionsReceivedCount: 5,
    recognitionsGivenCount: 9
  },
  {
    id: '11',
    email: 'james.brown@company.com',
    name: 'James Brown',
    role: 'EMPLOYEE',
    team: 'Finance',
    department: 'Operations',
    createdAt: new Date('2024-01-25'),
    updatedAt: new Date('2024-01-25'),
    recognitionsReceivedCount: 0,
    recognitionsGivenCount: 1
  },
  {
    id: '12',
    email: 'rachel.green@company.com',
    name: 'Rachel Green',
    role: 'MANAGER',
    team: 'Finance',
    department: 'Operations',
    createdAt: new Date('2024-01-18'),
    updatedAt: new Date('2024-01-18'),
    recognitionsReceivedCount: 4,
    recognitionsGivenCount: 11
  }
];

const recognitions = [
  {
    id: '1',
    message: 'Great work on the new feature!',
    emoji: '🚀',
    visibility: 'PUBLIC',
    status: 'APPROVED',
    fromUserId: '2',
    toUserId: '1',
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-01-15'),
    team: 'Engineering',
    department: 'Technology',
    keywords: ['feature', 'work'],
    likes: 5,
    reactions: [],
    comments: []
  },
  {
    id: '2',
    message: 'Thanks for helping with the project',
    emoji: '🙏',
    visibility: 'PRIVATE',
    status: 'APPROVED',
    fromUserId: '1',
    toUserId: '2',
    createdAt: new Date('2024-01-16'),
    updatedAt: new Date('2024-01-16'),
    team: 'Engineering',
    department: 'Technology',
    keywords: ['help', 'project'],
    likes: 2,
    reactions: [],
    comments: []
  },
  {
    id: '3',
    message: 'Amazing design work on the new UI!',
    emoji: '🎨',
    visibility: 'PUBLIC',
    status: 'APPROVED',
    fromUserId: '5',
    toUserId: '4',
    createdAt: new Date('2024-01-20'),
    updatedAt: new Date('2024-01-20'),
    team: 'Design',
    department: 'Product',
    keywords: ['design', 'work', 'amazing'],
    likes: 3,
    reactions: [],
    comments: []
  },
  {
    id: '4',
    message: 'Excellent collaboration on the marketing campaign',
    emoji: '💪',
    visibility: 'PUBLIC',
    status: 'APPROVED',
    fromUserId: '7',
    toUserId: '6',
    createdAt: new Date('2024-01-22'),
    updatedAt: new Date('2024-01-22'),
    team: 'Marketing',
    department: 'Sales',
    keywords: ['collaboration', 'excellent', 'campaign'],
    likes: 4,
    reactions: [],
    comments: []
  },
  {
    id: '5',
    message: 'Outstanding code review and feedback',
    emoji: '👏',
    visibility: 'PUBLIC',
    status: 'APPROVED',
    fromUserId: '8',
    toUserId: '9',
    createdAt: new Date('2024-01-25'),
    updatedAt: new Date('2024-01-25'),
    team: 'Engineering',
    department: 'Technology',
    keywords: ['outstanding', 'code', 'feedback'],
    likes: 2,
    reactions: [],
    comments: []
  },
  {
    id: '6',
    message: 'Great job organizing the team event!',
    emoji: '🎉',
    visibility: 'PUBLIC',
    status: 'APPROVED',
    fromUserId: '10',
    toUserId: '3',
    createdAt: new Date('2024-01-28'),
    updatedAt: new Date('2024-01-28'),
    team: 'HR',
    department: 'Human Resources',
    keywords: ['organizing', 'team', 'event'],
    likes: 6,
    reactions: [],
    comments: []
  },
  {
    id: '7',
    message: 'Thanks for the financial analysis support',
    emoji: '📊',
    visibility: 'PRIVATE',
    status: 'APPROVED',
    fromUserId: '12',
    toUserId: '11',
    createdAt: new Date('2024-01-30'),
    updatedAt: new Date('2024-01-30'),
    team: 'Finance',
    department: 'Operations',
    keywords: ['financial', 'analysis', 'support'],
    likes: 1,
    reactions: [],
    comments: []
  },
  {
    id: '8',
    message: 'Incredible problem-solving skills!',
    emoji: '🧠',
    visibility: 'PUBLIC',
    status: 'APPROVED',
    fromUserId: '1',
    toUserId: '8',
    createdAt: new Date('2024-02-01'),
    updatedAt: new Date('2024-02-01'),
    team: 'Engineering',
    department: 'Technology',
    keywords: ['incredible', 'problem-solving', 'skills'],
    likes: 3,
    reactions: [],
    comments: []
  },
  {
    id: '9',
    message: 'Excellent presentation skills in the meeting',
    emoji: '🎤',
    visibility: 'PUBLIC',
    status: 'APPROVED',
    fromUserId: '2',
    toUserId: '5',
    createdAt: new Date('2024-02-03'),
    updatedAt: new Date('2024-02-03'),
    team: 'Design',
    department: 'Product',
    keywords: ['excellent', 'presentation', 'meeting'],
    likes: 4,
    reactions: [],
    comments: []
  },
  {
    id: '10',
    message: 'Outstanding customer service!',
    emoji: '⭐',
    visibility: 'PUBLIC',
    status: 'APPROVED',
    fromUserId: '6',
    toUserId: '7',
    createdAt: new Date('2024-02-05'),
    updatedAt: new Date('2024-02-05'),
    team: 'Marketing',
    department: 'Sales',
    keywords: ['outstanding', 'customer', 'service'],
    likes: 5,
    reactions: [],
    comments: []
  }
];

const notifications = [
  {
    id: '1',
    type: 'RECOGNITION_RECEIVED',
    title: 'New Recognition',
    message: 'You received a recognition from Jane Smith',
    isRead: false,
    userId: '1',
    recognitionId: '1',
    createdAt: new Date('2024-01-15')
  },
  {
    id: '2',
    type: 'RECOGNITION_RECEIVED',
    title: 'New Recognition',
    message: 'You received a recognition from Mike Chen',
    isRead: false,
    userId: '4',
    recognitionId: '3',
    createdAt: new Date('2024-01-20')
  },
  {
    id: '3',
    type: 'RECOGNITION_RECEIVED',
    title: 'New Recognition',
    message: 'You received a recognition from David Rodriguez',
    isRead: true,
    userId: '6',
    recognitionId: '4',
    createdAt: new Date('2024-01-22')
  }
];

// New feature: Badges system
const badges = [
  {
    id: '1',
    name: 'Team Player',
    description: 'Given to employees who show excellent collaboration',
    icon: '🤝',
    criteria: 'COLLABORATION',
    color: '#4CAF50'
  },
  {
    id: '2',
    name: 'Innovator',
    description: 'Awarded for creative problem-solving',
    icon: '💡',
    criteria: 'INNOVATION',
    color: '#2196F3'
  },
  {
    id: '3',
    name: 'Mentor',
    description: 'Given to those who help others grow',
    icon: '👨‍🏫',
    criteria: 'MENTORSHIP',
    color: '#FF9800'
  },
  {
    id: '4',
    name: 'Customer Champion',
    description: 'Exceptional customer service',
    icon: '⭐',
    criteria: 'CUSTOMER_SERVICE',
    color: '#9C27B0'
  },
  {
    id: '5',
    name: 'Code Master',
    description: 'Outstanding technical contributions',
    icon: '💻',
    criteria: 'TECHNICAL',
    color: '#607D8B'
  }
];

// New feature: User badges (which users have which badges)
const userBadges = [
  { userId: '1', badgeId: '1', awardedAt: new Date('2024-01-20') },
  { userId: '2', badgeId: '3', awardedAt: new Date('2024-01-15') },
  { userId: '4', badgeId: '2', awardedAt: new Date('2024-01-25') },
  { userId: '7', badgeId: '4', awardedAt: new Date('2024-02-01') },
  { userId: '8', badgeId: '5', awardedAt: new Date('2024-01-28') }
];

// New feature: Recognition categories
const recognitionCategories = [
  { id: '1', name: 'Technical Excellence', icon: '💻', color: '#2196F3' },
  { id: '2', name: 'Leadership', icon: '👑', color: '#FF9800' },
  { id: '3', name: 'Innovation', icon: '💡', color: '#4CAF50' },
  { id: '4', name: 'Customer Focus', icon: '🎯', color: '#9C27B0' },
  { id: '5', name: 'Teamwork', icon: '🤝', color: '#607D8B' }
];

// New feature: Recognition streaks (consecutive days)
const recognitionStreaks = [
  { userId: '2', currentStreak: 5, longestStreak: 12, lastRecognitionDate: new Date('2024-02-05') },
  { userId: '5', currentStreak: 3, longestStreak: 8, lastRecognitionDate: new Date('2024-02-03') },
  { userId: '7', currentStreak: 7, longestStreak: 15, lastRecognitionDate: new Date('2024-02-05') },
  { userId: '10', currentStreak: 2, longestStreak: 6, lastRecognitionDate: new Date('2024-02-04') }
];

// Slack/Teams Integration: Mock data for integrations
const integrations = [
  {
    id: '1',
    type: 'SLACK',
    workspaceId: 'T1234567890',
    channelId: 'C1234567890',
    webhookUrl: 'https://hooks.slack.com/services/T1234567890/B1234567890/abcdefghijklmnop',
    isActive: true,
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-01-15'),
    eventsSent: 45,
    lastEventSent: new Date('2024-02-05T10:30:00Z')
  },
  {
    id: '2',
    type: 'TEAMS',
    workspaceId: 'M1234567890',
    channelId: 'C1234567890',
    webhookUrl: 'https://company.webhook.office.com/webhookb2/12345678-1234-1234-1234-123456789012@12345678-1234-1234-1234-123456789012/IncomingWebhook/abcdefghijklmnop/12345678-1234-1234-1234-123456789012',
    isActive: true,
    createdAt: new Date('2024-01-20'),
    updatedAt: new Date('2024-01-20'),
    eventsSent: 32,
    lastEventSent: new Date('2024-02-05T09:15:00Z')
  },
  {
    id: '3',
    type: 'SLACK',
    workspaceId: 'T9876543210',
    channelId: 'C9876543210',
    webhookUrl: 'https://hooks.slack.com/services/T9876543210/B9876543210/zyxwvutsrqponmlkj',
    isActive: false,
    createdAt: new Date('2024-02-01'),
    updatedAt: new Date('2024-02-01'),
    eventsSent: 0,
    lastEventSent: null
  }
];

// Integration events (tracking sent messages)
const integrationEvents = [
  {
    id: '1',
    integrationId: '1',
    eventType: 'RECOGNITION_CREATED',
    payload: {
      recognitionId: '1',
      fromUser: 'John Doe',
      toUser: 'Jane Smith',
      message: 'Great work on the new feature!',
      emoji: '🎉'
    },
    status: 'SENT',
    errorMessage: null,
    sentAt: new Date('2024-02-05T10:30:00Z'),
    deliveredAt: new Date('2024-02-05T10:30:01Z')
  },
  {
    id: '2',
    integrationId: '2',
    eventType: 'BADGE_AWARDED',
    payload: {
      badgeId: '1',
      userId: '2',
      badgeName: 'Team Player',
      userName: 'Jane Smith'
    },
    status: 'SENT',
    errorMessage: null,
    sentAt: new Date('2024-02-05T09:15:00Z'),
    deliveredAt: new Date('2024-02-05T09:15:02Z')
  },
  {
    id: '3',
    integrationId: '1',
    eventType: 'RECOGNITION_CREATED',
    payload: {
      recognitionId: '3',
      fromUser: 'Bob Wilson',
      toUser: 'Sarah Johnson',
      message: 'Excellent collaboration!',
      emoji: '🤝'
    },
    status: 'FAILED',
    errorMessage: 'Webhook URL invalid or expired',
    sentAt: new Date('2024-02-04T14:20:00Z'),
    deliveredAt: null
  }
];

// Mock Slack messages
const slackMessages = [
  {
    id: '1',
    channel: '#general',
    text: '🎉 *Recognition Alert* 🎉',
    attachments: [
      {
        title: 'John Doe recognized Jane Smith',
        text: 'Great work on the new feature!',
        color: '#36a64f',
        fields: [
          { title: 'From', value: 'John Doe', short: true },
          { title: 'To', value: 'Jane Smith', short: true },
          { title: 'Team', value: 'Engineering', short: true },
          { title: 'Emoji', value: '🎉', short: true }
        ],
        actions: [
          { name: 'view', text: 'View Details', type: 'button', value: 'recognition_1', style: 'primary' },
          { name: 'react', text: 'React', type: 'button', value: 'react_1', style: 'default' }
        ]
      }
    ],
    timestamp: '1644060600.123456',
    threadTs: null
  },
  {
    id: '2',
    channel: '#recognition',
    text: '🏆 *Badge Awarded* 🏆',
    attachments: [
      {
        title: 'Jane Smith earned Team Player badge',
        text: 'Congratulations on your 10th recognition given!',
        color: '#ff6b6b',
        fields: [
          { title: 'Badge', value: 'Team Player', short: true },
          { title: 'Recipient', value: 'Jane Smith', short: true },
          { title: 'Criteria', value: '10+ recognitions given', short: true }
        ],
        actions: [
          { name: 'view_profile', text: 'View Profile', type: 'button', value: 'user_2', style: 'primary' }
        ]
      }
    ],
    timestamp: '1644059700.654321',
    threadTs: null
  }
];

// Mock Teams messages
const teamsMessages = [
  {
    id: '1',
    channel: 'General',
    text: '🎉 Recognition Alert 🎉',
    cards: [
      {
        title: 'John Doe recognized Jane Smith',
        text: 'Great work on the new feature!',
        images: [
          { url: 'https://company.com/avatars/john.jpg', alt: 'John Doe' },
          { url: 'https://company.com/avatars/jane.jpg', alt: 'Jane Smith' }
        ],
        buttons: [
          { type: 'openUrl', title: 'View Details', value: 'https://app.company.com/recognition/1' },
          { type: 'messageBack', title: 'React', value: 'react_1' }
        ]
      }
    ],
    timestamp: '2024-02-05T10:30:00Z'
  },
  {
    id: '2',
    channel: 'Recognition',
    text: '🏆 Badge Awarded 🏆',
    cards: [
      {
        title: 'Jane Smith earned Team Player badge',
        text: 'Congratulations on your 10th recognition given!',
        images: [
          { url: 'https://company.com/badges/team-player.png', alt: 'Team Player Badge' }
        ],
        buttons: [
          { type: 'openUrl', title: 'View Profile', value: 'https://app.company.com/user/2' }
        ]
      }
    ],
    timestamp: '2024-02-05T09:15:00Z'
  }
];

// PubSub instance for handling real-time subscriptions
// Used for notifications and live updates
const pubsub = new PubSub();

// GraphQL resolvers
// Each resolver handles a specific field or operation
const resolvers = {
  Query: {
    // Get current user (simplified for demo)
    me: (_, __, { user }) => {
      // FIXME: This should use actual auth context
      // For now, just return the first user as default
      return users[0];
    },
    
    user: (_, { id }) => {
      return users.find(u => u.id === id);
    },
    
    users: () => users,
    
    usersByTeam: (_, { team }) => {
      return users.filter(u => u.team === team);
    },
    
    usersByDepartment: (_, { department }) => {
      return users.filter(u => u.department === department);
    },
    
    recognition: (_, { id }) => {
      return recognitions.find(r => r.id === id);
    },
    
    recognitions: (_, { fromUserId, toUserId, visibility, status, team, department, limit, offset }) => {
      let filtered = recognitions;
      
      if (fromUserId) filtered = filtered.filter(r => r.fromUserId === fromUserId);
      if (toUserId) filtered = filtered.filter(r => r.toUserId === toUserId);
      if (visibility) filtered = filtered.filter(r => r.visibility === visibility);
      if (status) filtered = filtered.filter(r => r.status === status);
      if (team) filtered = filtered.filter(r => r.team === team);
      if (department) filtered = filtered.filter(r => r.department === department);
      
      if (offset) filtered = filtered.slice(offset);
      if (limit) filtered = filtered.slice(0, limit);
      
      return filtered;
    },
    
    // Get user's notifications
    myNotifications: (_, __, { user }) => {
      // TODO: Filter by actual user ID when auth is implemented
      return notifications;
    },
    
    // Get unread notifications count
    unreadNotifications: (_, __, { user }) => {
      // TODO: Filter by actual user ID when auth is implemented
      return notifications.filter(n => !n.isRead);
    },
    
    // Analytics endpoint - aggregates recognition data
    analytics: (_, { startDate, endDate, team, department }) => {
      let filteredRecognitions = recognitions;
      
      // Apply date filters if provided
      if (startDate) {
        filteredRecognitions = filteredRecognitions.filter(r => r.createdAt >= new Date(startDate));
      }
      if (endDate) {
        filteredRecognitions = filteredRecognitions.filter(r => r.createdAt <= new Date(endDate));
      }
      
      // Apply team/department filters
      if (team) {
        filteredRecognitions = filteredRecognitions.filter(r => r.team === team);
      }
      if (department) {
        filteredRecognitions = filteredRecognitions.filter(r => r.department === department);
      }
      
      const teamAnalytics = users
        .filter(u => u.team)
        .map(user => ({
          team: user.team,
          count: filteredRecognitions.filter(r => r.team === user.team).length,
          percentage: (filteredRecognitions.filter(r => r.team === user.team).length / filteredRecognitions.length) * 100
        }))
        .filter(ta => ta.count > 0);
      
      const departmentAnalytics = users
        .filter(u => u.department)
        .map(user => ({
          department: user.department,
          count: filteredRecognitions.filter(r => r.department === user.department).length,
          percentage: (filteredRecognitions.filter(r => r.department === user.department).length / filteredRecognitions.length) * 100
        }))
        .filter(da => da.count > 0);
      
      const visibilityAnalytics = ['PUBLIC', 'PRIVATE', 'ANONYMOUS'].map(visibility => ({
        visibility,
        count: filteredRecognitions.filter(r => r.visibility === visibility).length,
        percentage: (filteredRecognitions.filter(r => r.visibility === visibility).length / filteredRecognitions.length) * 100
      }));
      
      // Calculate keyword analytics
      const keywordAnalytics = [];
      const keywordCounts: Record<string, number> = {};
      
      // Count keyword occurrences
      filteredRecognitions.forEach(recognition => {
        recognition.keywords?.forEach(keyword => {
          keywordCounts[keyword] = (keywordCounts[keyword] || 0) + 1;
        });
      });
      
      // Convert to analytics format
      Object.entries(keywordCounts).forEach(([keyword, count]) => {
        keywordAnalytics.push({
          keyword,
          count,
          percentage: ((count as number) / filteredRecognitions.length) * 100
        });
      });
      
      return {
        totalRecognitions: filteredRecognitions.length,
        recognitionsByTeam: teamAnalytics,
        recognitionsByDepartment: departmentAnalytics,
        topRecognizers: users.sort((a, b) => b.recognitionsGivenCount - a.recognitionsGivenCount).slice(0, 5),
        topRecipients: users.sort((a, b) => b.recognitionsReceivedCount - a.recognitionsReceivedCount).slice(0, 5),
        recognitionsByVisibility: visibilityAnalytics,
        recognitionsByKeyword: keywordAnalytics
      };
    },
    
    searchRecognitions: (_, { query }) => {
      return recognitions.filter(r => 
        r.message.toLowerCase().includes(query.toLowerCase()) ||
        r.keywords?.some(k => k.toLowerCase().includes(query.toLowerCase()))
      );
    },
    
    recognitionsByKeyword: (_, { keyword }) => {
      return recognitions.filter(r => 
        r.keywords?.some(k => k.toLowerCase().includes(keyword.toLowerCase()))
      );
    },
    
    // New feature: Get all badges
    badges: () => badges,
    
    // New feature: Get user's badges
    userBadges: (_, { userId }) => {
      return userBadges
        .filter(ub => ub.userId === userId)
        .map(ub => {
          const badge = badges.find(b => b.id === ub.badgeId);
          return { ...badge, awardedAt: ub.awardedAt };
        });
    },
    
    // New feature: Get recognition categories
    recognitionCategories: () => recognitionCategories,
    
    // New feature: Get user's recognition streak
    userStreak: (_, { userId }) => {
      return recognitionStreaks.find(s => s.userId === userId);
    },
    
         // Demo subscription data for testing
     subscriptionDemo: () => {
       return {
         recognitionCreated: {
           id: "demo-recognition",
           message: "Demo recognition for testing subscriptions!",
           emoji: "🎉",
           visibility: "PUBLIC",
           status: "APPROVED",
           fromUserId: "1",
           toUserId: "2",
           createdAt: new Date(),
           updatedAt: new Date(),
           team: "Engineering",
           department: "Tech",
           keywords: ["great", "work"],
           likes: 5,
           reactions: [],
           comments: [],
           categoryId: null
         },
        badgeAwarded: {
          id: "demo-badge",
          name: "Demo Badge",
          description: "Awarded for testing subscriptions",
          icon: "🏆",
          criteria: "Testing subscriptions",
          color: "#FFD700",
          awardedAt: new Date().toISOString()
        },
        streakUpdated: {
          userId: "1",
          currentStreak: 7,
          longestStreak: 15,
          lastRecognitionDate: new Date().toISOString()
        }
      };
    },
    
    // New feature: Get leaderboard
    leaderboard: (_, { type, limit = 10 }) => {
      if (type === 'RECOGNITIONS_GIVEN') {
        return users
          .sort((a, b) => b.recognitionsGivenCount - a.recognitionsGivenCount)
          .slice(0, limit)
          .map((user, index) => ({ ...user, rank: index + 1 }));
      } else if (type === 'RECOGNITIONS_RECEIVED') {
        return users
          .sort((a, b) => b.recognitionsReceivedCount - a.recognitionsReceivedCount)
          .slice(0, limit)
          .map((user, index) => ({ ...user, rank: index + 1 }));
      } else if (type === 'STREAKS') {
        return recognitionStreaks
          .sort((a, b) => b.currentStreak - a.currentStreak)
          .slice(0, limit)
          .map((streak, index) => {
            const user = users.find(u => u.id === streak.userId);
            return { ...user, ...streak, rank: index + 1 };
          });
      }
      return [];
    },
    
    // New feature: Get recognition statistics
    recognitionStats: (_, { userId }) => {
      const user = users.find(u => u.id === userId);
      if (!user) return null;
      
      const userRecognitions = recognitions.filter(r => r.fromUserId === userId);
      const userBadgeList = userBadges.filter(ub => ub.userId === userId);
      const streak = recognitionStreaks.find(s => s.userId === userId);
      
      return {
        totalRecognitionsGiven: user.recognitionsGivenCount,
        totalRecognitionsReceived: user.recognitionsReceivedCount,
        averageLikesPerRecognition: userRecognitions.length > 0 
          ? userRecognitions.reduce((sum, r) => sum + r.likes, 0) / userRecognitions.length 
          : 0,
        badgesCount: userBadgeList.length,
        currentStreak: streak?.currentStreak || 0,
        longestStreak: streak?.longestStreak || 0,
        favoriteEmoji: userRecognitions.length > 0 
          ? (() => {
              const emojiCounts: Record<string, number> = {};
              userRecognitions.forEach(r => {
                emojiCounts[r.emoji] = (emojiCounts[r.emoji] || 0) + 1;
              });
              const favorite = Object.entries(emojiCounts)
                .sort(([,a], [,b]) => b - a)[0];
              return favorite ? favorite[0] : '👍';
            })()
          : '👍'
      };
    },
    
    // Integration queries
    integrations: () => integrations,
    
    integration: (_, { id }) => {
      return integrations.find(i => i.id === id);
    },
    
    integrationEvents: (_, { integrationId, status, limit = 50 }) => {
      let filtered = integrationEvents;
      
      if (integrationId) {
        filtered = filtered.filter(e => e.integrationId === integrationId);
      }
      if (status) {
        filtered = filtered.filter(e => e.status === status);
      }
      if (limit) {
        filtered = filtered.slice(0, limit);
      }
      
      return filtered;
    },
    
    slackMessages: (_, { channel, limit = 20 }) => {
      let filtered = slackMessages;
      
      if (channel) {
        filtered = filtered.filter(m => m.channel === channel);
      }
      if (limit) {
        filtered = filtered.slice(0, limit);
      }
      
      return filtered;
    },
    
    teamsMessages: (_, { channel, limit = 20 }) => {
      let filtered = teamsMessages;
      
      if (channel) {
        filtered = filtered.filter(m => m.channel === channel);
      }
      if (limit) {
        filtered = filtered.slice(0, limit);
      }
      
      return filtered;
    }
  },
  
  Mutation: {
    // User authentication
    login: (_, { email, password }) => {
      const user = users.find(u => u.email === email);
      
      // TODO: Implement proper password hashing
      if (!user || password !== 'password') {
        throw new Error('Invalid credentials');
      }
      
      return {
        token: `token_${user.id}`,
        user
      };
    },
    
    register: (_, { input }) => {
      const newUser = {
        id: (users.length + 1).toString(),
        ...input,
        createdAt: new Date(),
        updatedAt: new Date(),
        recognitionsReceivedCount: 0,
        recognitionsGivenCount: 0
      };
      
      users.push(newUser);
      
      return {
        token: `token_${newUser.id}`,
        user: newUser
      };
    },
    
    // Create a new recognition
    createRecognition: (_, { input }, { user }) => {
      // Role-based access control
      if (!user) {
        throw new Error('Authentication required');
      }
      
      // Only EMPLOYEE, MANAGER, and HR roles can create recognitions
      if (!['EMPLOYEE', 'MANAGER', 'HR'].includes(user.role)) {
        throw new Error('Insufficient permissions to create recognitions');
      }
      
      // Enhanced input validation
      const validation = validateRecognitionInput(input);
      if (!validation.isValid) {
        throw new Error(validation.error);
      }
      
      // Validate recipient exists
      const recipientUser = users.find(u => u.id === input.toUserId);
      if (!recipientUser) {
        throw new Error('Recipient not found');
      }
      
      // Create new recognition record
      const newRecognition = {
        id: (recognitions.length + 1).toString(),
        ...input,
        fromUserId: user.id,
        status: 'APPROVED', // Auto-approve for demo
        createdAt: new Date(),
        updatedAt: new Date(),
        team: recipientUser.team,
        department: recipientUser.department,
        keywords: extractKeywords(input.message),
        likes: 0,
        reactions: [],
        comments: []
      };
      
      // Save to storage
      recognitions.push(newRecognition);
      
      // Update user statistics
      const sender = users.find(u => u.id === user.id);
      if (sender) sender.recognitionsGivenCount++;
      if (recipientUser) recipientUser.recognitionsReceivedCount++;
      
      // Create notification for recipient
      const notification = {
        id: (notifications.length + 1).toString(),
        type: 'RECOGNITION_RECEIVED',
        title: 'New Recognition',
        message: `You received a ${input.visibility.toLowerCase()} recognition`,
        isRead: false,
        userId: input.toUserId,
        recognitionId: newRecognition.id,
        createdAt: new Date()
      };
      
      notifications.push(notification);
      
      // Send real-time updates
      pubsub.publish('RECOGNITION_CREATED', { recognitionCreated: newRecognition });
      pubsub.publish('NOTIFICATION_RECEIVED', { notificationReceived: notification });
      
      // Trigger integration events for active integrations
      const activeIntegrations = integrations.filter(i => i.isActive);
      activeIntegrations.forEach(integration => {
        const integrationEvent = {
          id: (integrationEvents.length + 1).toString(),
          integrationId: integration.id,
          eventType: 'RECOGNITION_CREATED',
          payload: {
            recognitionId: newRecognition.id,
            fromUser: user.name,
            toUser: recipientUser.name,
            message: newRecognition.message,
            emoji: newRecognition.emoji,
            team: newRecognition.team,
            department: newRecognition.department
          },
          status: 'SENT',
          errorMessage: null,
          sentAt: new Date(),
          deliveredAt: new Date()
        };
        
        integrationEvents.push(integrationEvent);
        integration.eventsSent++;
        integration.lastEventSent = new Date();
        
        pubsub.publish('INTEGRATION_EVENT_CREATED', { integrationEventCreated: integrationEvent });
      });
      
      return newRecognition;
    },
    
    updateRecognition: (_, { input }, { user }) => {
      // Role-based access control
      if (!user) {
        throw new Error('Authentication required');
      }
      
      // Only MANAGER and HR roles can update recognitions
      if (!['MANAGER', 'HR'].includes(user.role)) {
        throw new Error('Insufficient permissions to update recognitions');
      }
      
      const recognition = recognitions.find(r => r.id === input.id);
      if (!recognition) throw new Error('Recognition not found');
      
      Object.assign(recognition, input, { updatedAt: new Date() });
      
      pubsub.publish('RECOGNITION_UPDATED', { recognitionUpdated: recognition });
      
      return recognition;
    },
    
    deleteRecognition: (_, { id }, { user }) => {
      // Role-based access control
      if (!user) {
        throw new Error('Authentication required');
      }
      
      // Only HR role can delete recognitions
      if (user.role !== 'HR') {
        throw new Error('Insufficient permissions to delete recognitions');
      }
      
      const index = recognitions.findIndex(r => r.id === id);
      if (index === -1) throw new Error('Recognition not found');
      
      const recognition = recognitions[index];
      recognitions.splice(index, 1);
      
      pubsub.publish('RECOGNITION_DELETED', { recognitionDeleted: recognition });
      
      return true;
    },
    
    approveRecognition: (_, { id }, { user }) => {
      // Role-based access control
      if (!user) {
        throw new Error('Authentication required');
      }
      
      // Only MANAGER and HR roles can approve recognitions
      if (!['MANAGER', 'HR'].includes(user.role)) {
        throw new Error('Insufficient permissions to approve recognitions');
      }
      
      const recognition = recognitions.find(r => r.id === id);
      if (!recognition) throw new Error('Recognition not found');
      
      recognition.status = 'APPROVED';
      recognition.updatedAt = new Date();
      
      pubsub.publish('RECOGNITION_UPDATED', { recognitionUpdated: recognition });
      
      return recognition;
    },
    
    rejectRecognition: (_, { id }, { user }) => {
      // Role-based access control
      if (!user) {
        throw new Error('Authentication required');
      }
      
      // Only MANAGER and HR roles can reject recognitions
      if (!['MANAGER', 'HR'].includes(user.role)) {
        throw new Error('Insufficient permissions to reject recognitions');
      }
      
      const recognition = recognitions.find(r => r.id === id);
      if (!recognition) throw new Error('Recognition not found');
      
      recognition.status = 'REJECTED';
      recognition.updatedAt = new Date();
      
      pubsub.publish('RECOGNITION_UPDATED', { recognitionUpdated: recognition });
      
      return recognition;
    },
    
    addReaction: (_, { recognitionId, emoji }, { user }) => {
      // Authentication check
      if (!user) {
        throw new Error('Authentication required');
      }
      
      // Enhanced validation
      const validation = validateReaction(recognitionId, emoji, user.id);
      if (!validation.isValid) {
        throw new Error(validation.error);
      }
      
      const recognition = recognitions.find(r => r.id === recognitionId);
      
      const reaction = {
        id: (recognition.reactions.length + 1).toString(),
        emoji,
        userId: user.id,
        recognitionId,
        createdAt: new Date()
      };
      
      recognition.reactions.push(reaction);
      recognition.likes++;
      
      // Send real-time update
      pubsub.publish('RECOGNITION_UPDATED', { recognitionUpdated: recognition });
      
      return reaction;
    },
    
    removeReaction: (_, { recognitionId, emoji }, { user }) => {
      const recognition = recognitions.find(r => r.id === recognitionId);
      if (!recognition) throw new Error('Recognition not found');
      
      const index = recognition.reactions.findIndex(r => r.userId === user.id && r.emoji === emoji);
      if (index === -1) throw new Error('Reaction not found');
      
      recognition.reactions.splice(index, 1);
      recognition.likes--;
      
      return true;
    },
    
    addComment: (_, { recognitionId, message }, { user }) => {
      // Authentication check
      if (!user) {
        throw new Error('Authentication required');
      }
      
      // Enhanced validation
      const validation = validateComment(recognitionId, message);
      if (!validation.isValid) {
        throw new Error(validation.error);
      }
      
      const recognition = recognitions.find(r => r.id === recognitionId);
      
      const comment = {
        id: (recognition.comments.length + 1).toString(),
        message,
        userId: user.id,
        recognitionId,
        createdAt: new Date()
      };
      
      recognition.comments.push(comment);
      
      // Send real-time update
      pubsub.publish('RECOGNITION_UPDATED', { recognitionUpdated: recognition });
      
      return comment;
    },
    
    deleteComment: (_, { id }, { user }) => {
      for (const recognition of recognitions) {
        const index = recognition.comments.findIndex(c => c.id === id);
        if (index !== -1) {
          recognition.comments.splice(index, 1);
          return true;
        }
      }
      
      throw new Error('Comment not found');
    },
    
    markNotificationAsRead: (_, { id }, { user }) => {
      const notification = notifications.find(n => n.id === id);
      if (!notification) throw new Error('Notification not found');
      
      notification.isRead = true;
      
      return notification;
    },
    
    markAllNotificationsAsRead: (_, __, { user }) => {
      notifications
        .filter(n => !n.isRead)
        .forEach(n => n.isRead = true);
      
      return true;
    },
    
    updateProfile: (_, { input }, { user }) => {
      // Update first user for demo purposes
      const userToUpdate = users[0];
      if (!userToUpdate) throw new Error('User not found');
      
      Object.assign(userToUpdate, input, { updatedAt: new Date() });
      
      return userToUpdate;
    },
    
    // New feature: Award badge to user
    awardBadge: (_, { userId, badgeId }, { user }) => {
      // Role-based access control
      if (!user) {
        throw new Error('Authentication required');
      }
      
      // Only MANAGER and HR roles can award badges
      if (!['MANAGER', 'HR'].includes(user.role)) {
        throw new Error('Insufficient permissions to award badges');
      }
      
      const targetUser = users.find(u => u.id === userId);
      const badge = badges.find(b => b.id === badgeId);
      
      if (!targetUser) throw new Error('User not found');
      if (!badge) throw new Error('Badge not found');
      
      // Check if user already has this badge
      const existingBadge = userBadges.find(ub => ub.userId === userId && ub.badgeId === badgeId);
      if (existingBadge) {
        throw new Error('User already has this badge');
      }
      
      // Award the badge
      const newUserBadge = {
        userId,
        badgeId,
        awardedAt: new Date()
      };
      
      userBadges.push(newUserBadge);
      
      // Create notification
      const notification = {
        id: (notifications.length + 1).toString(),
        type: 'BADGE_AWARDED',
        title: 'New Badge Awarded!',
        message: `Congratulations! You've earned the ${badge.name} badge`,
        isRead: false,
        userId,
        recognitionId: null, // Badge notifications don't have recognitionId
        createdAt: new Date()
      };
      
      notifications.push(notification);
      
      // Send real-time update
      pubsub.publish('BADGE_AWARDED', { badgeAwarded: { ...badge, awardedAt: newUserBadge.awardedAt } });
      
      // Trigger integration events for active integrations
      const activeIntegrations = integrations.filter(i => i.isActive);
      const recipientUser = users.find(u => u.id === userId);
      
      activeIntegrations.forEach(integration => {
        const integrationEvent = {
          id: (integrationEvents.length + 1).toString(),
          integrationId: integration.id,
          eventType: 'BADGE_AWARDED',
          payload: {
            badgeId: badge.id,
            badgeName: badge.name,
            userId: userId,
            userName: recipientUser?.name || 'Unknown User',
            awardedAt: newUserBadge.awardedAt
          },
          status: 'SENT',
          errorMessage: null,
          sentAt: new Date(),
          deliveredAt: new Date()
        };
        
        integrationEvents.push(integrationEvent);
        integration.eventsSent++;
        integration.lastEventSent = new Date();
        
        pubsub.publish('INTEGRATION_EVENT_CREATED', { integrationEventCreated: integrationEvent });
      });
      
      return { ...badge, awardedAt: newUserBadge.awardedAt };
    },
    
    // New feature: Update recognition streak
    updateStreak: (_, { userId }, { user }) => {
      let streak = recognitionStreaks.find(s => s.userId === userId);
      
      if (!streak) {
        // Create new streak
        streak = {
          userId,
          currentStreak: 1,
          longestStreak: 1,
          lastRecognitionDate: new Date()
        };
        recognitionStreaks.push(streak);
      } else {
        // Update existing streak
        const today = new Date();
        const lastDate = new Date(streak.lastRecognitionDate);
        const daysDiff = Math.floor((today.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));
        
        if (daysDiff === 1) {
          // Consecutive day
          streak.currentStreak++;
          streak.longestStreak = Math.max(streak.longestStreak, streak.currentStreak);
        } else if (daysDiff > 1) {
          // Break in streak
          streak.currentStreak = 1;
        }
        // If daysDiff === 0, same day, don't update
        
        streak.lastRecognitionDate = new Date();
      }
      
      return streak;
    },
    
    // New feature: Create recognition with category
    createRecognitionWithCategory: (_, { input }, { user }) => {
      // FIXME: Should use actual authenticated user
      const senderUser = users[0];
      
      // Validate recipient exists
      const recipientUser = users.find(u => u.id === input.toUserId);
      if (!recipientUser) {
        throw new Error('Recipient not found');
      }
      
      // Validate category exists
      const category = recognitionCategories.find(c => c.id === input.categoryId);
      if (!category) {
        throw new Error('Category not found');
      }
      
      // Create new recognition record
      const newRecognition = {
        id: (recognitions.length + 1).toString(),
        ...input,
        fromUserId: senderUser.id,
        status: 'APPROVED',
        createdAt: new Date(),
        updatedAt: new Date(),
        team: recipientUser.team,
        department: recipientUser.department,
        keywords: extractKeywords(input.message),
        likes: 0,
        reactions: [],
        comments: [],
        categoryId: input.categoryId
      };
      
      // Save to storage
      recognitions.push(newRecognition);
      
      // Update user statistics
      const sender = users.find(u => u.id === senderUser.id);
      if (sender) sender.recognitionsGivenCount++;
      if (recipientUser) recipientUser.recognitionsReceivedCount++;
      
      // Update streak
      const streak = recognitionStreaks.find(s => s.userId === senderUser.id);
      if (streak) {
        const today = new Date();
        const lastDate = new Date(streak.lastRecognitionDate);
        const daysDiff = Math.floor((today.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));
        
        if (daysDiff === 1) {
          streak.currentStreak++;
          streak.longestStreak = Math.max(streak.longestStreak, streak.currentStreak);
        } else if (daysDiff > 1) {
          streak.currentStreak = 1;
        }
        streak.lastRecognitionDate = new Date();
      }
      
      // Create notification
      const notification = {
        id: (notifications.length + 1).toString(),
        type: 'RECOGNITION_RECEIVED',
        title: 'New Recognition',
        message: `You received a ${input.visibility.toLowerCase()} recognition in ${category.name}`,
        isRead: false,
        userId: input.toUserId,
        recognitionId: newRecognition.id,
        createdAt: new Date()
      };
      
      notifications.push(notification);
      
      // Send real-time updates
      pubsub.publish('RECOGNITION_CREATED', { recognitionCreated: newRecognition });
      pubsub.publish('NOTIFICATION_RECEIVED', { notificationReceived: notification });
      
      return newRecognition;
    },
    
    // Integration mutations
    createIntegration: (_, { input }, { user }) => {
      if (!user) {
        throw new Error('Authentication required');
      }
      
      // Only HR and ADMIN can create integrations
      if (!['HR', 'ADMIN'].includes(user.role)) {
        throw new Error('Insufficient permissions to create integrations');
      }
      
      const newIntegration = {
        id: (integrations.length + 1).toString(),
        ...input,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
        eventsSent: 0,
        lastEventSent: null
      };
      
      integrations.push(newIntegration);
      
      // Send real-time update
      pubsub.publish('INTEGRATION_EVENT_CREATED', { 
        integrationEventCreated: {
          id: (integrationEvents.length + 1).toString(),
          integrationId: newIntegration.id,
          eventType: 'RECOGNITION_CREATED',
          payload: { action: 'integration_created', integration: newIntegration },
          status: 'SENT',
          errorMessage: null,
          sentAt: new Date(),
          deliveredAt: new Date()
        }
      });
      
      return newIntegration;
    },
    
    updateIntegration: (_, { input }, { user }) => {
      if (!user) {
        throw new Error('Authentication required');
      }
      
      if (!['HR', 'ADMIN'].includes(user.role)) {
        throw new Error('Insufficient permissions to update integrations');
      }
      
      const integration = integrations.find(i => i.id === input.id);
      if (!integration) {
        throw new Error('Integration not found');
      }
      
      Object.assign(integration, {
        ...input,
        updatedAt: new Date()
      });
      
      return integration;
    },
    
    deleteIntegration: (_, { id }, { user }) => {
      if (!user) {
        throw new Error('Authentication required');
      }
      
      if (!['HR', 'ADMIN'].includes(user.role)) {
        throw new Error('Insufficient permissions to delete integrations');
      }
      
      const index = integrations.findIndex(i => i.id === id);
      if (index === -1) {
        throw new Error('Integration not found');
      }
      
      integrations.splice(index, 1);
      
      return true;
    },
    
    sendSlackMessage: (_, { input }, { user }) => {
      if (!user) {
        throw new Error('Authentication required');
      }
      
      // Mock Slack message sending
      const slackMessage = {
        id: (slackMessages.length + 1).toString(),
        ...input,
        timestamp: Date.now().toString(),
        threadTs: input.threadTs || null
      };
      
      slackMessages.push(slackMessage);
      
      // Update integration stats
      const activeSlackIntegration = integrations.find(i => i.type === 'SLACK' && i.isActive);
      if (activeSlackIntegration) {
        activeSlackIntegration.eventsSent++;
        activeSlackIntegration.lastEventSent = new Date();
      }
      
      // Create integration event
      const integrationEvent = {
        id: (integrationEvents.length + 1).toString(),
        integrationId: activeSlackIntegration?.id || '1',
        eventType: 'RECOGNITION_CREATED',
        payload: slackMessage,
        status: 'SENT',
        errorMessage: null,
        sentAt: new Date(),
        deliveredAt: new Date()
      };
      
      integrationEvents.push(integrationEvent);
      
      // Send real-time updates
      pubsub.publish('SLACK_MESSAGE_SENT', { slackMessageSent: slackMessage });
      pubsub.publish('INTEGRATION_EVENT_CREATED', { integrationEventCreated: integrationEvent });
      
      return slackMessage;
    },
    
    sendTeamsMessage: (_, { input }, { user }) => {
      if (!user) {
        throw new Error('Authentication required');
      }
      
      // Mock Teams message sending
      const teamsMessage = {
        id: (teamsMessages.length + 1).toString(),
        ...input,
        timestamp: new Date().toISOString()
      };
      
      teamsMessages.push(teamsMessage);
      
      // Update integration stats
      const activeTeamsIntegration = integrations.find(i => i.type === 'TEAMS' && i.isActive);
      if (activeTeamsIntegration) {
        activeTeamsIntegration.eventsSent++;
        activeTeamsIntegration.lastEventSent = new Date();
      }
      
      // Create integration event
      const integrationEvent = {
        id: (integrationEvents.length + 1).toString(),
        integrationId: activeTeamsIntegration?.id || '2',
        eventType: 'RECOGNITION_CREATED',
        payload: teamsMessage,
        status: 'SENT',
        errorMessage: null,
        sentAt: new Date(),
        deliveredAt: new Date()
      };
      
      integrationEvents.push(integrationEvent);
      
      // Send real-time updates
      pubsub.publish('TEAMS_MESSAGE_SENT', { teamsMessageSent: teamsMessage });
      pubsub.publish('INTEGRATION_EVENT_CREATED', { integrationEventCreated: integrationEvent });
      
      return teamsMessage;
    },
    
    retryIntegrationEvent: (_, { eventId }, { user }) => {
      if (!user) {
        throw new Error('Authentication required');
      }
      
      if (!['HR', 'ADMIN'].includes(user.role)) {
        throw new Error('Insufficient permissions to retry integration events');
      }
      
      const event = integrationEvents.find(e => e.id === eventId);
      if (!event) {
        throw new Error('Integration event not found');
      }
      
      if (event.status !== 'FAILED') {
        throw new Error('Only failed events can be retried');
      }
      
      // Mock retry logic
      event.status = 'SENT';
      event.errorMessage = null;
      event.deliveredAt = new Date();
      
      return event;
    }
  },
  
  Subscription: {
    recognitionCreated: {
      subscribe: () => pubsub.asyncIterator(['RECOGNITION_CREATED'])
    },
    
    recognitionUpdated: {
      subscribe: () => pubsub.asyncIterator(['RECOGNITION_UPDATED'])
    },
    
    recognitionDeleted: {
      subscribe: () => pubsub.asyncIterator(['RECOGNITION_DELETED'])
    },
    
    notificationReceived: {
      subscribe: () => pubsub.asyncIterator(['NOTIFICATION_RECEIVED'])
    },
    
    analyticsUpdated: {
      subscribe: () => pubsub.asyncIterator(['ANALYTICS_UPDATED'])
    },
    
    // New feature: Badge awarded subscription
    badgeAwarded: {
      subscribe: () => pubsub.asyncIterator(['BADGE_AWARDED'])
    },
    
    // New feature: Streak updated subscription
    streakUpdated: {
      subscribe: () => pubsub.asyncIterator(['STREAK_UPDATED'])
    },
    
    // Integration subscriptions
    integrationEventCreated: {
      subscribe: () => pubsub.asyncIterator(['INTEGRATION_EVENT_CREATED'])
    },
    
    slackMessageSent: {
      subscribe: () => pubsub.asyncIterator(['SLACK_MESSAGE_SENT'])
    },
    
    teamsMessageSent: {
      subscribe: () => pubsub.asyncIterator(['TEAMS_MESSAGE_SENT'])
    }
  },
  
  User: {
    recognitionsReceived: (parent) => {
      return recognitions.filter(r => r.toUserId === parent.id);
    },
    
    recognitionsGiven: (parent) => {
      return recognitions.filter(r => r.fromUserId === parent.id);
    },
    
    notifications: (parent) => {
      return notifications.filter(n => n.userId === parent.id);
    },
    
    // New feature: Get user's badges
    badges: (parent) => {
      return userBadges
        .filter(ub => ub.userId === parent.id)
        .map(ub => {
          const badge = badges.find(b => b.id === ub.badgeId);
          return { ...badge, awardedAt: ub.awardedAt };
        });
    },
    
    // New feature: Get user's streak
    streak: (parent) => {
      return recognitionStreaks.find(s => s.userId === parent.id);
    },
    
    // New feature: Get user's stats
    stats: (parent) => {
      const userRecognitions = recognitions.filter(r => r.fromUserId === parent.id);
      const userBadgeList = userBadges.filter(ub => ub.userId === parent.id);
      const streak = recognitionStreaks.find(s => s.userId === parent.id);
      
      return {
        totalRecognitionsGiven: parent.recognitionsGivenCount,
        totalRecognitionsReceived: parent.recognitionsReceivedCount,
        averageLikesPerRecognition: userRecognitions.length > 0 
          ? userRecognitions.reduce((sum, r) => sum + r.likes, 0) / userRecognitions.length 
          : 0,
        badgesCount: userBadgeList.length,
        currentStreak: streak?.currentStreak || 0,
        longestStreak: streak?.longestStreak || 0,
        favoriteEmoji: userRecognitions.length > 0 
          ? (() => {
              const emojiCounts: Record<string, number> = {};
              userRecognitions.forEach(r => {
                emojiCounts[r.emoji] = (emojiCounts[r.emoji] || 0) + 1;
              });
              const favorite = Object.entries(emojiCounts)
                .sort(([,a], [,b]) => b - a)[0];
              return favorite ? favorite[0] : '👍';
            })()
          : '👍'
      };
    }
  },
  
  Recognition: {
    fromUser: (parent) => {
      return users.find(u => u.id === parent.fromUserId);
    },
    
    toUser: (parent) => {
      return users.find(u => u.id === parent.toUserId);
    },
    
    // New feature: Get recognition category
    category: (parent) => {
      if (parent.categoryId) {
        return recognitionCategories.find(c => c.id === parent.categoryId);
      }
      return null;
    }
  },
  
  Reaction: {
    userId: (parent) => parent.userId,
    recognitionId: (parent) => parent.recognitionId
  },
  
  Comment: {
    userId: (parent) => parent.userId,
    recognitionId: (parent) => parent.recognitionId
  }
};

// Extract relevant keywords from recognition message
// Used for analytics and search functionality
function extractKeywords(message: string): string[] {
  const commonKeywords = [
    'great', 'work', 'help', 'project', 'team', 
    'collaboration', 'excellent', 'amazing', 'outstanding'
  ];
  
  const words = message.toLowerCase().split(/\s+/);
  return words.filter(word => commonKeywords.includes(word));
}

// Enhanced validation functions
function validateEmoji(emoji: string): boolean {
  // Basic emoji validation - check if it's a valid emoji
  const emojiRegex = /[\u{1F600}-\u{1F64F}]|[\u{1F300}-\u{1F5FF}]|[\u{1F680}-\u{1F6FF}]|[\u{1F1E0}-\u{1F1FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]/u;
  return emojiRegex.test(emoji);
}

function validateMessage(message: string): { isValid: boolean; error?: string } {
  if (!message || message.trim().length === 0) {
    return { isValid: false, error: 'Message cannot be empty' };
  }
  if (message.length > 500) {
    return { isValid: false, error: 'Message cannot exceed 500 characters' };
  }
  return { isValid: true };
}

function validateRecognitionInput(input: any): { isValid: boolean; error?: string } {
  // Validate required fields
  if (!input.toUserId) {
    return { isValid: false, error: 'Recipient (toUserId) is required' };
  }
  
  if (!input.message) {
    return { isValid: false, error: 'Message is required' };
  }
  
  if (!input.emoji) {
    return { isValid: false, error: 'Emoji is required' };
  }
  
  if (!input.visibility) {
    return { isValid: false, error: 'Visibility is required' };
  }
  
  // Validate message
  const messageValidation = validateMessage(input.message);
  if (!messageValidation.isValid) {
    return messageValidation;
  }
  
  // Validate emoji
  if (!validateEmoji(input.emoji)) {
    return { isValid: false, error: 'Invalid emoji format' };
  }
  
  // Validate visibility enum
  const validVisibilities = ['PUBLIC', 'PRIVATE', 'ANONYMOUS'];
  if (!validVisibilities.includes(input.visibility)) {
    return { isValid: false, error: `Visibility must be one of: ${validVisibilities.join(', ')}` };
  }
  
  return { isValid: true };
}

// Enhanced error handling for reactions
function validateReaction(recognitionId: string, emoji: string, userId: string): { isValid: boolean; error?: string } {
  // Check if recognition exists
  const recognition = recognitions.find(r => r.id === recognitionId);
  if (!recognition) {
    return { isValid: false, error: 'Recognition not found' };
  }
  
  // Validate emoji
  if (!validateEmoji(emoji)) {
    return { isValid: false, error: 'Invalid emoji format' };
  }
  
  // Check for duplicate reaction from same user
  const existingReaction = recognition.reactions.find(r => r.userId === userId && r.emoji === emoji);
  if (existingReaction) {
    return { isValid: false, error: 'You have already reacted with this emoji' };
  }
  
  return { isValid: true };
}

// Enhanced error handling for comments
function validateComment(recognitionId: string, message: string): { isValid: boolean; error?: string } {
  // Check if recognition exists
  const recognition = recognitions.find(r => r.id === recognitionId);
  if (!recognition) {
    return { isValid: false, error: 'Recognition not found' };
  }
  
  // Validate message
  const messageValidation = validateMessage(message);
  if (!messageValidation.isValid) {
    return messageValidation;
  }
  
  return { isValid: true };
}

// Authentication context for GraphQL requests
// TODO: Implement proper JWT validation
const context = async ({ req }) => {
  const authHeader = req.headers.authorization;
  
  if (authHeader) {
    const token = authHeader.replace('Bearer ', '');
    const userId = token.replace('token_', '');
    const user = users.find(u => u.id === userId);
    return { user };
  }
  
  return { user: null };
};

// Initialize Apollo Server with our schema and resolvers
const server = new ApolloServer({
  typeDefs: readFileSync('./schema.graphql', 'utf8'),
  resolvers
});

// Server startup function
async function startServer() {
  await server.start();
  
  const app = express();
  
  // Middleware setup
  app.use(cors());
  app.use(json());
  
  // Serve static files (our custom UI)
  app.use(express.static(join(__dirname, 'public')));
  
  // Custom GraphQL interface at root
  app.get('/', (req, res) => {
    res.sendFile(join(__dirname, 'public', 'index.html'));
  });
  
  // GraphQL endpoint
  app.use('/graphql', expressMiddleware(server, { context }));
  
  // Start HTTP server
  const httpServer = app.listen(4000, () => {
    console.log(`🚀 Server ready at http://localhost:4000`);
    console.log(`🎨 Custom GraphQL Interface available at http://localhost:4000`);
    console.log(`📊 Apollo Studio available at http://localhost:4000/graphql`);
    console.log(`🔍 No Schema Diff tab - Clean interface focused on core functionality`);
  });
  
  // WebSocket server for subscriptions
  const wsServer = new WebSocketServer({
    server: httpServer,
    path: '/graphql'
  });
  
  // Configure WebSocket subscriptions properly
  useServer({
    schema: {
      typeDefs: readFileSync('./schema.graphql', 'utf8'),
      resolvers
    } as any,
    onConnect: () => {
      console.log('🔌 WebSocket client connected');
    },
    onDisconnect: () => {
      console.log('🔌 WebSocket client disconnected');
    }
  }, wsServer);
  
  console.log(`🔌 WebSocket server ready at ws://localhost:4000/graphql`);
}

startServer().catch(console.error); 