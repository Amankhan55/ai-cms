const express = require('express');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/settings/system
// @desc    Get system settings
// @access  Private (Admin only)
router.get('/system', auth, authorize('admin'), async (req, res) => {
  try {
    // Mock system settings for now
    const systemSettings = {
      general: {
        siteName: 'AI-CMS',
        siteDescription: 'AI-Powered Content Management System',
        siteUrl: 'http://localhost:3000',
        adminEmail: 'admin@ai-cms.com',
        timezone: 'UTC',
        dateFormat: 'MM/DD/YYYY',
        timeFormat: '12h',
        language: 'en',
        maintenanceMode: false,
        maintenanceMessage: ''
      },
      content: {
        defaultStatus: 'draft',
        allowComments: true,
        moderateComments: true,
        autoSaveInterval: 30000,
        maxFileSize: 10485760, // 10MB
        allowedFileTypes: ['jpg', 'jpeg', 'png', 'gif', 'pdf', 'doc', 'docx'],
        seoEnabled: true,
        socialSharing: true
      },
      user: {
        allowRegistration: true,
        emailVerification: true,
        defaultRole: 'user',
        maxLoginAttempts: 5,
        sessionTimeout: 3600000, // 1 hour
        passwordPolicy: {
          minLength: 8,
          requireUppercase: true,
          requireLowercase: true,
          requireNumbers: true,
          requireSpecialChars: true
        }
      },
      email: {
        provider: 'smtp',
        smtp: {
          host: 'smtp.gmail.com',
          port: 587,
          secure: false,
          username: 'noreply@ai-cms.com',
          password: '********'
        }
      },
      ai: {
        openaiApiKey: '********',
        model: 'gpt-4',
        maxTokens: 2000,
        temperature: 0.7,
        enabled: true
      },
      analytics: {
        googleAnalytics: '',
        enableTracking: true,
        privacyCompliance: true
      }
    };

    res.json({
      message: 'System settings retrieved successfully',
      settings: systemSettings
    });

  } catch (error) {
    console.error('System settings retrieval error:', error);
    res.status(500).json({ error: 'Server error retrieving system settings' });
  }
});

// @route   PUT /api/settings/system
// @desc    Update system settings
// @access  Private (Admin only)
router.put('/system', auth, authorize('admin'), async (req, res) => {
  try {
    const updatedSettings = req.body;

    // In a real application, you would save these to a database
    // For now, we'll just return success
    console.log('System settings updated:', updatedSettings);

    res.json({
      message: 'System settings updated successfully',
      settings: updatedSettings
    });

  } catch (error) {
    console.error('System settings update error:', error);
    res.status(500).json({ error: 'Server error updating system settings' });
  }
});

// @route   GET /api/settings/user
// @desc    Get user settings
// @access  Private
router.get('/user', auth, async (req, res) => {
  try {
    // Mock user settings for now - matching frontend expected format EXACTLY
    const userSettings = {
      // General settings - matching frontend setting IDs and values exactly
      theme: 'Light',
      language: 'English',
      timezone: 'UTC',
      dateFormat: 'MM/DD/YYYY',
      timeFormat: '12h',
      
      // Content settings - matching frontend setting IDs and values exactly
      autoSave: true,
      autoSaveInterval: '30',
      defaultStatus: 'draft',
      allowComments: true,
      moderateComments: true,
      seoEnabled: true,
      
      // AI settings - matching frontend setting IDs and values exactly
      ai_enabled: true,
      ai_model: 'GPT-4',
      ai_accuracy: '85%',
      ai_rateLimit: '1000',
      ai_costTracking: true,
      
      // Notification settings - matching frontend setting IDs and values exactly
      email_notifications: true,
      push_notifications: false,
      sms_notifications: false,
      content_updates: true,
      system_updates: true,
      marketing: false,
      notification_frequency: 'Daily',
      
      // Security settings - matching frontend setting IDs and values exactly
      two_factor: false,
      session_timeout: '30 minutes',
      login_notifications: true,
      password_policy: true,
      max_login_attempts: '5',
      
      // Backup settings - matching frontend setting IDs and values exactly
      auto_backup: true,
      backup_frequency: 'daily',
      backup_retention: '30',
      include_files: true,
      include_database: true,
      compression: true
    };

    console.log('Sending user settings to frontend:', userSettings);

    res.json({
      message: 'User settings retrieved successfully',
      settings: userSettings
    });

  } catch (error) {
    console.error('User settings retrieval error:', error);
    res.status(500).json({ error: 'Server error retrieving user settings' });
  }
});

