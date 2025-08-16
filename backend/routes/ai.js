const express = require('express');
const OpenAI = require('openai');
const Content = require('../models/Content');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Initialize OpenAI
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// @route   POST /api/ai/analyze
// @desc    Analyze content using AI for SEO and readability
// @access  Private
router.post('/analyze', auth, async (req, res) => {
  try {
    const { contentId, content, title } = req.body;

    if (!content || !title) {
      return res.status(400).json({ error: 'Content and title are required' });
    }

    // AI analysis prompts
    const seoPrompt = `Analyze the following content for SEO optimization and provide:
1. SEO score (0-100)
2. Meta title suggestions (max 60 characters)
3. Meta description suggestions (max 160 characters)
4. Keyword suggestions
5. SEO improvement recommendations

Title: ${title}
Content: ${content.substring(0, 2000)}...

Respond in JSON format:
{
  "seoScore": number,
  "metaTitle": string,
  "metaDescription": string,
  "keywords": [string],
  "recommendations": [string]
}`;

    const readabilityPrompt = `Analyze the following content for readability and provide:
1. Readability score (0-100)
2. Reading level assessment
3. Content structure analysis
4. Writing improvement suggestions

Title: ${title}
Content: ${content.substring(0, 2000)}...

Respond in JSON format:
{
  "readabilityScore": number,
  "readingLevel": string,
  "structure": string,
  "suggestions": [string]
}`;

    // Get AI analysis
    const [seoResponse, readabilityResponse] = await Promise.all([
      openai.chat.completions.create({
        model: 'gpt-4',
        messages: [{ role: 'user', content: seoPrompt }],
        temperature: 0.3,
        max_tokens: 500
      }),
      openai.chat.completions.create({
        model: 'gpt-4',
        messages: [{ role: 'user', content: readabilityPrompt }],
        temperature: 0.3,
        max_tokens: 500
      })
    ]);

    // Parse AI responses
    let seoAnalysis, readabilityAnalysis;
    try {
      seoAnalysis = JSON.parse(seoResponse.choices[0].message.content);
      readabilityAnalysis = JSON.parse(readabilityResponse.choices[0].message.content);
    } catch (parseError) {
      console.error('AI response parsing error:', parseError);
      return res.status(500).json({ error: 'Failed to parse AI analysis' });
    }

    // Calculate keyword density
    const words = content.toLowerCase().split(/\s+/);
    const wordCount = words.length;
    const keywordDensity = {};
    
    if (seoAnalysis.keywords) {
      seoAnalysis.keywords.forEach(keyword => {
        const regex = new RegExp(keyword.toLowerCase(), 'gi');
        const matches = content.match(regex) || [];
        const count = matches.length;
        const density = (count / wordCount) * 100;
        
        if (count > 0) {
          keywordDensity[keyword] = { count, density: Math.round(density * 100) / 100 };
        }
      });
    }

    const analysis = {
      seoScore: seoAnalysis.seoScore || 0,
      readabilityScore: readabilityAnalysis.readabilityScore || 0,
      metaTitle: seoAnalysis.metaTitle || '',
      metaDescription: seoAnalysis.metaDescription || '',
      keywords: seoAnalysis.keywords || [],
      keywordDensity: Object.entries(keywordDensity).map(([keyword, data]) => ({
        keyword,
        count: data.count,
        density: data.density
      })),
      seoRecommendations: seoAnalysis.recommendations || [],
      readabilitySuggestions: readabilityAnalysis.suggestions || [],
      readingLevel: readabilityAnalysis.readingLevel || '',
      structure: readabilityAnalysis.structure || ''
    };

    // Update content with analysis if contentId provided
    if (contentId) {
      await Content.findByIdAndUpdate(contentId, {
        'aiAnalysis': analysis,
        'seo.metaTitle': analysis.metaTitle,
        'seo.metaDescription': analysis.metaDescription,
        'seo.keywords': analysis.keywords
      });
    }

    res.json({
      message: 'Content analysis completed',
      analysis
    });

  } catch (error) {
    console.error('AI analysis error:', error);
    res.status(500).json({ error: 'Server error during AI analysis' });
  }
});

