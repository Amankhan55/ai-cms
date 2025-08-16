const express = require('express');
const User = require('../models/User');
const { auth } = require('../middleware/auth');
const bcrypt = require('bcryptjs');

const router = express.Router();

// @route   GET /api/profile/me
// @desc    Get current user profile
// @access  Private
router.get('/me', auth, async (req, res) => {
  try {
    console.log('Profile /me route accessed');
    console.log('req.user:', req.user);
    console.log('req.userProfile:', req.userProfile);
    console.log('req.user.userId:', req.user?.userId);
    
    if (!req.user || !req.user.userId) {
      return res.status(401).json({ error: 'User ID not found in request' });
    }

    const user = await User.findById(req.user.userId)
      .select('-password');

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    console.log('User found:', user._id, user.email);

    // Create profile data based on actual User model structure
    const profile = {
      _id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
      status: user.isActive ? 'active' : 'inactive',
      profile: {
        avatar: user.avatar || null,
        bio: user.bio || 'No bio available',
        phone: user.phone || null,
        location: user.location || null,
        website: user.website || null,
        company: user.company || null,
        jobTitle: user.jobTitle || null,
        socialLinks: user.socialLinks || {},
        skills: user.skills || ['Content Creation', 'AI Tools', 'Digital Marketing'],
        interests: user.interests || ['Technology', 'Content Marketing', 'AI'],
        education: [],
        experience: []
      },
      preferences: {
        theme: user.preferences?.theme || 'auto',
        language: 'en',
        timezone: 'UTC',
        dateFormat: 'MM/DD/YYYY',
        timeFormat: '12h',
        notifications: {
          email: user.preferences?.notifications?.email || true,
          push: user.preferences?.notifications?.push || true,
          sms: false,
          contentUpdates: true,
          systemUpdates: true,
          marketing: false
        },
        privacy: {
          profileVisibility: 'public',
          showEmail: false,
          showPhone: false,
          showLocation: false,
          allowMessages: true
        }
      },
      statistics: {
        totalContent: 0,
        totalViews: 0,
        totalLikes: 0,
        totalShares: 0,
        memberSince: user.createdAt,
        lastActive: user.lastLogin || user.updatedAt,
        loginCount: 0
      },
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };

    console.log('Profile created successfully');

    res.json({
      message: 'Profile retrieved successfully',
      profile
    });

  } catch (error) {
    console.error('Profile retrieval error:', error);
    res.status(500).json({ error: 'Server error retrieving profile' });
  }
});