// @route   PUT /api/settings/user
// @desc    Update user settings
// @access  Private
router.put('/user', auth, async (req, res) => {
  try {
    const updatedSettings = req.body;

    // In a real application, you would save these to the user's profile
    // For now, we'll just return success
    console.log('User settings updated:', updatedSettings);

    res.json({
      message: 'User settings updated successfully',
      settings: updatedSettings
    });

  } catch (error) {
    console.error('User settings update error:', error);
    res.status(500).json({ error: 'Server error updating user settings' });
  }
});

// @route   GET /api/settings/ai
// @desc    Get AI settings
// @access  Private (Admin/Editor only)
router.get('/ai', auth, authorize('admin', 'editor'), async (req, res) => {
  try {
    const aiSettings = {
      openaiApiKey: '********',
      model: 'gpt-4',
      maxTokens: 2000,
      temperature: 0.7,
      enabled: true,
      rateLimit: {
        requestsPerMinute: 60,
        requestsPerHour: 1000
      },
      features: {
        contentGeneration: true,
        titleGeneration: true,
        tagSuggestions: true,
        contentAnalysis: true,
        seoOptimization: true
      }
    };

    res.json({
      message: 'AI settings retrieved successfully',
      settings: aiSettings
    });

  } catch (error) {
    console.error('AI settings retrieval error:', error);
    res.status(500).json({ error: 'Server error retrieving AI settings' });
  }
});

// @route   PUT /api/settings/ai
// @desc    Update AI settings
// @access  Private (Admin/Editor only)
router.put('/ai', auth, authorize('admin', 'editor'), async (req, res) => {
  try {
    const updatedSettings = req.body;

    // In a real application, you would save these to a database
    // For now, we'll just return success
    console.log('AI settings updated:', updatedSettings);

    res.json({
      message: 'AI settings updated successfully',
      settings: updatedSettings
    });

  } catch (error) {
    console.error('AI settings update error:', error);
    res.status(500).json({ error: 'Server error updating AI settings' });
  }
});

// @route   GET /api/settings/email
// @desc    Get email settings
// @access  Private (Admin only)
router.get('/email', auth, authorize('admin'), async (req, res) => {
  try {
    const emailSettings = {
      provider: 'smtp',
      smtp: {
        host: 'smtp.gmail.com',
        port: 587,
        secure: false,
        username: 'noreply@ai-cms.com',
        password: '********'
      },
      templates: {
        welcome: true,
        passwordReset: true,
        contentPublished: true,
        systemNotification: true
      },
      fromAddress: 'noreply@ai-cms.com',
      replyToAddress: 'support@ai-cms.com'
    };

    res.json({
      message: 'Email settings retrieved successfully',
      settings: emailSettings
    });

  } catch (error) {
    console.error('Email settings retrieval error:', error);
    res.status(500).json({ error: 'Server error retrieving email settings' });
  }
});

// @route   PUT /api/settings/email
// @desc    Update email settings
// @access  Private (Admin only)
router.put('/email', auth, authorize('admin'), async (req, res) => {
  try {
    const updatedSettings = req.body;

    // In a real application, you would save these to a database
    // For now, we'll just return success
    console.log('Email settings updated:', updatedSettings);

    res.json({
      message: 'Email settings updated successfully',
      settings: updatedSettings
    });

  } catch (error) {
    console.error('Email settings update error:', error);
    res.status(500).json({ error: 'Server error updating email settings' });
  }
});

// @route   POST /api/settings/test-email
// @desc    Test email configuration
// @access  Private (Admin only)
router.post('/test-email', auth, authorize('admin'), async (req, res) => {
  try {
    const { email } = req.body;

    // Mock email test for now
    console.log('Testing email configuration to:', email);

    res.json({
      message: 'Test email sent successfully',
      details: 'Email configuration is working properly'
    });

  } catch (error) {
    console.error('Email test error:', error);
    res.status(500).json({ error: 'Server error testing email configuration' });
  }
});

// @route   GET /api/settings/backup
// @desc    Get backup settings
// @access  Private (Admin only)
router.get('/backup', auth, authorize('admin'), async (req, res) => {
  try {
    const backupSettings = {
      autoBackup: true,
      backupFrequency: 'daily',
      backupTime: '02:00',
      retentionDays: 30,
      includeFiles: true,
      includeDatabase: true,
      compression: true,
      storage: {
        type: 'local',
        path: './backups'
      }
    };

    res.json({
      message: 'Backup settings retrieved successfully',
      settings: backupSettings
    });

  } catch (error) {
    console.error('Backup settings retrieval error:', error);
    res.status(500).json({ error: 'Server error retrieving backup settings' });
  }
});