// @route   POST /api/ai/generate
// @desc    Generate content using AI
// @access  Private
router.post('/generate', auth, async (req, res) => {
  try {
    const { topic, contentType, tone, length, keywords } = req.body;

    if (!topic) {
      return res.status(400).json({ error: 'Topic is required' });
    }

    // Validate required fields
    if (!contentType || !tone || !length) {
      return res.status(400).json({ 
        error: 'Content type, tone, and length are required',
        received: { contentType, tone, length }
      });
    }

    console.log('AI Generation Request:', { topic, contentType, tone, length, keywords });

    const prompt = `Write a ${contentType || 'article'} about "${topic}" with the following requirements:
- Tone: ${tone || 'professional'}
- Length: ${length || 'medium'} (approximately ${length === 'short' ? '300-500' : length === 'medium' ? '800-1200' : '1500-2000'} words)
- Keywords to include: ${keywords ? keywords.join(', ') : 'none specified'}
- Include an engaging title
- Structure with clear headings
- End with a conclusion

IMPORTANT: You must respond with ONLY valid JSON in this exact format:
{
  "title": "string",
  "content": "string",
  "excerpt": "string",
  "suggestedTags": ["string"],
  "suggestedCategories": ["string"]
}

Do not include any other text, explanations, or markdown formatting. Only the JSON object.`;

    console.log('Sending prompt to OpenAI...');

    const response = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 2000
    });

    console.log('OpenAI Response received:', {
      model: response.model,
      usage: response.usage,
      finishReason: response.choices[0]?.finish_reason
    });

    const aiResponse = response.choices[0]?.message?.content;
    
    if (!aiResponse) {
      console.error('No content received from OpenAI');
      return res.status(500).json({ error: 'No content received from AI service' });
    }

    console.log('Raw AI Response:', aiResponse.substring(0, 200) + '...');

    let generatedContent;
    try {
      // Try to clean the response before parsing
      let cleanResponse = aiResponse.trim();
      
      // Remove any markdown code blocks if present
      if (cleanResponse.startsWith('```json')) {
        cleanResponse = cleanResponse.replace(/^```json\s*/, '').replace(/\s*```$/, '');
      } else if (cleanResponse.startsWith('```')) {
        cleanResponse = cleanResponse.replace(/^```\s*/, '').replace(/\s*```$/, '');
      }
      
      // Try to find JSON in the response
      const jsonMatch = cleanResponse.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        cleanResponse = jsonMatch[0];
      }
      
      // Clean control characters and escape sequences that break JSON
      cleanResponse = cleanResponse
        .replace(/\n/g, '\\n')           // Replace newlines with escaped newlines
        .replace(/\r/g, '\\r')           // Replace carriage returns
        .replace(/\t/g, '\\t')           // Replace tabs
        .replace(/\f/g, '\\f')           // Replace form feeds
        .replace(/\b/g, '\\b')           // Replace backspaces
        .replace(/\v/g, '\\v');          // Replace vertical tabs
      
      console.log('Cleaned response for parsing:', cleanResponse.substring(0, 200) + '...');
      
      generatedContent = JSON.parse(cleanResponse);
      
      // Validate the parsed content structure
      if (!generatedContent.title || !generatedContent.content) {
        throw new Error('Generated content missing required fields');
      }
      
    } catch (parseError) {
      console.error('AI generation parsing error:', parseError);
      console.error('Failed to parse response:', aiResponse);
      
      // Try alternative parsing approach - extract content manually
      try {
        console.log('Attempting manual content extraction...');
        
        // Extract title
        const titleMatch = aiResponse.match(/"title":\s*"([^"]+)"/);
        const title = titleMatch ? titleMatch[1] : 'AI Generated Content';
        
        // Extract content (look for content between quotes, handling multiline)
        const contentMatch = aiResponse.match(/"content":\s*"([^"]*(?:\\.[^"]*)*)"/);
        let content = contentMatch ? contentMatch[1] : aiResponse;
        
        // Clean up the content
        content = content
          .replace(/\\n/g, '\n')
          .replace(/\\"/g, '"')
          .replace(/\\\\/g, '\\');
        
        // Extract tags and categories if available
        const tagsMatch = aiResponse.match(/"suggestedTags":\s*\[([^\]]+)\]/);
        const suggestedTags = tagsMatch ? 
          tagsMatch[1].split(',').map(tag => tag.trim().replace(/"/g, '')) : 
          ['AI', 'Generated', 'Content'];
        
        const categoriesMatch = aiResponse.match(/"suggestedCategories":\s*\[([^\]]+)\]/);
        const suggestedCategories = categoriesMatch ? 
          categoriesMatch[1].split(',').map(cat => cat.trim().replace(/"/g, '')) : 
          ['Technology', 'AI'];
        
        // Create excerpt from content
        const excerpt = content.substring(0, 150) + (content.length > 150 ? '...' : '');
        
        generatedContent = {
          title,
          content,
          excerpt,
          suggestedTags,
          suggestedCategories
        };
        
        console.log('Manual extraction successful:', {
          title: generatedContent.title,
          contentLength: generatedContent.content?.length,
          tagsCount: generatedContent.suggestedTags?.length,
          categoriesCount: generatedContent.suggestedCategories?.length
        });
        
      } catch (manualError) {
        console.error('Manual extraction also failed:', manualError);
        
        // Return a more helpful error message
        return res.status(500).json({ 
          error: 'Failed to parse AI-generated content',
          details: parseError.message,
          rawResponse: aiResponse.substring(0, 500) + '...',
          suggestion: 'The AI response was not in the expected JSON format. Please try again.',
          manualExtractionFailed: true
        });
      }
    }

    console.log('Successfully parsed AI content:', {
      title: generatedContent.title,
      contentLength: generatedContent.content?.length,
      tagsCount: generatedContent.suggestedTags?.length,
      categoriesCount: generatedContent.suggestedCategories?.length
    });

    res.json({
      message: 'Content generated successfully',
      content: generatedContent
    });

  } catch (error) {
    console.error('AI generation error:', error);
    
    // Check if it's an OpenAI API error
    if (error.response) {
      console.error('OpenAI API Error:', {
        status: error.response.status,
        data: error.response.data
      });
      
      if (error.response.status === 401) {
        return res.status(500).json({ error: 'OpenAI API key is invalid or expired' });
      } else if (error.response.status === 429) {
        return res.status(500).json({ error: 'OpenAI API rate limit exceeded. Please try again later.' });
      } else if (error.response.status === 500) {
        return res.status(500).json({ error: 'OpenAI service is currently unavailable. Please try again later.' });
      }
    }
    
    res.status(500).json({ 
      error: 'Server error during content generation',
      details: error.message,
      suggestion: 'Please check your OpenAI API configuration and try again.'
    });
  }
});

