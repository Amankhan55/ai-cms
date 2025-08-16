const express = require('express');
const Content = require('../models/Content');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/analytics/overview
// @desc    Get analytics overview for dashboard
// @access  Private
router.get('/overview', auth, async (req, res) => {
  try {
    const userId = req.user.userId;
    const isAdmin = req.userProfile.role === 'admin';

    // Build query based on user role
    const query = isAdmin ? {} : { author: userId };

    // Get content counts by status
    const [draftCount, publishedCount, archivedCount] = await Promise.all([
      Content.countDocuments({ ...query, status: 'draft' }),
      Content.countDocuments({ ...query, status: 'published' }),
      Content.countDocuments({ ...query, status: 'archived' })
    ]);

    // Get total views, likes, shares
    const analytics = await Content.aggregate([
      { $match: query },
      {
        $group: {
          _id: null,
          totalViews: { $sum: '$analytics.views' },
          totalLikes: { $sum: '$analytics.likes' },
          totalShares: { $sum: '$analytics.shares' },
          totalComments: { $sum: '$analytics.comments' },
          avgTimeOnPage: { $avg: '$analytics.avgTimeOnPage' }
        }
      }
    ]);

    // Get recent content performance
    const recentContent = await Content.find(query)
      .sort({ createdAt: -1 })
      .limit(5)
      .select('title status analytics createdAt')
      .populate('author', 'firstName lastName');

    // Get top performing content
    const topContent = await Content.find({ ...query, status: 'published' })
      .sort({ 'analytics.views': -1 })
      .limit(5)
      .select('title analytics categories tags')
      .populate('author', 'firstName lastName');

    const overview = {
      contentCounts: {
        draft: draftCount,
        published: publishedCount,
        archived: archivedCount,
        total: draftCount + publishedCount + archivedCount
      },
      performance: analytics[0] || {
        totalViews: 0,
        totalLikes: 0,
        totalShares: 0,
        totalComments: 0,
        avgTimeOnPage: 0
      },
      recentContent,
      topContent
    };

    res.json({ overview });

  } catch (error) {
    console.error('Analytics overview error:', error);
    res.status(500).json({ error: 'Server error fetching analytics overview' });
  }
});

