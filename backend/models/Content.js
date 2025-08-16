const mongoose = require('mongoose');

const contentSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  slug: {
    type: String,
    required: [true, 'Slug is required'],
    unique: true,
    lowercase: true,
    trim: true
  },
  content: {
    type: String,
    required: [true, 'Content is required']
  },
  excerpt: {
    type: String,
    maxlength: [500, 'Excerpt cannot exceed 500 characters']
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Author is required']
  },
  status: {
    type: String,
    enum: ['draft', 'published', 'archived'],
    default: 'draft'
  },
  contentType: {
    type: String,
    enum: ['article', 'blog', 'page', 'news'],
    default: 'article'
  },
  categories: [{
    type: String,
    trim: true
  }],
  tags: [{
    type: String,
    trim: true
  }],
  featuredImage: {
    url: String,
    alt: String,
    caption: String
  },
  seo: {
    metaTitle: {
      type: String,
      maxlength: [60, 'Meta title cannot exceed 60 characters']
    },
    metaDescription: {
      type: String,
      maxlength: [160, 'Meta description cannot exceed 160 characters']
    },
    keywords: [String],
    canonicalUrl: String,
    ogImage: String
  },
  aiAnalysis: {
    seoScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },
    readabilityScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },
    keywordDensity: [{
      keyword: String,
      density: Number,
      count: Number
    }],
    suggestions: [String]
  },
  analytics: {
    views: { type: Number, default: 0 },
    likes: { type: Number, default: 0 },
    shares: { type: Number, default: 0 },
    comments: { type: Number, default: 0 },
    avgTimeOnPage: { type: Number, default: 0 }
  },
  publishedAt: {
    type: Date,
    default: null
  },
  scheduledFor: {
    type: Date,
    default: null
  },
  isFeatured: {
    type: Boolean,
    default: false
  },
  allowComments: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Generate slug from title - use pre-validate to ensure it runs before validation
contentSchema.pre('validate', function(next) {
  // Always generate slug if title exists and slug is missing or title has changed
  if (this.title && (!this.slug || this.isModified('title'))) {
    this.slug = this.title
      .toLowerCase()
      .replace(/[^a-z0-9 -]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim('-');
    
    // Ensure slug is not empty
    if (!this.slug) {
      this.slug = 'untitled-' + Date.now();
    }
  }
  
  next();
});

// Update publishedAt when status changes to published
contentSchema.pre('save', function(next) {
  if (this.isModified('status') && this.status === 'published' && !this.publishedAt) {
    this.publishedAt = new Date();
  }
  next();
});

// Virtual for reading time (estimated)
contentSchema.virtual('readingTime').get(function() {
  const wordsPerMinute = 200;
  const wordCount = this.content.split(/\s+/).length;
  return Math.ceil(wordCount / wordsPerMinute);
});

// Index for search optimization
contentSchema.index({ 
  title: 'text', 
  content: 'text', 
  categories: 'text', 
  tags: 'text' 
});

// Index for common queries
contentSchema.index({ status: 1, publishedAt: -1 });
contentSchema.index({ author: 1, createdAt: -1 });

module.exports = mongoose.model('Content', contentSchema);