// @route   POST /api/ai/improve
// @desc    Get AI suggestions to improve existing content
// @access  Private
router.post('/improve', auth, async (req, res) => {
  try {
    const { content, title, currentSeoScore } = req.body;

    if (!content || !title) {
      return res.status(400).json({ error: 'Content and title are required' });
    }

    const prompt = `Analyze this content and provide specific improvement suggestions:

Title: ${title}
Current SEO Score: ${currentSeoScore || 'Not available'}
Content: ${content.substring(0, 1500)}...

Provide improvement suggestions in JSON format:
{
  "titleImprovements": [string],
  "contentImprovements": [string],
  "seoImprovements": [string],
  "structureImprovements": [string],
  "estimatedSeoScore": number
}`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3,
      max_tokens: 800
    });

    let improvements;
    try {
      improvements = JSON.parse(response.choices[0].message.content);
    } catch (parseError) {
      console.error('AI improvements parsing error:', parseError);
      return res.status(500).json({ error: 'Failed to parse improvement suggestions' });
    }

    res.json({
      message: 'Improvement suggestions generated',
      improvements
    });

  } catch (error) {
    console.error('AI improvement error:', error);
    res.status(500).json({ error: 'Server error during improvement analysis' });
  }
});

// @route   GET /api/ai/status
// @desc    Check AI service status
// @access  Public
router.get('/status', async (req, res) => {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return res.status(503).json({ 
        status: 'unavailable',
        message: 'OpenAI API key not configured'
      });
    }

    // Test OpenAI connection
    await openai.models.list();
    
    res.json({ 
      status: 'available',
      message: 'AI service is operational',
      model: 'GPT-4'
    });

  } catch (error) {
    console.error('AI status check error:', error);
    res.status(503).json({ 
      status: 'unavailable',
      message: 'AI service is currently unavailable'
    });
  }
});