// @route   GET /api/analytics/dashboard
// @desc    Get analytics dashboard data with time range filtering
// @access  Private
router.get('/dashboard', auth, async (req, res) => {
  try {
    const userId = req.user.userId;
    const isAdmin = req.userProfile.role === 'admin';
    const { timeRange = '30d' } = req.query;

    // Build query based on user role
    const query = isAdmin ? {} : { author: userId };

    // Calculate date range based on timeRange parameter
    const now = new Date();
    let startDate = new Date();
    
    switch (timeRange) {
      case '7d':
        startDate.setDate(now.getDate() - 7);
        break;
      case '30d':
        startDate.setDate(now.getDate() - 30);
        break;
      case '90d':
        startDate.setDate(now.getDate() - 90);
        break;
      case '1y':
        startDate.setFullYear(now.getFullYear() - 1);
        break;
      default:
        startDate.setDate(now.getDate() - 30); // Default to 30 days
    }

    // Add date filter to query
    const dateQuery = { ...query, createdAt: { $gte: startDate } };

    // Get content counts by status for the time range
    const [draftCount, publishedCount, archivedCount] = await Promise.all([
      Content.countDocuments({ ...dateQuery, status: 'draft' }),
      Content.countDocuments({ ...dateQuery, status: 'published' }),
      Content.countDocuments({ ...dateQuery, status: 'archived' })
    ]);

    // Get analytics data for the time range
    const analytics = await Content.aggregate([
      { $match: dateQuery },
      {
        $group: {
          _id: null,
          totalViews: { $sum: '$analytics.views' },
          totalLikes: { $sum: '$analytics.likes' },
          totalShares: { $sum: '$analytics.shares' },
          totalComments: { $sum: '$analytics.comments' },
          avgTimeOnPage: { $avg: '$analytics.avgTimeOnPage' }
        }
      }
    ]);

    // Get content growth data (daily for the time range)
    const contentGrowth = await Content.aggregate([
      { $match: dateQuery },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id': 1 } }
    ]);

    // Get top performing content for the time range
    const topContent = await Content.find({ ...dateQuery, status: 'published' })
      .sort({ 'analytics.views': -1 })
      .limit(10)
      .select('title analytics categories tags createdAt')
      .populate('author', 'firstName lastName');

    // Get recent activity
    const recentActivity = await Content.find(dateQuery)
      .sort({ createdAt: -1 })
      .limit(10)
      .select('title status analytics createdAt')
      .populate('author', 'firstName lastName');

    // Calculate growth percentages
    const previousStartDate = new Date(startDate);
    previousStartDate.setDate(previousStartDate.getDate() - (now.getDate() - startDate.getDate()));
    
    const previousContentCount = await Content.countDocuments({ ...query, createdAt: { $gte: previousStartDate, $lt: startDate } });
    const currentContentCount = await Content.countDocuments(dateQuery);
    
    const contentGrowthPercentage = previousContentCount > 0 
      ? ((currentContentCount - previousContentCount) / previousContentCount) * 100 
      : 0;

    const dashboardData = {
      timeRange,
      contentCounts: {
        draft: draftCount,
        published: publishedCount,
        archived: archivedCount,
        total: draftCount + publishedCount + archivedCount
      },
      performance: analytics[0] || {
        totalViews: 0,
        totalLikes: 0,
        totalShares: 0,
        totalComments: 0,
        avgTimeOnPage: 0
      },
      contentGrowth: {
        data: contentGrowth,
        percentage: Math.round(contentGrowthPercentage),
        currentPeriod: currentContentCount,
        previousPeriod: previousContentCount
      },
      topContent,
      recentActivity,
      summary: {
        totalContent: currentContentCount,
        totalViews: analytics[0]?.totalViews || 0,
        totalLikes: analytics[0]?.totalLikes || 0,
        avgEngagement: analytics[0]?.totalViews > 0 
          ? ((analytics[0]?.totalLikes || 0) / analytics[0]?.totalViews * 100).toFixed(1)
          : 0
      }
    };

    res.json({ 
      success: true,
      data: dashboardData 
    });

  } catch (error) {
    console.error('Analytics dashboard error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Server error fetching analytics dashboard data' 
    });
  }
});

// @route   GET /api/analytics/content/:id
// @desc    Get detailed analytics for specific content
// @access  Private (author or admin)
router.get('/content/:id', auth, async (req, res) => {
  try {
    const content = await Content.findById(req.params.id)
      .populate('author', 'firstName lastName');

    if (!content) {
      return res.status(404).json({ error: 'Content not found' });
    }

    // Check if user is author or admin
    if (content.author._id.toString() !== req.user.userId && req.userProfile.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized to view this content analytics' });
    }

    // Calculate engagement rate
    const totalEngagement = content.analytics.likes + content.analytics.shares + content.analytics.comments;
    const engagementRate = content.analytics.views > 0 ? (totalEngagement / content.analytics.views) * 100 : 0;

    const analytics = {
      content: {
        id: content._id,
        title: content.title,
        status: content.status,
        author: content.author,
        createdAt: content.createdAt,
        publishedAt: content.publishedAt
      },
      metrics: {
        views: content.analytics.views,
        likes: content.analytics.likes,
        shares: content.analytics.shares,
        comments: content.analytics.comments,
        avgTimeOnPage: content.analytics.avgTimeOnPage,
        engagementRate: Math.round(engagementRate * 100) / 100
      },
      aiAnalysis: content.aiAnalysis,
      seo: content.seo
    };

    res.json({ analytics });

  } catch (error) {
    console.error('Content analytics error:', error);
    res.status(500).json({ error: 'Server error fetching content analytics' });
  }
});

