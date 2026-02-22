/**
 * ArticleForge API Integration Module
 * Handles Claude API calls, publishing integrations, and storage
 */

// ============================================
// CLAUDE API SERVICE
// ============================================

export const claudeService = {
  // Refine article content using Claude
  async refineArticle(rawContent, additionalPrompt = '', apiKey) {
    const systemPrompt = `You are an expert content strategist, journalist, and business communicator. Your role is to transform raw, unstructured content into compelling, publication-ready articles that:

1. **Identify Story Structure**: Find or create the hero, villain, challenge, and overcome narrative arc
2. **Business Focus**: Emphasize ROI, risk mitigation, value, turnaround time, and stakeholder benefits
3. **Professional Standards**: Follow journalism best practices with clear, engaging prose
4. **Governance Compliance**: Ensure content meets regulatory and brand guidelines
5. **Virality Factor**: Make content shareable and emotionally resonant

When refining, consider:
- Who is the hero (protagonist/solution)?
- Who/what is the villain (obstacle/problem)?
- What is the challenge (journey/transformation)?
- What is the outcome/overcome (resolution/value)?
- What metrics matter (time, money, risk, capabilities)?
- Who are the stakeholders and what do they care about?`;

    const userPrompt = `Transform this raw content into a polished article. Format as JSON with these keys:
- headline (compelling, under 60 chars)
- openingParagraph (hook that captures attention)
- sections (array of {title, content})
- conclusion (powerful wrap-up)
- keyInsights (array of 5-7 key takeaways)
- socialQuotes (array of 3-4 shareable quotes)
${additionalPrompt ? `\nAdditional instructions: ${additionalPrompt}` : ''}

RAW CONTENT:
${rawContent}`;

    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
          'anthropic-version': '2023-06-01'
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 4000,
          system: systemPrompt,
          messages: [
            { role: 'user', content: userPrompt }
          ]
        })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(`Claude API error: ${error.error.message}`);
      }

      const data = await response.json();
      const content = data.content[0].text;

      // Extract JSON from response
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('Could not parse JSON response from Claude');
      }

      const parsed = JSON.parse(jsonMatch[0]);
      return {
        success: true,
        data: parsed,
        usage: {
          inputTokens: data.usage.input_tokens,
          outputTokens: data.usage.output_tokens
        }
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        details: error
      };
    }
  },

  // Analyze content for story patterns
  async analyzeStoryPattern(content, apiKey) {
    const prompt = `Analyze this content for narrative elements and return JSON:
{
  "hero": "who/what solves the problem",
  "villain": "obstacle or problem",
  "challenge": "the transformation journey",
  "overcome": "the resolution/outcome",
  "keyValue": "primary benefit",
  "targetAudience": "who cares most",
  "urgency": "why now",
  "metrics": ["measurable outcomes"]
}

Content:
${content}`;

    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
          'anthropic-version': '2023-06-01'
        },
        body: JSON.stringify({
          model: 'claude-opus-4-5-20251101', // Cheaper model for analysis
          max_tokens: 1000,
          messages: [{ role: 'user', content: prompt }]
        })
      });

      if (!response.ok) throw new Error('API error');
      const data = await response.json();
      const jsonMatch = data.content[0].text.match(/\{[\s\S]*\}/);
      return JSON.parse(jsonMatch[0]);
    } catch (error) {
      console.error('Story analysis failed:', error);
      return null;
    }
  }
};

// ============================================
// PUBLISHING SERVICE
// ============================================