// @route   PUT /api/profile/me
// @desc    Update current user profile
// @access  Private
router.put('/me', auth, async (req, res) => {
  try {
    const { firstName, lastName, profile: profileData, preferences } = req.body;
    const userId = req.user.userId;

    const updateData = {};
    
    // Update basic user fields
    if (firstName !== undefined) updateData.firstName = firstName;
    if (lastName !== undefined) updateData.lastName = lastName;
    
    // Update profile fields
    if (profileData) {
      if (profileData.bio !== undefined) updateData.bio = profileData.bio;
      if (profileData.phone !== undefined) updateData.phone = profileData.phone;
      if (profileData.location !== undefined) updateData.location = profileData.location;
      if (profileData.website !== undefined) updateData.website = profileData.website;
      if (profileData.company !== undefined) updateData.company = profileData.company;
      if (profileData.jobTitle !== undefined) updateData.jobTitle = profileData.jobTitle;
      if (profileData.avatar !== undefined) updateData.avatar = profileData.avatar;
      if (profileData.socialLinks !== undefined) updateData.socialLinks = profileData.socialLinks;
      if (profileData.skills !== undefined) updateData.skills = profileData.skills;
      if (profileData.interests !== undefined) updateData.interests = profileData.interests;
    }
    
    // Update preferences if provided
    if (preferences) {
      updateData.preferences = {
        theme: preferences.theme || 'auto',
        notifications: {
          email: preferences.notifications?.email !== undefined ? preferences.notifications.email : true,
          push: preferences.notifications?.push !== undefined ? preferences.notifications.push : true
        }
      };
    }

    console.log('Updating user with data:', updateData);

    const user = await User.findByIdAndUpdate(
      userId,
      updateData,
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    console.log('User updated successfully:', user._id);

    // Return the updated profile in the same format as GET /me
    const updatedProfile = {
      _id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
      status: user.isActive ? 'active' : 'inactive',
      profile: {
        avatar: user.avatar || null,
        bio: user.bio || 'No bio available',
        phone: user.phone || null,
        location: user.location || null,
        website: user.website || null,
        company: user.company || null,
        jobTitle: user.jobTitle || null,
        socialLinks: user.socialLinks || {},
        skills: user.skills || ['Content Creation', 'AI Tools', 'Digital Marketing'],
        interests: user.interests || ['Technology', 'Content Marketing', 'AI'],
        education: [],
        experience: []
      },
      preferences: {
        theme: user.preferences?.theme || 'auto',
        language: 'en',
        timezone: 'UTC',
        dateFormat: 'MM/DD/YYYY',
        timeFormat: '12h',
        notifications: {
          email: user.preferences?.notifications?.email || true,
          push: user.preferences?.notifications?.push || true,
          sms: false,
          contentUpdates: true,
          systemUpdates: true,
          marketing: false
        },
        privacy: {
          profileVisibility: 'public',
          showEmail: false,
          showPhone: false,
          showLocation: false,
          allowMessages: true
        }
      },
      statistics: {
        totalContent: 0,
        totalViews: 0,
        totalLikes: 0,
        totalShares: 0,
        memberSince: user.createdAt,
        lastActive: user.lastLogin || user.updatedAt,
        loginCount: 0
      },
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };

    res.json({
      message: 'Profile updated successfully',
      profile: updatedProfile
    });

  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({ error: 'Server error updating profile' });
  }
});

// @route   POST /api/profile/change-password
// @desc    Change user password
// @access  Private
router.post('/change-password', auth, async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;
    const userId = req.user.userId;

    if (newPassword !== confirmPassword) {
      return res.status(400).json({ error: 'New passwords do not match' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Verify current password
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Current password is incorrect' });
    }

    // Hash new password
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();

    res.json({ message: 'Password changed successfully' });

  } catch (error) {
    console.error('Password change error:', error);
    res.status(500).json({ error: 'Server error changing password' });
  }
});

// @route   POST /api/profile/avatar
// @desc    Upload profile avatar
// @access  Private
router.post('/avatar', auth, async (req, res) => {
  try {
    // Mock avatar upload for now - in a real app, you'd use multer to handle file uploads
    const avatarUrl = `https://ui-avatars.com/api/?name=${req.user.firstName}+${req.user.lastName}&background=random&size=200`;
    
    await User.findByIdAndUpdate(req.user.userId, {
      avatar: avatarUrl
    });

    res.json({
      message: 'Avatar uploaded successfully',
      avatarUrl
    });

  } catch (error) {
    console.error('Avatar upload error:', error);
    res.status(500).json({ error: 'Server error uploading avatar' });
  }
});

// @route   DELETE /api/profile/avatar
// @desc    Delete profile avatar
// @access  Private
router.delete('/avatar', auth, async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.user.userId, {
      $unset: { avatar: 1 }
    });

    res.json({ message: 'Avatar deleted successfully' });

  } catch (error) {
    console.error('Avatar deletion error:', error);
    res.status(500).json({ error: 'Server error deleting avatar' });
  }
});

// @route   GET /api/profile/stats
// @desc    Get profile statistics
// @access  Private
router.get('/stats', auth, async (req, res) => {
  try {
    const userId = req.user.userId;

    // Mock statistics for now
    const stats = {
      totalContent: Math.floor(Math.random() * 50) + 10,
      totalViews: Math.floor(Math.random() * 1000) + 100,
      totalLikes: Math.floor(Math.random() * 200) + 20,
      totalShares: Math.floor(Math.random() * 100) + 10,
      memberSince: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000),
      lastActive: new Date(),
      loginCount: Math.floor(Math.random() * 50) + 10
    };

    res.json({
      message: 'Profile statistics retrieved successfully',
      stats
    });

  } catch (error) {
    console.error('Profile stats error:', error);
    res.status(500).json({ error: 'Server error retrieving profile statistics' });
  }
});