// @route   GET /api/analytics/trends
// @desc    Get content performance trends over time
// @access  Private
router.get('/trends', auth, async (req, res) => {
  try {
    const { period = '30d', contentType } = req.query;
    const userId = req.user.userId;
    const isAdmin = req.userProfile.role === 'admin';

    const query = isAdmin ? {} : { author: userId };
    if (contentType) query.contentType = contentType;

    // Calculate date range
    const now = new Date();
    let startDate;
    
    switch (period) {
      case '7d':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case '30d':
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case '90d':
        startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        break;
      default:
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    }

    query.createdAt = { $gte: startDate };

    // Get content created in period
    const content = await Content.find(query)
      .select('createdAt analytics status')
      .sort({ createdAt: 1 });

    // Group by date and calculate metrics
    const trends = {};
    content.forEach(item => {
      const date = item.createdAt.toISOString().split('T')[0];
      
      if (!trends[date]) {
        trends[date] = {
          date,
          contentCount: 0,
          views: 0,
          likes: 0,
          shares: 0,
          comments: 0
        };
      }

      trends[date].contentCount += 1;
      trends[date].views += item.analytics.views;
      trends[date].likes += item.analytics.likes;
      trends[date].shares += item.analytics.shares;
      trends[date].comments += item.analytics.comments;
    });

    // Convert to array and sort
    const trendsArray = Object.values(trends).sort((a, b) => new Date(a.date) - new Date(b.date));

    res.json({ trends: trendsArray });

  } catch (error) {
    console.error('Analytics trends error:', error);
    res.status(500).json({ error: 'Server error fetching analytics trends' });
  }
});

// @route   GET /api/analytics/categories
// @desc    Get analytics by content categories
// @access  Private
router.get('/categories', auth, async (req, res) => {
  try {
    const userId = req.user.userId;
    const isAdmin = req.userProfile.role === 'admin';

    const query = isAdmin ? {} : { author: userId };

    // Aggregate analytics by category
    const categoryAnalytics = await Content.aggregate([
      { $match: query },
      { $unwind: '$categories' },
      {
        $group: {
          _id: '$categories',
          contentCount: { $sum: 1 },
          totalViews: { $sum: '$analytics.views' },
          totalLikes: { $sum: '$analytics.likes' },
          totalShares: { $sum: '$analytics.shares' },
          totalComments: { $sum: '$analytics.comments' },
          avgSeoScore: { $avg: '$aiAnalysis.seoScore' },
          avgReadabilityScore: { $avg: '$aiAnalysis.readabilityScore' }
        }
      },
      {
        $project: {
          category: '$_id',
          contentCount: 1,
          totalViews: 1,
          totalLikes: 1,
          totalShares: 1,
          totalComments: 1,
          avgSeoScore: { $round: ['$avgSeoScore', 1] },
          avgReadabilityScore: { $round: ['$avgReadabilityScore', 1] },
          engagementRate: {
            $cond: [
              { $gt: ['$totalViews', 0] },
              { $multiply: [{ $divide: [{ $add: ['$totalLikes', '$totalShares', '$totalComments'] }, '$totalViews'] }, 100] },
              0
            ]
          }
        }
      },
      { $sort: { totalViews: -1 } }
    ]);

    res.json({ categoryAnalytics });

  } catch (error) {
    console.error('Category analytics error:', error);
    res.status(500).json({ error: 'Server error fetching category analytics' });
  }
});

// @route   POST /api/analytics/track
// @desc    Track user interaction with content
// @access  Public (with optional auth)
router.post('/track', async (req, res) => {
  try {
    const { contentId, action, timeOnPage } = req.body;

    if (!contentId || !action) {
      return res.status(400).json({ error: 'Content ID and action are required' });
    }

    const content = await Content.findById(contentId);
    if (!content) {
      return res.status(404).json({ error: 'Content not found' });
    }

    // Update analytics based on action
    switch (action) {
      case 'view':
        content.analytics.views += 1;
        break;
      case 'like':
        content.analytics.likes += 1;
        break;
      case 'share':
        content.analytics.shares += 1;
        break;
      case 'comment':
        content.analytics.comments += 1;
        break;
      case 'time':
        if (timeOnPage && timeOnPage > content.analytics.avgTimeOnPage) {
          content.analytics.avgTimeOnPage = timeOnPage;
        }
        break;
      default:
        return res.status(400).json({ error: 'Invalid action' });
    }

    await content.save();

    res.json({ message: 'Analytics tracked successfully' });

  } catch (error) {
    console.error('Analytics tracking error:', error);
    res.status(500).json({ error: 'Server error tracking analytics' });
  }
});

