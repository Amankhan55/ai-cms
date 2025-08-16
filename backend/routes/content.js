const express = require('express');
const Content = require('../models/Content');
const { auth, authorize } = require('../middleware/auth');
const { validateContent } = require('../middleware/validation');

const router = express.Router();

// @route   GET /api/content
// @desc    Get all content with pagination and filters
// @access  Public
router.get('/', async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      status = 'published',
      contentType,
      category,
      tag,
      search,
      sortBy = 'publishedAt',
      sortOrder = 'desc'
    } = req.query;

    // Build query
    const query = {};
    if (status) query.status = status;
    if (contentType) query.contentType = contentType;
    if (category) query.categories = category;
    if (tag) query.tags = tag;
    if (search) {
      query.$text = { $search: search };
    }

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Execute query with pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const [content, total] = await Promise.all([
      Content.find(query)
        .populate('author', 'firstName lastName')
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit))
        .select('-aiAnalysis'),
      Content.countDocuments(query)
    ]);

    const totalPages = Math.ceil(total / parseInt(limit));

    res.json({
      content,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        totalItems: total,
        itemsPerPage: parseInt(limit)
      }
    });

  } catch (error) {
    console.error('Content fetch error:', error);
    res.status(500).json({ error: 'Server error fetching content' });
  }
});

// @route   GET /api/content/:id
// @desc    Get single content by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const content = await Content.findById(req.params.id)
      .populate('author', 'firstName lastName email');

    if (!content) {
      return res.status(404).json({ error: 'Content not found' });
    }

    // Increment view count for published content
    if (content.status === 'published') {
      content.analytics.views += 1;
      await content.save();
    }

    res.json({ content });
  } catch (error) {
    console.error('Single content fetch error:', error);
    res.status(500).json({ error: 'Server error fetching content' });
  }
});

// @route   POST /api/content
// @desc    Create new content
// @access  Private
router.post('/', auth, validateContent, async (req, res) => {
  try {
    console.log('Content creation request:', {
      body: req.body,
      user: req.user
    });

    const contentData = {
      ...req.body,
      author: req.user.userId
    };

    console.log('Content data before creation:', contentData);

    const content = new Content(contentData);
    
    // Log the content object before saving
    console.log('Content object before save:', {
      title: content.title,
      slug: content.slug,
      hasSlug: !!content.slug
    });

    await content.save();

    console.log('Content saved successfully:', {
      id: content._id,
      title: content.title,
      slug: content.slug
    });

    const populatedContent = await Content.findById(content._id)
      .populate('author', 'firstName lastName');

    res.status(201).json({
      message: 'Content created successfully',
      content: populatedContent
    });

  } catch (error) {
    console.error('Content creation error:', error);
    
    // Provide more detailed error information
    if (error.name === 'ValidationError') {
      const validationErrors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({ 
        error: 'Content validation failed',
        details: validationErrors
      });
    }
    
    res.status(500).json({ error: 'Server error creating content' });
  }
});

// @route   PUT /api/content/:id
// @desc    Update content
// @access  Private (author or admin)
router.put('/:id', auth, validateContent, async (req, res) => {
  try {
    const content = await Content.findById(req.params.id);
    
    if (!content) {
      return res.status(404).json({ error: 'Content not found' });
    }

    // Check if user is author or admin
    if (content.author.toString() !== req.user.userId && req.userProfile.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized to update this content' });
    }

    const updatedContent = await Content.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('author', 'firstName lastName');

    res.json({
      message: 'Content updated successfully',
      content: updatedContent
    });

  } catch (error) {
    console.error('Content update error:', error);
    res.status(500).json({ error: 'Server error updating content' });
  }
});

// @route   DELETE /api/content/:id
// @desc    Delete content
// @access  Private (author or admin)
router.delete('/:id', auth, async (req, res) => {
  try {
    const content = await Content.findById(req.params.id);
    
    if (!content) {
      return res.status(404).json({ error: 'Content not found' });
    }

    // Check if user is author or admin
    if (content.author.toString() !== req.user.userId && req.userProfile.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized to delete this content' });
    }

    await Content.findByIdAndDelete(req.params.id);

    res.json({ message: 'Content deleted successfully' });

  } catch (error) {
    console.error('Content deletion error:', error);
    res.status(500).json({ error: 'Server error deleting content' });
  }
});