// @route   POST /api/ai/suggest-tags
// @desc    Get AI-powered tag suggestions for content
// @access  Private
router.post('/suggest-tags', auth, async (req, res) => {
  try {
    const { content, title } = req.body;

    if (!content && !title) {
      return res.status(400).json({ error: 'Content or title is required' });
    }

    const prompt = `Analyze the following content and suggest relevant tags for content management and SEO:

${title ? `Title: ${title}` : ''}
${content ? `Content: ${content.substring(0, 1000)}...` : ''}

Suggest 5-8 relevant tags that would help categorize this content and improve its discoverability. Consider:
- Main topics and themes
- Industry-specific terms
- SEO-friendly keywords
- User search patterns

Respond with ONLY a JSON array of strings:
["tag1", "tag2", "tag3", "tag4", "tag5"]`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3,
      max_tokens: 200
    });

    const aiResponse = response.choices[0]?.message?.content;
    
    if (!aiResponse) {
      return res.status(500).json({ error: 'No response from AI service' });
    }

    let tags;
    try {
      // Clean the response and extract JSON array
      let cleanResponse = aiResponse.trim();
      
      // Remove markdown code blocks if present
      if (cleanResponse.startsWith('```json')) {
        cleanResponse = cleanResponse.replace(/^```json\s*/, '').replace(/\s*```$/, '');
      } else if (cleanResponse.startsWith('```')) {
        cleanResponse = cleanResponse.replace(/^```\s*/, '').replace(/\s*```$/, '');
      }
      
      // Find array pattern
      const arrayMatch = cleanResponse.match(/\[([^\]]+)\]/);
      if (arrayMatch) {
        const tagsString = arrayMatch[1];
        tags = tagsString.split(',').map(tag => 
          tag.trim().replace(/"/g, '').replace(/'/g, '')
        ).filter(tag => tag.length > 0);
      } else {
        // Fallback: try to parse the entire response
        tags = JSON.parse(cleanResponse);
      }
      
      // Ensure tags is an array
      if (!Array.isArray(tags)) {
        throw new Error('Response is not an array');
      }
      
    } catch (parseError) {
      console.error('Tag parsing error:', parseError);
      console.error('Raw AI response:', aiResponse);
      
      // Fallback to basic tag extraction
      const fallbackTags = ['AI', 'Content', 'Technology', 'Digital', 'Innovation'];
      tags = fallbackTags;
    }

    res.json({
      message: 'Tags suggested successfully',
      tags
    });

  } catch (error) {
    console.error('AI tag suggestion error:', error);
    res.status(500).json({ error: 'Server error during tag suggestion' });
  }
});