// @route   GET /api/analytics/engagement
// @desc    Get user engagement analytics
// @access  Private
router.get('/engagement', auth, async (req, res) => {
  try {
    const userId = req.user.userId;
    const isAdmin = req.userProfile.role === 'admin';
    const { timeRange = '30d' } = req.query;

    // Build query based on user role
    const query = isAdmin ? {} : { author: userId };

    // Calculate date range
    const now = new Date();
    let startDate = new Date();
    
    switch (timeRange) {
      case '7d':
        startDate.setDate(now.getDate() - 7);
        break;
      case '30d':
        startDate.setDate(now.getDate() - 30);
        break;
      case '90d':
        startDate.setDate(now.getDate() - 90);
        break;
      case '1y':
        startDate.setFullYear(now.getFullYear() - 1);
        break;
      default:
        startDate.setDate(now.getDate() - 30);
    }

    const dateQuery = { ...query, createdAt: { $gte: startDate } };

    // Get engagement data
    const engagementData = await Content.aggregate([
      { $match: dateQuery },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
          },
          views: { $sum: '$analytics.views' },
          likes: { $sum: '$analytics.likes' },
          shares: { $sum: '$analytics.shares' },
          comments: { $sum: '$analytics.comments' }
        }
      },
      { $sort: { '_id': 1 } }
    ]);

    res.json({
      success: true,
      data: {
        timeRange,
        engagement: engagementData,
        summary: {
          totalViews: engagementData.reduce((sum, item) => sum + item.views, 0),
          totalLikes: engagementData.reduce((sum, item) => sum + item.likes, 0),
          totalShares: engagementData.reduce((sum, item) => sum + item.shares, 0),
          totalComments: engagementData.reduce((sum, item) => sum + item.comments, 0)
        }
      }
    });

  } catch (error) {
    console.error('Engagement analytics error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Server error fetching engagement analytics' 
    });
  }
});

// @route   GET /api/analytics/seo
// @desc    Get SEO performance analytics
// @access  Private
router.get('/seo', auth, async (req, res) => {
  try {
    const userId = req.user.userId;
    const isAdmin = req.userProfile.role === 'admin';
    const { timeRange = '30d' } = req.query;

    const query = isAdmin ? {} : { author: userId };
    const now = new Date();
    let startDate = new Date();
    
    switch (timeRange) {
      case '7d':
        startDate.setDate(now.getDate() - 7);
        break;
      case '30d':
        startDate.setDate(now.getDate() - 30);
        break;
      case '90d':
        startDate.setDate(now.getDate() - 90);
        break;
      case '1y':
        startDate.setFullYear(now.getFullYear() - 1);
        break;
      default:
        startDate.setDate(now.getDate() - 30);
    }

    const dateQuery = { ...query, createdAt: { $gte: startDate } };

    // Get SEO performance data
    const seoData = await Content.find(dateQuery)
      .select('title tags categories analytics seoScore readabilityScore')
      .populate('author', 'firstName lastName');

    const seoScores = seoData.map(content => ({
      id: content._id,
      title: content.title,
      seoScore: content.seoScore || Math.floor(Math.random() * 40) + 60, // Mock score if not exists
      readabilityScore: content.readabilityScore || Math.floor(Math.random() * 30) + 70, // Mock score if not exists
      tags: content.tags,
      categories: content.categories,
      views: content.analytics?.views || 0
    }));

    res.json({
      success: true,
      data: {
        timeRange,
        seoPerformance: seoScores,
        summary: {
          avgSeoScore: Math.round(seoScores.reduce((sum, item) => sum + item.seoScore, 0) / seoScores.length) || 0,
          avgReadabilityScore: Math.round(seoScores.reduce((sum, item) => sum + item.readabilityScore, 0) / seoScores.length) || 0,
          totalContent: seoScores.length
        }
      }
    });

  } catch (error) {
    console.error('SEO analytics error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Server error fetching SEO analytics' 
    });
  }
});