// @route   PATCH /api/profile/notifications
// @desc    Update notification preferences
// @access  Private
router.patch('/notifications', auth, async (req, res) => {
  try {
    const { preferences } = req.body;
    const userId = req.user.userId;

    const updateData = {
      preferences: {
        theme: 'auto', // Keep default theme
        notifications: {
          email: preferences.email !== undefined ? preferences.email : true,
          push: preferences.push !== undefined ? preferences.push : true
        }
      }
    };

    const user = await User.findByIdAndUpdate(
      userId,
      updateData,
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Return the updated profile in the same format as GET /me
    const updatedProfile = {
      _id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
      status: user.isActive ? 'active' : 'inactive',
      profile: {
        avatar: user.avatar || null,
        bio: 'No bio available',
        phone: null,
        location: null,
        website: null,
        company: null,
        jobTitle: null,
        socialLinks: {},
        skills: ['Content Creation', 'AI Tools', 'Digital Marketing'],
        interests: ['Technology', 'Content Marketing', 'AI'],
        education: [],
        experience: []
      },
      preferences: {
        theme: user.preferences?.theme || 'auto',
        language: 'en',
        timezone: 'UTC',
        dateFormat: 'MM/DD/YYYY',
        timeFormat: '12h',
        notifications: {
          email: user.preferences?.notifications?.email || true,
          push: user.preferences?.notifications?.push || true,
          sms: false,
          contentUpdates: true,
          systemUpdates: true,
          marketing: false
        },
        privacy: {
          profileVisibility: 'public',
          showEmail: false,
          showPhone: false,
          showLocation: false,
          allowMessages: true
        }
      },
      statistics: {
        totalContent: 0,
        totalViews: 0,
        totalLikes: 0,
        totalShares: 0,
        memberSince: user.createdAt,
        lastActive: user.lastLogin || user.updatedAt,
        loginCount: 0
      },
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };

    res.json({
      message: 'Notification preferences updated successfully',
      profile: updatedProfile
    });

  } catch (error) {
    console.error('Notification preferences update error:', error);
    res.status(500).json({ error: 'Server error updating notification preferences' });
  }
});

// @route   PATCH /api/profile/privacy
// @desc    Update privacy settings
// @access  Private
router.patch('/privacy', auth, async (req, res) => {
  try {
    const { privacy } = req.body;
    const userId = req.user.userId;

    // For now, we'll just return success since the User model doesn't have privacy fields
    // In a real app, you'd add these fields to the User model or create a separate Profile model

    res.json({
      message: 'Privacy settings updated successfully',
      profile: {
        // Return a mock profile since we can't actually store privacy settings yet
        _id: userId,
        firstName: 'User',
        lastName: 'Name',
        email: 'user@example.com',
        role: 'user',
        status: 'active',
        profile: {
          avatar: null,
          bio: 'No bio available',
          phone: null,
          location: null,
          website: null,
          company: null,
          jobTitle: null,
          socialLinks: {},
          skills: ['Content Creation', 'AI Tools', 'Digital Marketing'],
          interests: ['Technology', 'Content Marketing', 'AI'],
          education: [],
          experience: []
        },
        preferences: {
          theme: 'auto',
          language: 'en',
          timezone: 'UTC',
          dateFormat: 'MM/DD/YYYY',
          timeFormat: '12h',
          notifications: {
            email: true,
            push: true,
            sms: false,
            contentUpdates: true,
            systemUpdates: true,
            marketing: false
          },
          privacy: privacy || {
            profileVisibility: 'public',
            showEmail: false,
            showPhone: false,
            showLocation: false,
            allowMessages: true
          }
        },
        statistics: {
          totalContent: 0,
          totalViews: 0,
          totalLikes: 0,
          totalShares: 0,
          memberSince: new Date(),
          lastActive: new Date(),
          loginCount: 0
        },
        createdAt: new Date(),
        updatedAt: new Date()
      }
    });

  } catch (error) {
    console.error('Privacy settings update error:', error);
    res.status(500).json({ error: 'Server error updating privacy settings' });
  }
});

// @route   GET /api/profile/export
// @desc    Export profile data
// @access  Private
router.get('/export', auth, async (req, res) => {
  try {
    const format = req.query.format || 'json';
    const userId = req.user.userId;

    const user = await User.findById(userId).select('-password');
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Create export data
    const exportData = {
      _id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
      status: user.isActive ? 'active' : 'inactive',
      avatar: user.avatar,
      preferences: user.preferences,
      memberSince: user.createdAt,
      lastActive: user.lastLogin || user.updatedAt,
      exportDate: new Date()
    };

    if (format === 'json') {
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', `attachment; filename="profile-${userId}-${new Date().toISOString().split('T')[0]}.json"`);
      res.json(exportData);
    } else {
      res.status(400).json({ error: 'Unsupported export format. Use "json".' });
    }

  } catch (error) {
    console.error('Profile export error:', error);
    res.status(500).json({ error: 'Server error exporting profile data' });
  }
});

// @route   POST /api/profile/delete-account
// @desc    Delete user account
// @access  Private
router.post('/delete-account', auth, async (req, res) => {
  try {
    const { confirmPassword } = req.body;
    const userId = req.user.userId;

    if (!confirmPassword) {
      return res.status(400).json({ error: 'Password confirmation is required' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Verify password
    const isMatch = await bcrypt.compare(confirmPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Password confirmation is incorrect' });
    }

    // Delete user account
    await User.findByIdAndDelete(userId);

    res.json({ message: 'Account deleted successfully' });

  } catch (error) {
    console.error('Account deletion error:', error);
    res.status(500).json({ error: 'Server error deleting account' });
  }
});

module.exports = router;