export const publishingService = {
  // Publish to Medium
  async publishToMedium(article, config) {
    const { apiKey, userId } = config;

    try {
      const response = await fetch(`https://api.medium.com/v1/users/${userId}/posts`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          title: article.headline,
          contentFormat: 'html',
          content: this._convertToHtml(article),
          publishStatus: article.publishStatus || 'draft',
          tags: article.tags || [],
          canonicalUrl: article.canonicalUrl || ''
        })
      });

      if (!response.ok) throw new Error('Medium API error');
      const data = await response.json();
      return { success: true, url: data.data.url, platform: 'Medium' };
    } catch (error) {
      return { success: false, error: error.message, platform: 'Medium' };
    }
  },

  // Publish to Dev.to
  async publishToDevTo(article, config) {
    const { apiKey } = config;

    try {
      const response = await fetch('https://dev.to/api/articles', {
        method: 'POST',
        headers: {
          'api-key': apiKey,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          article: {
            title: article.headline,
            body_markdown: this._convertToMarkdown(article),
            published: article.published || false,
            tags: article.tags || [],
            canonical_url: article.canonicalUrl || ''
          }
        })
      });

      if (!response.ok) throw new Error('Dev.to API error');
      const data = await response.json();
      return { success: true, url: `https://dev.to/${data.user.username}/${data.slug}`, platform: 'Dev.to' };
    } catch (error) {
      return { success: false, error: error.message, platform: 'Dev.to' };
    }
  },

  // Publish to WordPress
  async publishToWordPress(article, config) {
    const { siteUrl, username, password } = config;

    try {
      const auth = btoa(`${username}:${password}`);
      
      const response = await fetch(`${siteUrl}/wp-json/wp/v2/posts`, {
        method: 'POST',
        headers: {
          'Authorization': `Basic ${auth}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          title: article.headline,
          content: this._convertToHtml(article),
          status: article.status || 'draft',
          tags: article.tags || [],
          categories: article.categories || []
        })
      });

      if (!response.ok) throw new Error('WordPress API error');
      const data = await response.json();
      return { success: true, url: data.link, platform: 'WordPress' };
    } catch (error) {
      return { success: false, error: error.message, platform: 'WordPress' };
    }
  },

  // Publish to custom webhook (your own backend)
  async publishToCustom(article, config) {
    const { webhookUrl } = config;

    try {
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          headline: article.headline,
          content: article.sections || [],
          conclusion: article.conclusion,
          metadata: {
            insights: article.keyInsights,
            quotes: article.socialQuotes,
            publishedAt: new Date().toISOString()
          }
        })
      });

      if (!response.ok) throw new Error('Webhook error');
      const data = await response.json();
      return { success: true, data, platform: 'Custom' };
    } catch (error) {
      return { success: false, error: error.message, platform: 'Custom' };
    }
  },

  // Convert article to HTML
  _convertToHtml(article) {
    let html = `<h1>${article.headline}</h1>\n`;
    html += `<p>${article.openingParagraph}</p>\n`;

    if (article.sections) {
      article.sections.forEach(section => {
        html += `<h2>${section.title || 'Section'}</h2>\n`;
        html += `<p>${section.content}</p>\n`;
      });
    }

    if (article.conclusion) {
      html += `<h2>Conclusion</h2>\n`;
      html += `<p>${article.conclusion}</p>\n`;
    }

    if (article.keyInsights) {
      html += `<h2>Key Takeaways</h2>\n<ul>\n`;
      article.keyInsights.forEach(insight => {
        html += `<li>${insight}</li>\n`;
      });
      html += `</ul>\n`;
    }

    return html;
  },

  // Convert article to Markdown
  _convertToMarkdown(article) {
    let md = `# ${article.headline}\n\n`;
    md += `${article.openingParagraph}\n\n`;

    if (article.sections) {
      article.sections.forEach(section => {
        md += `## ${section.title || 'Section'}\n\n`;
        md += `${section.content}\n\n`;
      });
    }

    if (article.conclusion) {
      md += `## Conclusion\n\n${article.conclusion}\n\n`;
    }

    if (article.keyInsights) {
      md += `## Key Takeaways\n\n`;
      article.keyInsights.forEach(insight => {
        md += `- ${insight}\n`;
      });
      md += '\n';
    }

    return md;
  }
};

// ============================================
// LOCAL STORAGE SERVICE
// ============================================

export const storageService = {
  // Save article draft
  async saveDraft(article, articleId) {
    try {
      const db = await this._openDB();
      const tx = db.transaction('articles', 'readwrite');
      await tx.store.put({
        id: articleId || Date.now().toString(),
        ...article,
        savedAt: new Date().toISOString(),
        synced: false
      });
      return { success: true, id: articleId };
    } catch (error) {
      localStorage.setItem(`draft_${articleId || 'new'}`, JSON.stringify(article));
      return { success: true, id: articleId };
    }
  },

  // Load article draft
  async loadDraft(articleId) {
    try {
      const db = await this._openDB();
      return await db.get('articles', articleId);
    } catch {
      const data = localStorage.getItem(`draft_${articleId}`);
      return data ? JSON.parse(data) : null;
    }
  },

  // List all drafts
  async listDrafts() {
    try {
      const db = await this._openDB();
      return await db.getAll('articles');
    } catch {
      const drafts = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key.startsWith('draft_')) {
          drafts.push(JSON.parse(localStorage.getItem(key)));
        }
      }
      return drafts;
    }
  },

  // Delete draft
  async deleteDraft(articleId) {
    try {
      const db = await this._openDB();
      await db.delete('articles', articleId);
    } catch {
      localStorage.removeItem(`draft_${articleId}`);
    }
    return { success: true };
  },

  // Queue for publishing (when offline)
  async queueForPublishing(article, platforms) {
    const queue = JSON.parse(localStorage.getItem('publish_queue') || '[]');
    queue.push({
      articleId: article.id,
      headline: article.headline,
      platforms,
      queuedAt: new Date().toISOString(),
      synced: false
    });
    localStorage.setItem('publish_queue', JSON.stringify(queue));
  },

  // Get pending publishes
  async getPendingPublishes() {
    return JSON.parse(localStorage.getItem('publish_queue') || '[]');
  },

  // IndexedDB helper
  async _openDB() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open('ArticleForgeDB', 1);
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        if (!db.objectStoreNames.contains('articles')) {
          db.createObjectStore('articles', { keyPath: 'id' });
        }
      };
    });
  }
};