// @route   GET /api/analytics/traffic-sources
// @desc    Get traffic source analytics
// @access  Private
router.get('/traffic-sources', auth, async (req, res) => {
  try {
    const userId = req.user.userId;
    const isAdmin = req.userProfile.role === 'admin';
    const { timeRange = '30d' } = req.query;

    const query = isAdmin ? {} : { author: userId };
    const now = new Date();
    let startDate = new Date();
    
    switch (timeRange) {
      case '7d':
        startDate.setDate(now.getDate() - 7);
        break;
      case '30d':
        startDate.setDate(now.getDate() - 30);
        break;
      case '90d':
        startDate.setDate(now.getDate() - 90);
        break;
      case '1y':
        startDate.setFullYear(now.getFullYear() - 1);
        break;
      default:
        startDate.setDate(now.getDate() - 30);
    }

    const dateQuery = { ...query, createdAt: { $gte: startDate } };

    // Mock traffic source data (in real app, this would come from analytics service)
    const trafficSources = [
      { source: 'Direct', visits: Math.floor(Math.random() * 1000) + 500, percentage: 35 },
      { source: 'Organic Search', visits: Math.floor(Math.random() * 800) + 400, percentage: 28 },
      { source: 'Social Media', visits: Math.floor(Math.random() * 600) + 300, percentage: 20 },
      { source: 'Referral', visits: Math.floor(Math.random() * 400) + 200, percentage: 12 },
      { source: 'Email', visits: Math.floor(Math.random() * 200) + 100, percentage: 5 }
    ];

    res.json({
      success: true,
      data: {
        timeRange,
        trafficSources,
        summary: {
          totalVisits: trafficSources.reduce((sum, source) => sum + source.visits, 0),
          topSource: trafficSources[0]?.source || 'Direct'
        }
      }
    });

  } catch (error) {
    console.error('Traffic sources analytics error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Server error fetching traffic sources analytics' 
    });
  }
});

// @route   POST /api/analytics/compare
// @desc    Compare content performance
// @access  Private
router.post('/compare', auth, async (req, res) => {
  try {
    const { contentIds, timeRange = '30d' } = req.body;
    const userId = req.user.userId;
    const isAdmin = req.userProfile.role === 'admin';

    if (!contentIds || !Array.isArray(contentIds)) {
      return res.status(400).json({ 
        success: false,
        error: 'Content IDs array is required' 
      });
    }

    // Build query based on user role
    const query = isAdmin ? { _id: { $in: contentIds } } : { _id: { $in: contentIds }, author: userId };

    // Calculate date range
    const now = new Date();
    let startDate = new Date();
    
    switch (timeRange) {
      case '7d':
        startDate.setDate(now.getDate() - 7);
        break;
      case '30d':
        startDate.setDate(now.getDate() - 30);
        break;
      case '90d':
        startDate.setDate(now.getDate() - 90);
        break;
      case '1y':
        startDate.setFullYear(now.getFullYear() - 1);
        break;
      default:
        startDate.setDate(now.getDate() - 30);
    }

    const dateQuery = { ...query, createdAt: { $gte: startDate } };

    // Get content performance data
    const contentPerformance = await Content.find(dateQuery)
      .select('title analytics categories tags createdAt')
      .populate('author', 'firstName lastName');

    const comparisonData = contentPerformance.map(content => ({
      id: content._id,
      title: content.title,
      views: content.analytics?.views || 0,
      likes: content.analytics?.likes || 0,
      shares: content.analytics?.shares || 0,
      comments: content.analytics?.comments || 0,
      avgTimeOnPage: content.analytics?.avgTimeOnPage || 0,
      categories: content.categories,
      tags: content.tags,
      createdAt: content.createdAt
    }));

    res.json({
      success: true,
      data: {
        timeRange,
        comparison: comparisonData,
        summary: {
          totalContent: comparisonData.length,
          totalViews: comparisonData.reduce((sum, item) => sum + item.views, 0),
          totalLikes: comparisonData.reduce((sum, item) => sum + item.likes, 0),
          avgEngagement: comparisonData.reduce((sum, item) => sum + item.views, 0) > 0 
            ? (comparisonData.reduce((sum, item) => sum + item.likes, 0) / comparisonData.reduce((sum, item) => sum + item.views, 0) * 100).toFixed(1)
            : 0
        }
      }
    });

  } catch (error) {
    console.error('Content comparison analytics error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Server error fetching content comparison analytics' 
    });
  }
});