// @route   POST /api/ai/generate-title
// @desc    Generate AI-powered title suggestions for content
// @access  Private
router.post('/generate-title', auth, async (req, res) => {
  try {
    const { content, topic, tone = 'professional' } = req.body;

    if (!content && !topic) {
      return res.status(400).json({ error: 'Content or topic is required' });
    }

    const prompt = `Generate 5 engaging and SEO-friendly title suggestions for content with the following requirements:

${topic ? `Topic: ${topic}` : ''}
${content ? `Content Preview: ${content.substring(0, 500)}...` : ''}
Tone: ${tone}

Requirements:
- Titles should be compelling and click-worthy
- Include relevant keywords naturally
- Keep under 60 characters for SEO
- Match the specified tone
- Be specific and valuable

Respond with ONLY a JSON array of strings:
["Title 1", "Title 2", "Title 3", "Title 4", "Title 5"]`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 300
    });

    const aiResponse = response.choices[0]?.message?.content;
    
    if (!aiResponse) {
      return res.status(500).json({ error: 'No response from AI service' });
    }

    let titles;
    try {
      // Clean the response and extract JSON array
      let cleanResponse = aiResponse.trim();
      
      // Remove markdown code blocks if present
      if (cleanResponse.startsWith('```json')) {
        cleanResponse = cleanResponse.replace(/^```json\s*/, '').replace(/\s*```$/, '');
      } else if (cleanResponse.startsWith('```')) {
        cleanResponse = cleanResponse.replace(/^```\s*/, '').replace(/\s*```$/, '');
      }
      
      // Find array pattern
      const arrayMatch = cleanResponse.match(/\[([^\]]+)\]/);
      if (arrayMatch) {
        const titlesString = arrayMatch[1];
        titles = titlesString.split(',').map(title => 
          title.trim().replace(/"/g, '').replace(/'/g, '')
        ).filter(title => title.length > 0);
      } else {
        // Fallback: try to parse the entire response
        titles = JSON.parse(cleanResponse);
      }
      
      // Ensure titles is an array
      if (!Array.isArray(titles)) {
        throw new Error('Response is not an array');
      }
      
    } catch (parseError) {
      console.error('Title parsing error:', parseError);
      console.error('Raw AI response:', aiResponse);
      
      // Fallback to basic title suggestions
      const fallbackTitles = [
        'AI-Powered Content Management Guide',
        'Revolutionizing Content Creation with AI',
        'The Future of Digital Content Management',
        'Smart Content Strategies for Modern Businesses',
        'AI-Driven Content Optimization Techniques'
      ];
      titles = fallbackTitles;
    }

    res.json({
      message: 'Titles generated successfully',
      titles
    });

  } catch (error) {
    console.error('AI title generation error:', error);
    res.status(500).json({ error: 'Server error during title generation' });
  }
});

// @route   POST /api/ai/generate-excerpt
// @desc    Generate AI-powered excerpt for content
// @access  Private
router.post('/generate-excerpt', auth, async (req, res) => {
  try {
    const { content, title, tone = 'professional', length = 'medium' } = req.body;

    if (!content) {
      return res.status(400).json({ error: 'Content is required' });
    }

    const lengthGuide = {
      'short': '50-80 characters',
      'medium': '120-160 characters',
      'long': '200-250 characters'
    };

    const prompt = `Generate a compelling excerpt for the following content:

Title: ${title || 'Untitled'}
Content: ${content.substring(0, 1000)}...

Requirements:
- Tone: ${tone}
- Length: ${lengthGuide[length] || '120-160 characters'}
- Include key benefits or insights
- Be engaging and encourage reading
- Naturally include relevant keywords
- End with a compelling hook

Respond with ONLY the excerpt text, no quotes or formatting.`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.5,
      max_tokens: 200
    });

    const excerpt = response.choices[0]?.message?.content?.trim();
    
    if (!excerpt) {
      return res.status(500).json({ error: 'No excerpt generated' });
    }

    res.json({
      message: 'Excerpt generated successfully',
      excerpt
    });

  } catch (error) {
    console.error('AI excerpt generation error:', error);
    res.status(500).json({ error: 'Server error during excerpt generation' });
  }
});