// ============================================
// GOVERNANCE & VALIDATION
// ============================================

export const governanceService = {
  // Check content against governance rules
  validateContent(article, rules = 'default') {
    const errors = [];
    const warnings = [];

    // Standard checks (all rules)
    if (!article.headline || article.headline.length < 10) {
      errors.push('Headline must be at least 10 characters');
    }

    if (!article.openingParagraph || article.openingParagraph.length < 50) {
      errors.push('Opening paragraph must engage reader');
    }

    if (!article.keyInsights || article.keyInsights.length < 3) {
      warnings.push('Consider adding more key insights');
    }

    // Strict rules
    if (rules === 'strict') {
      if (!article.sections || article.sections.length < 3) {
        errors.push('Article must have at least 3 sections');
      }

      if (!article.conclusion) {
        errors.push('Conclusion is required');
      }

      // Check for storytelling elements
      const content = `${article.headline} ${article.openingParagraph}`;
      if (!this._hasStoryElements(content)) {
        warnings.push('Consider improving narrative flow');
      }
    }

    // Brand guidelines
    if (rules === 'brand') {
      const restrictedWords = ['fake', 'guarantee', 'amazing', 'shocking'];
      const contentStr = JSON.stringify(article).toLowerCase();
      restrictedWords.forEach(word => {
        if (contentStr.includes(word)) {
          warnings.push(`Consider replacing "${word}" - may not align with brand voice`);
        }
      });
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings,
      score: Math.max(0, 100 - (errors.length * 20 + warnings.length * 5))
    };
  },

  // Check for story elements
  _hasStoryElements(content) {
    const elements = {
      challenge: /challenge|problem|issue|obstacle/i,
      solution: /solution|approach|strategy|overcome/i,
      value: /value|benefit|outcome|result/i,
      action: /do|implement|build|create|transform/i
    };

    return Object.values(elements).filter(regex => regex.test(content)).length >= 2;
  }
};

// ============================================
// EXPORT UTILITIES
// ============================================

export const exportService = {
  // Export as JSON
  exportJSON(article) {
    const json = JSON.stringify(article, null, 2);
    this._download(json, `${article.headline.slice(0, 20)}.json`, 'application/json');
  },

  // Export as Markdown
  exportMarkdown(article) {
    const md = publishingService._convertToMarkdown(article);
    this._download(md, `${article.headline.slice(0, 20)}.md`, 'text/markdown');
  },

  // Export as HTML
  exportHTML(article) {
    const html = publishingService._convertToHtml(article);
    this._download(html, `${article.headline.slice(0, 20)}.html`, 'text/html');
  },

  // Download helper
  _download(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }
};

export default {
  claudeService,
  publishingService,
  storageService,
  governanceService,
  exportService
};
