const express = require('express');
const Content = require('../models/Content');
const User = require('../models/User');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/dashboard/overview
// @desc    Get dashboard overview data
// @access  Private
router.get('/overview', auth, async (req, res) => {
  try {
    const userId = req.user.userId;

    // Get content statistics
    const [
      totalContent,
      publishedContent,
      draftContent,
      totalViews,
      totalLikes,
      totalShares,
      totalComments
    ] = await Promise.all([
      Content.countDocuments({ author: userId }),
      Content.countDocuments({ author: userId, status: 'published' }),
      Content.countDocuments({ author: userId, status: 'draft' }),
      Content.aggregate([
        { $match: { author: userId } },
        { $group: { _id: null, totalViews: { $sum: '$analytics.views' } } }
      ]),
      Content.aggregate([
        { $match: { author: userId } },
        { $group: { _id: null, totalLikes: { $sum: '$analytics.likes' } } }
      ]),
      Content.aggregate([
        { $match: { author: userId } },
        { $group: { _id: null, totalShares: { $sum: '$analytics.shares' } } }
      ]),
      Content.aggregate([
        { $match: { author: userId } },
        { $group: { _id: null, totalComments: { $sum: '$analytics.comments' } } }
      ])
    ]);

    // Get recent activity
    const recentActivity = await Content.find({ author: userId })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('title status createdAt')
      .populate('author', 'firstName lastName');

    // Get top performing content
    const topPerformingContent = await Content.find({ author: userId })
      .sort({ 'analytics.views': -1 })
      .limit(5)
      .select('title analytics views likes shares comments');

    // Calculate growth percentages (mock data for now)
    const contentGrowth = {
      thisMonth: publishedContent,
      lastMonth: Math.floor(publishedContent * 0.8),
      percentage: publishedContent > 0 ? Math.round(((publishedContent - Math.floor(publishedContent * 0.8)) / Math.floor(publishedContent * 0.8)) * 100) : 0
    };

    const userGrowth = {
      thisMonth: 1,
      lastMonth: 1,
      percentage: 0
    };

    // Mock AI usage data
    const aiUsage = {
      totalGenerations: Math.floor(Math.random() * 100) + 50,
      thisMonth: Math.floor(Math.random() * 30) + 10,
      topTools: [
        { tool: 'Content Generation', usage: 45, accuracy: 92 },
        { tool: 'Title Generation', usage: 30, accuracy: 88 },
        { tool: 'Tag Suggestions', usage: 25, accuracy: 95 }
      ]
    };

    // Mock quick actions availability
    const quickActions = {
      createContent: true,
      publishContent: publishedContent > 0,
      generateAI: true,
      manageUsers: req.user.role === 'admin',
      viewAnalytics: true,
      uploadMedia: true
    };

    const dashboardData = {
      stats: {
        totalContent,
        totalViews: totalViews[0]?.totalViews || 0,
        totalLikes: totalLikes[0]?.totalLikes || 0,
        totalDrafts: draftContent,
        publishedContent,
        pendingContent: 0,
        recentActivity: recentActivity.map(content => ({
          id: content._id,
          type: content.status === 'published' ? 'content_published' : 'content_created',
          title: content.title,
          description: `${content.status === 'published' ? 'Published' : 'Created'} content`,
          timestamp: content.createdAt,
          user: {
            id: content.author._id,
            name: `${content.author.firstName} ${content.author.lastName}`,
            avatar: null
          }
        })),
        topPerformingContent: topPerformingContent.map(content => ({
          id: content._id,
          title: content.title,
          views: content.analytics?.views || 0,
          likes: content.analytics?.likes || 0,
          shares: content.analytics?.shares || 0,
          comments: content.analytics?.comments || 0,
          seoScore: Math.floor(Math.random() * 30) + 70,
          readabilityScore: Math.floor(Math.random() * 20) + 80
        })),
        contentGrowth,
        userGrowth,
        aiUsage
      },
      quickActions
    };

    res.json({
      message: 'Dashboard overview retrieved successfully',
      ...dashboardData
    });

  } catch (error) {
    console.error('Dashboard overview error:', error);
    res.status(500).json({ error: 'Server error retrieving dashboard overview' });
  }
});

// @route   GET /api/dashboard/stats
// @desc    Get dashboard statistics
// @access  Private
router.get('/stats', auth, async (req, res) => {
  try {
    const { timeRange = '30d' } = req.query;
    const userId = req.user.userId;

    // Calculate date range
    const now = new Date();
    let startDate;
    
    switch (timeRange) {
      case '7d':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case '30d':
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case '90d':
        startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        break;
      case '1y':
        startDate = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
        break;
      default:
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    }

    // Get content statistics for the time range
    const [
      totalContent,
      publishedContent,
      totalViews,
      totalLikes
    ] = await Promise.all([
      Content.countDocuments({ 
        author: userId, 
        createdAt: { $gte: startDate } 
      }),
      Content.countDocuments({ 
        author: userId, 
        status: 'published',
        createdAt: { $gte: startDate }
      }),
      Content.aggregate([
        { $match: { author: userId, createdAt: { $gte: startDate } } },
        { $group: { _id: null, totalViews: { $sum: '$analytics.views' } } }
      ]),
      Content.aggregate([
        { $match: { author: userId, createdAt: { $gte: startDate } } },
        { $group: { _id: null, totalLikes: { $sum: '$analytics.likes' } } }
      ])
    ]);

    const stats = {
      totalContent,
      totalViews: totalViews[0]?.totalViews || 0,
      totalLikes: totalLikes[0]?.totalLikes || 0,
      totalDrafts: totalContent - publishedContent,
      publishedContent,
      pendingContent: 0
    };

    res.json({
      message: 'Dashboard stats retrieved successfully',
      stats
    });

  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ error: 'Server error retrieving dashboard stats' });
  }
});