// @route   GET /api/content/user/me
// @desc    Get current user's content
// @access  Private
router.get('/user/me', auth, async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    
    const query = { author: req.user.userId };
    if (status) query.status = status;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const [content, total] = await Promise.all([
      Content.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Content.countDocuments(query)
    ]);

    const totalPages = Math.ceil(total / parseInt(limit));

    res.json({
      content,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        totalItems: total,
        itemsPerPage: parseInt(limit)
      }
    });

  } catch (error) {
    console.error('User content fetch error:', error);
    res.status(500).json({ error: 'Server error fetching user content' });
  }
});

// @route   PATCH /api/content/:id/status
// @desc    Update content status
// @access  Private (author or admin)
router.patch('/:id/status', auth, async (req, res) => {
  try {
    const { status } = req.body;
    
    if (!['draft', 'published', 'archived'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status value' });
    }

    const content = await Content.findById(req.params.id);
    
    if (!content) {
      return res.status(404).json({ error: 'Content not found' });
    }

    // Check if user is author or admin
    if (content.author.toString() !== req.user.userId && req.userProfile.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized to update this content' });
    }

    content.status = status;
    if (status === 'published' && !content.publishedAt) {
      content.publishedAt = new Date();
    }
    
    await content.save();

    res.json({
      message: 'Content status updated successfully',
      content
    });

  } catch (error) {
    console.error('Status update error:', error);
    res.status(500).json({ error: 'Server error updating status' });
  }
});

// @route   GET /api/content/stats/overview
// @desc    Get content statistics overview
// @access  Private
router.get('/stats/overview', auth, async (req, res) => {
  try {
    const userId = req.user.userId;
    const isAdmin = req.userProfile.role === 'admin';

    // Build query based on user role
    const query = isAdmin ? {} : { author: userId };

    // Get content counts by status
    const [draftCount, publishedCount, archivedCount, totalCount] = await Promise.all([
      Content.countDocuments({ ...query, status: 'draft' }),
      Content.countDocuments({ ...query, status: 'published' }),
      Content.countDocuments({ ...query, status: 'archived' }),
      Content.countDocuments(query)
    ]);

    // Get analytics totals
    const analytics = await Content.aggregate([
      { $match: query },
      {
        $group: {
          _id: null,
          totalViews: { $sum: '$analytics.views' },
          totalLikes: { $sum: '$analytics.likes' },
          totalShares: { $sum: '$analytics.shares' },
          totalComments: { $sum: '$analytics.comments' }
        }
      }
    ]);

    const stats = {
      contentCounts: {
        draft: draftCount,
        published: publishedCount,
        archived: archivedCount,
        total: totalCount
      },
      analytics: analytics[0] || {
        totalViews: 0,
        totalLikes: 0,
        totalShares: 0,
        totalComments: 0
      }
    };

    res.json({ success: true, data: stats });

  } catch (error) {
    console.error('Content stats error:', error);
    res.status(500).json({ error: 'Server error fetching content statistics' });
  }
});

// @route   GET /api/content/categories
// @desc    Get all available content categories
// @access  Public
router.get('/categories', async (req, res) => {
  try {
    // Get all unique categories from the categories array field
    const categories = await Content.aggregate([
      { $unwind: '$categories' },
      { $group: { _id: '$categories' } },
      { $sort: { _id: 1 } }
    ]);
    
    const categoryList = categories.map(cat => cat._id);
    res.json({ success: true, data: categoryList });
  } catch (error) {
    console.error('Categories fetch error:', error);
    res.status(500).json({ error: 'Server error fetching categories' });
  }
});

// @route   GET /api/content/tags
// @desc    Get all available content tags
// @access  Public
router.get('/tags', async (req, res) => {
  try {
    // Get all unique tags from the tags array field
    const tags = await Content.aggregate([
      { $unwind: '$tags' },
      { $group: { _id: '$tags' } },
      { $sort: { _id: 1 } }
    ]);
    
    const tagList = tags.map(tag => tag._id);
    res.json({ success: true, data: tagList });
  } catch (error) {
    console.error('Tags fetch error:', error);
    res.status(500).json({ error: 'Server error fetching tags' });
  }
});

// @route   POST /api/content/:id/duplicate
// @desc    Duplicate existing content
// @access  Private (author or admin)
router.post('/:id/duplicate', auth, async (req, res) => {
  try {
    const content = await Content.findById(req.params.id);
    
    if (!content) {
      return res.status(404).json({ error: 'Content not found' });
    }

    // Check if user is author or admin
    if (content.author.toString() !== req.user.userId && req.userProfile.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized to duplicate this content' });
    }

    // Create duplicate content
    const duplicateContent = new Content({
      title: `${content.title} (Copy)`,
      content: content.content,
      excerpt: content.excerpt,
      author: req.user.userId,
      status: 'draft',
      contentType: content.contentType,
      categories: content.categories,
      tags: content.tags,
      featuredImage: content.featuredImage,
      seo: content.seo,
      allowComments: content.allowComments
    });

    await duplicateContent.save();

    res.json({
      message: 'Content duplicated successfully',
      content: duplicateContent
    });

  } catch (error) {
    console.error('Content duplication error:', error);
    res.status(500).json({ error: 'Server error duplicating content' });
  }
});

// @route   POST /api/content/bulk-actions
// @desc    Perform bulk actions on content
// @access  Private (admin only)
router.post('/bulk-actions', auth, authorize('admin'), async (req, res) => {
  try {
    const { action, contentIds, data } = req.body;
    
    if (!action || !contentIds || !Array.isArray(contentIds)) {
      return res.status(400).json({ error: 'Invalid request parameters' });
    }

    let result;
    
    switch (action) {
      case 'delete':
        result = await Content.deleteMany({ _id: { $in: contentIds } });
        break;
      case 'update-status':
        if (!data?.status) {
          return res.status(400).json({ error: 'Status is required for update-status action' });
        }
        result = await Content.updateMany(
          { _id: { $in: contentIds } },
          { $set: { status: data.status } }
        );
        break;
      case 'update-category':
        if (!data?.category) {
          return res.status(400).json({ error: 'Category is required for update-category action' });
        }
        result = await Content.updateMany(
          { _id: { $in: contentIds } },
          { $set: { categories: [data.category] } }
        );
        break;
      default:
        return res.status(400).json({ error: 'Invalid action specified' });
    }

    res.json({
      message: `Bulk action '${action}' completed successfully`,
      affectedCount: result.modifiedCount || result.deletedCount
    });

  } catch (error) {
    console.error('Bulk actions error:', error);
    res.status(500).json({ error: 'Server error performing bulk actions' });
  }
});

// @route   GET /api/content/export
// @desc    Export content data
// @access  Private
router.get('/export', auth, async (req, res) => {
  try {
    const { format = 'json', status, category } = req.query;
    const userId = req.user.userId;
    const isAdmin = req.userProfile.role === 'admin';

    // Build query based on user role
    const query = isAdmin ? {} : { author: userId };
    if (status) query.status = status;
    if (category) query.categories = category;

    const content = await Content.find(query)
      .populate('author', 'firstName lastName email')
      .select('-aiAnalysis')
      .sort({ createdAt: -1 });

    if (format === 'csv') {
      // Generate CSV data
      const csvData = content.map(item => ({
        Title: item.title,
        Status: item.status,
        Author: item.author ? `${item.author.firstName} ${item.author.lastName}` : 'Unknown',
        Categories: item.categories.join(', '),
        Tags: item.tags.join(', '),
        Views: item.analytics?.views || 0,
        Likes: item.analytics?.likes || 0,
        Created: item.createdAt.toISOString().split('T')[0],
        Updated: item.updatedAt.toISOString().split('T')[0]
      }));

      const csv = [
        Object.keys(csvData[0]).join(','),
        ...csvData.map(row => Object.values(row).map(value => `"${value}"`).join(','))
      ].join('\n');

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=content-export-${new Date().toISOString().split('T')[0]}.csv`);
      res.send(csv);
    } else {
      // Return JSON data
      res.json({
        success: true,
        data: {
          content,
          summary: {
            totalContent: content.length,
            byStatus: content.reduce((acc, item) => {
              acc[item.status] = (acc[item.status] || 0) + 1;
              return acc;
            }, {})
          }
        }
      });
    }

  } catch (error) {
    console.error('Content export error:', error);
    res.status(500).json({ error: 'Server error exporting content' });
  }
});

module.exports = router;