// @route   POST /api/settings/backup/now
// @desc    Create manual backup
// @access  Private (Admin only)
router.post('/backup/now', auth, authorize('admin'), async (req, res) => {
  try {
    // Mock backup creation for now
    console.log('Creating manual backup...');

    res.json({
      message: 'Backup created successfully',
      backupId: 'backup_' + Date.now(),
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Backup creation error:', error);
    res.status(500).json({ error: 'Server error creating backup' });
  }
});

// @route   GET /api/settings/system/status
// @desc    Get system status
// @access  Private
router.get('/system/status', auth, async (req, res) => {
  try {
    // Mock system status for now
    const systemStatus = {
      database: {
        status: 'connected',
        lastCheck: new Date().toISOString(),
        responseTime: Math.floor(Math.random() * 50) + 10
      },
      ai: {
        status: 'active',
        lastCheck: new Date().toISOString(),
        model: 'GPT-4',
        requestsToday: Math.floor(Math.random() * 1000) + 500
      },
      storage: {
        status: `${Math.floor(Math.random() * 30) + 60}%`,
        lastCheck: new Date().toISOString(),
        totalSpace: '500GB',
        usedSpace: '375GB',
        availableSpace: '125GB'
      },
      performance: {
        status: 'optimal',
        lastCheck: new Date().toISOString(),
        cpuUsage: `${Math.floor(Math.random() * 20) + 30}%`,
        memoryUsage: `${Math.floor(Math.random() * 15) + 45}%`,
        responseTime: `${Math.floor(Math.random() * 100) + 50}ms`
      }
    };

    res.json(systemStatus);

  } catch (error) {
    console.error('System status retrieval error:', error);
    res.status(500).json({ error: 'Server error retrieving system status' });
  }
});

// @route   GET /api/settings/user/ai
// @desc    Get user AI preferences
// @access  Private
router.get('/user/ai', auth, async (req, res) => {
  try {
    // User-specific AI preferences (not system-wide settings)
    const userAIPreferences = {
      ai_enabled: true,
      ai_model: 'GPT-4',
      ai_accuracy: '85%',
      ai_rateLimit: '1000',
      ai_costTracking: true,
      personalPreferences: {
        contentGeneration: true,
        titleGeneration: true,
        tagSuggestions: true,
        contentAnalysis: true,
        seoOptimization: true
      }
    };

    res.json({
      message: 'User AI preferences retrieved successfully',
      settings: userAIPreferences
    });

  } catch (error) {
    console.error('User AI preferences retrieval error:', error);
    res.status(500).json({ error: 'Server error retrieving user AI preferences' });
  }
});

// @route   PUT /api/settings/user/ai
// @desc    Update user AI preferences
// @access  Private
router.put('/user/ai', auth, async (req, res) => {
  try {
    const updatedPreferences = req.body;

    // In a real application, you would save these to the user's profile
    console.log('User AI preferences updated:', updatedPreferences);

    res.json({
      message: 'User AI preferences updated successfully',
      settings: updatedPreferences
    });

  } catch (error) {
    console.error('User AI preferences update error:', error);
    res.status(500).json({ error: 'Server error updating user AI preferences' });
  }
});

// @route   GET /api/settings/test
// @desc    Test endpoint for debugging (no auth required)
// @access  Public
router.get('/test', async (req, res) => {
  try {
    // Return the exact same structure that the frontend expects
    const testSettings = {
      theme: 'Light',
      language: 'English',
      timezone: 'UTC',
      dateFormat: 'MM/DD/YYYY',
      timeFormat: '12h',
      
      // Content settings
      autoSave: true,
      autoSaveInterval: '30',
      defaultStatus: 'draft',
      allowComments: true,
      moderateComments: true,
      seoEnabled: true,
      
      // AI settings
      ai_enabled: true,
      ai_model: 'GPT-4',
      ai_accuracy: '85%',
      ai_rateLimit: '1000',
      ai_costTracking: true,
      
      // Notification settings
      email_notifications: true,
      push_notifications: false,
      sms_notifications: false,
      content_updates: true,
      system_updates: true,
      marketing: false,
      notification_frequency: 'Daily',
      
      // Security settings
      two_factor: false,
      session_timeout: '30 minutes',
      login_notifications: true,
      password_policy: true,
      max_login_attempts: '5',
      
      // Backup settings
      auto_backup: true,
      backup_frequency: 'daily',
      backup_retention: '30',
      include_files: true,
      include_database: true,
      compression: true
    };

    console.log('Test endpoint - sending settings:', testSettings);

    res.json({
      message: 'Test settings retrieved successfully',
      settings: testSettings
    });

  } catch (error) {
    console.error('Test settings error:', error);
    res.status(500).json({ error: 'Server error in test endpoint' });
  }
});

module.exports = router;