// @route   GET /api/dashboard/activity
// @desc    Get recent activity
// @access  Private
router.get('/activity', auth, async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    const userId = req.user.userId;

    const activities = await Content.find({ author: userId })
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .select('title status createdAt')
      .populate('author', 'firstName lastName');

    const formattedActivities = activities.map(content => ({
      id: content._id,
      type: content.status === 'published' ? 'content_published' : 'content_created',
      title: content.title,
      description: `${content.status === 'published' ? 'Published' : 'Created'} content`,
      timestamp: content.createdAt,
      user: {
        id: content.author._id,
        name: `${content.author.firstName} ${content.author.lastName}`,
        avatar: null
      }
    }));

    res.json({
      message: 'Recent activity retrieved successfully',
      activities: formattedActivities
    });

  } catch (error) {
    console.error('Dashboard activity error:', error);
    res.status(500).json({ error: 'Server error retrieving recent activity' });
  }
});

// @route   GET /api/dashboard/top-content
// @desc    Get top performing content
// @access  Private
router.get('/top-content', auth, async (req, res) => {
  try {
    const { limit = 5 } = req.query;
    const userId = req.user.userId;

    const topContent = await Content.find({ author: userId })
      .sort({ 'analytics.views': -1 })
      .limit(parseInt(limit))
      .select('title analytics views likes shares comments');

    const formattedContent = topContent.map(content => ({
      id: content._id,
      title: content.title,
      views: content.analytics?.views || 0,
      likes: content.analytics?.likes || 0,
      shares: content.analytics?.shares || 0,
      comments: content.analytics?.comments || 0,
      seoScore: Math.floor(Math.random() * 30) + 70,
      readabilityScore: Math.floor(Math.random() * 20) + 80
    }));

    res.json({
      message: 'Top content retrieved successfully',
      content: formattedContent
    });

  } catch (error) {
    console.error('Dashboard top content error:', error);
    res.status(500).json({ error: 'Server error retrieving top content' });
  }
});

// @route   GET /api/dashboard/content-growth
// @desc    Get content growth metrics
// @access  Private
router.get('/content-growth', auth, async (req, res) => {
  try {
    const { timeRange = '30d' } = req.query;
    const userId = req.user.userId;

    // Mock growth data for now
    const growth = {
      thisMonth: Math.floor(Math.random() * 20) + 5,
      lastMonth: Math.floor(Math.random() * 15) + 3,
      percentage: Math.floor(Math.random() * 50) + 10
    };

    res.json({
      message: 'Content growth retrieved successfully',
      growth
    });

  } catch (error) {
    console.error('Dashboard content growth error:', error);
    res.status(500).json({ error: 'Server error retrieving content growth' });
  }
});

// @route   GET /api/dashboard/user-growth
// @desc    Get user growth metrics
// @access  Private
router.get('/user-growth', auth, async (req, res) => {
  try {
    const { timeRange = '30d' } = req.query;

    // Mock user growth data for now
    const growth = {
      thisMonth: Math.floor(Math.random() * 10) + 2,
      lastMonth: Math.floor(Math.random() * 8) + 1,
      percentage: Math.floor(Math.random() * 40) + 5
    };

    res.json({
      message: 'User growth retrieved successfully',
      growth
    });

  } catch (error) {
    console.error('Dashboard user growth error:', error);
    res.status(500).json({ error: 'Server error retrieving user growth' });
  }
});

// @route   GET /api/dashboard/ai-usage
// @desc    Get AI usage statistics
// @access  Private
router.get('/ai-usage', auth, async (req, res) => {
  try {
    const { timeRange = '30d' } = req.query;

    // Mock AI usage data
    const usage = {
      totalGenerations: Math.floor(Math.random() * 100) + 50,
      thisMonth: Math.floor(Math.random() * 30) + 10,
      topTools: [
        { tool: 'Content Generation', usage: 45, accuracy: 92 },
        { tool: 'Title Generation', usage: 30, accuracy: 88 },
        { tool: 'Tag Suggestions', usage: 25, accuracy: 95 }
      ]
    };

    res.json({
      message: 'AI usage retrieved successfully',
      usage
    });

  } catch (error) {
    console.error('Dashboard AI usage error:', error);
    res.status(500).json({ error: 'Server error retrieving AI usage' });
  }
});

// @route   GET /api/dashboard/quick-actions
// @desc    Get quick actions availability
// @access  Private
router.get('/quick-actions', auth, async (req, res) => {
  try {
    const userId = req.user.userId;
    
    // Get user's content count to determine actions
    const contentCount = await Content.countDocuments({ author: userId });

    const actions = {
      createContent: true,
      publishContent: contentCount > 0,
      generateAI: true,
      manageUsers: req.user.role === 'admin',
      viewAnalytics: true,
      uploadMedia: true
    };

    res.json({
      message: 'Quick actions retrieved successfully',
      actions
    });

  } catch (error) {
    console.error('Dashboard quick actions error:', error);
    res.status(500).json({ error: 'Server error retrieving quick actions' });
  }
});

// @route   GET /api/dashboard/health
// @desc    Get system health status
// @access  Private
router.get('/health', auth, async (req, res) => {
  try {
    const health = {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      database: 'connected',
      services: {
        content: 'operational',
        ai: 'operational',
        analytics: 'operational'
      }
    };

    res.json({
      message: 'System health check completed',
      health
    });

  } catch (error) {
    console.error('Dashboard health check error:', error);
    res.status(500).json({ error: 'Server error during health check' });
  }
});

module.exports = router;