// @route   POST /api/ai/analyze-content
// @desc    Analyze content for SEO and readability
// @access  Private
router.post('/analyze-content', auth, async (req, res) => {
  try {
    const { content, title } = req.body;

    if (!content || !title) {
      return res.status(400).json({ error: 'Content and title are required' });
    }

    // AI analysis prompts
    const seoPrompt = `Analyze the following content for SEO optimization and provide:
1. SEO score (0-100)
2. Meta title suggestions (max 60 characters)
3. Meta description suggestions (max 160 characters)
4. Keyword suggestions
5. SEO improvement recommendations

Title: ${title}
Content: ${content.substring(0, 2000)}...

Respond in JSON format:
{
  "seoScore": number,
  "metaTitle": string,
  "metaDescription": string,
  "keywords": [string],
  "recommendations": [string]
}`;

    const readabilityPrompt = `Analyze the following content for readability and provide:
1. Readability score (0-100)
2. Reading level assessment
3. Content structure analysis
4. Writing improvement suggestions

Title: ${title}
Content: ${content.substring(0, 2000)}...

Respond in JSON format:
{
  "readabilityScore": number,
  "readingLevel": string,
  "structure": string,
  "suggestions": [string]
}`;

    // Get AI analysis
    const [seoResponse, readabilityResponse] = await Promise.all([
      openai.chat.completions.create({
        model: 'gpt-4',
        messages: [{ role: 'user', content: seoPrompt }],
        temperature: 0.3,
        max_tokens: 500
      }),
      openai.chat.completions.create({
        model: 'gpt-4',
        messages: [{ role: 'user', content: readabilityPrompt }],
        temperature: 0.3,
        max_tokens: 500
      })
    ]);

    // Parse AI responses
    let seoAnalysis, readabilityAnalysis;
    try {
      seoAnalysis = JSON.parse(seoResponse.choices[0].message.content);
      readabilityAnalysis = JSON.parse(readabilityResponse.choices[0].message.content);
    } catch (parseError) {
      console.error('AI analysis parsing error:', parseError);
      return res.status(500).json({ error: 'Failed to parse AI analysis' });
    }

    // Calculate keyword density
    const words = content.toLowerCase().split(/\s+/);
    const wordCount = words.length;
    const keywordDensity = {};
    
    if (seoAnalysis.keywords) {
      seoAnalysis.keywords.forEach(keyword => {
        const regex = new RegExp(keyword.toLowerCase(), 'gi');
        const matches = content.match(regex) || [];
        const count = matches.length;
        const density = (count / wordCount) * 100;
        
        if (count > 0) {
          keywordDensity[keyword] = { count, density: Math.round(density * 100) / 100 };
        }
      });
    }

    const analysis = {
      seoScore: seoAnalysis.seoScore || 0,
      readabilityScore: readabilityAnalysis.readabilityScore || 0,
      metaTitle: seoAnalysis.metaTitle || '',
      metaDescription: seoAnalysis.metaDescription || '',
      keywords: seoAnalysis.keywords || [],
      keywordDensity: Object.entries(keywordDensity).map(([keyword, data]) => ({
        keyword,
        count: data.count,
        density: data.density
      })),
      seoRecommendations: seoAnalysis.recommendations || [],
      readabilitySuggestions: readabilityAnalysis.suggestions || [],
      readingLevel: readabilityAnalysis.readingLevel || '',
      structure: readabilityAnalysis.structure || ''
    };

    res.json({
      message: 'Content analysis completed',
      analysis
    });

  } catch (error) {
    console.error('AI content analysis error:', error);
    res.status(500).json({ error: 'Server error during content analysis' });
  }
});

module.exports = router;