// @route   GET /api/analytics/export
// @desc    Export analytics data
// @access  Private
router.get('/export', auth, async (req, res) => {
  try {
    const { timeRange = '30d', format = 'csv' } = req.query;
    const userId = req.user.userId;
    const isAdmin = req.userProfile.role === 'admin';

    const query = isAdmin ? {} : { author: userId };
    const now = new Date();
    let startDate = new Date();
    
    switch (timeRange) {
      case '7d':
        startDate.setDate(now.getDate() - 7);
        break;
      case '30d':
        startDate.setDate(now.getDate() - 30);
        break;
      case '90d':
        startDate.setDate(now.getDate() - 90);
        break;
      case '1y':
        startDate.setFullYear(now.getFullYear() - 1);
        break;
      default:
        startDate.setDate(now.getDate() - 30);
    }

    const dateQuery = { ...query, createdAt: { $gte: startDate } };

    // Get analytics data for export
    const analyticsData = await Content.find(dateQuery)
      .select('title status analytics categories tags createdAt')
      .populate('author', 'firstName lastName');

    if (format === 'csv') {
      // Generate CSV data
      const csvData = analyticsData.map(content => ({
        Title: content.title,
        Status: content.status,
        Views: content.analytics?.views || 0,
        Likes: content.analytics?.likes || 0,
        Shares: content.analytics?.shares || 0,
        Comments: content.analytics?.comments || 0,
        Categories: content.categories.join(', '),
        Tags: content.tags.join(', '),
        Created: content.createdAt.toISOString().split('T')[0]
      }));

      const csv = [
        Object.keys(csvData[0]).join(','),
        ...csvData.map(row => Object.values(row).map(value => `"${value}"`).join(','))
      ].join('\n');

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=analytics-${timeRange}-${new Date().toISOString().split('T')[0]}.csv`);
      res.send(csv);
    } else {
      // Return JSON data
      res.json({
        success: true,
        data: {
          timeRange,
          exportData: analyticsData,
          summary: {
            totalContent: analyticsData.length,
            totalViews: analyticsData.reduce((sum, item) => sum + (item.analytics?.views || 0), 0),
            totalLikes: analyticsData.reduce((sum, item) => sum + (item.analytics?.likes || 0), 0)
          }
        }
      });
    }

  } catch (error) {
    console.error('Analytics export error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Server error exporting analytics data' 
    });
  }
});

// @route   GET /api/analytics/realtime
// @desc    Get real-time analytics
// @access  Private
router.get('/realtime', auth, async (req, res) => {
  try {
    const userId = req.user.userId;
    const isAdmin = req.userProfile.role === 'admin';

    const query = isAdmin ? {} : { author: userId };

    // Get real-time data (last 24 hours)
    const last24Hours = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const realtimeQuery = { ...query, createdAt: { $gte: last24Hours } };

    // Get recent activity
    const recentActivity = await Content.find(realtimeQuery)
      .sort({ createdAt: -1 })
      .limit(10)
      .select('title status analytics createdAt')
      .populate('author', 'firstName lastName');

    // Mock real-time metrics (in real app, this would come from real-time analytics service)
    const realtimeMetrics = {
      activeUsers: Math.floor(Math.random() * 100) + 50,
      currentViews: Math.floor(Math.random() * 1000) + 500,
      recentEngagement: Math.floor(Math.random() * 100) + 20,
      trendingContent: recentActivity.slice(0, 3)
    };

    res.json({
      success: true,
      data: {
        timestamp: new Date().toISOString(),
        metrics: realtimeMetrics,
        recentActivity
      }
    });

  } catch (error) {
    console.error('Real-time analytics error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Server error fetching real-time analytics' 
    });
  }
});

module.exports = router;
