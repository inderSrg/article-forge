import React, { useState, useEffect } from 'react';
import { Upload, Brain, CheckCircle, Send, Settings, Globe, RotateCw, Eye, FileText, Image, Zap } from 'lucide-react';

export default function ArticleForge() {
  const [step, setStep] = useState('upload'); // upload, refining, review, publish
  const [rawContent, setRawContent] = useState('');
  const [refinedArticle, setRefinedArticle] = useState(null);
  const [isRefining, setIsRefining] = useState(false);
  const [refinedVersions, setRefinedVersions] = useState([]);
  const [currentVersion, setCurrentVersion] = useState(0);
  const [publishConfig, setPublishConfig] = useState({
    blogs: [],
    websites: [],
    governance: 'default'
  });
  const [prompt, setPrompt] = useState('');
  const [fileContent, setFileContent] = useState(null);

  // Handle file upload
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (file) {
      const text = await file.text();
      setRawContent(text);
      setFileContent({ name: file.name, size: file.size });
    }
  };

  // Process content with Claude API
  const refineArticle = async (additionalPrompt = '') => {
    setIsRefining(true);
    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 2000,
          messages: [
            {
              role: 'user',
              content: `You are an expert content strategist and journalist. Transform this raw article dump into a compelling, viral-worthy article that:

1. **Story Structure**: Identify hero, villain, challenge, and overcome pattern
2. **Audience Engagement**: Make it relatable and shareable
3. **Business Value**: Highlight ROI, turnaround time, risk mitigation
4. **Professional Standards**: Follow journalism best practices

${additionalPrompt ? `Additional instructions: ${additionalPrompt}` : ''}

Raw content:
${rawContent}

Please provide:
- A compelling headline
- A captivating opening paragraph (hook)
- Well-structured body sections with clear takeaways
- A powerful conclusion
- Key metrics or insights
- Suggested social media quotes

Format as JSON with keys: headline, openingParagraph, sections[], conclusion, keyInsights[], socialQuotes[]`
            }
          ]
        })
      });

      const data = await response.json();
      const content = data.content[0].text;
      
      try {
        const parsed = JSON.parse(content);
        const newArticle = {
          ...parsed,
          generatedAt: new Date().toLocaleString(),
          prompt: additionalPrompt || 'Initial refinement'
        };
        
        setRefinedVersions([...refinedVersions, newArticle]);
        setRefinedArticle(newArticle);
        setCurrentVersion(refinedVersions.length);
        setStep('review');
      } catch {
        alert('Processing complete. Check console for details.');
        console.log(content);
      }
    } catch (error) {
      alert('Error refining article. Check your API setup.');
      console.error(error);
    }
    setIsRefining(false);
    setPrompt('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Navigation Header */}
      <div className="sticky top-0 z-50 backdrop-blur-lg bg-black/30 border-b border-purple-500/20">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg blur opacity-75 animate-pulse"></div>
              <div className="relative bg-slate-900 px-3 py-1 rounded-lg">
                <span className="font-black text-lg bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">ArticleForge</span>
              </div>
            </div>
            <span className="text-xs font-mono text-purple-300 opacity-60">AI-Powered Publishing</span>
          </div>
          
          <div className="flex gap-2">
            {['upload', 'refining', 'review', 'publish'].map((s, i) => (
              <div key={s} className="flex items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                  step === s ? 'bg-purple-600 text-white' : 
                  ((['upload', 'refining', 'review', 'publish'].indexOf(step) > i) ? 'bg-green-600 text-white' : 'bg-slate-700 text-slate-400')
                }`}>
                  {i + 1}
                </div>
                {i < 3 && <div className="w-6 h-0.5 mx-1 bg-gradient-to-r from-purple-500 to-transparent"></div>}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* STEP 1: UPLOAD */}
        {step === 'upload' && (
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Upload Area */}
            <div className="group relative">
              <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl blur opacity-20 group-hover:opacity-40 transition-opacity"></div>
              <div className="relative bg-slate-800/50 border-2 border-dashed border-purple-500/30 rounded-2xl p-12 hover:border-purple-500/60 transition-all cursor-pointer"
                onClick={() => document.getElementById('file-input').click()}>
                <input id="file-input" type="file" onChange={handleFileUpload} className="hidden" accept=".txt,.md,.docx" />
                
                <div className="text-center space-y-4">
                  <div className="relative w-16 h-16 mx-auto">
                    <div className="absolute inset-0 bg-purple-600/20 rounded-full animate-pulse"></div>
                    <Upload className="w-16 h-16 text-purple-400 relative z-10" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white mb-2">Drop Your Content Here</h3>
                    <p className="text-sm text-slate-400 mb-4">Upload raw article, blog draft, or content notes</p>
                    {fileContent && (
                      <div className="text-xs bg-green-500/20 text-green-300 px-3 py-2 rounded-lg inline-block border border-green-500/30">
                        ✓ {fileContent.name} loaded
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Content Preview */}
            <div className="space-y-4">
              <div className="bg-slate-800/50 border border-purple-500/20 rounded-xl p-6">
                <label className="block text-sm font-semibold text-purple-300 mb-3">Or Paste Content:</label>
                <textarea
                  value={rawContent}
                  onChange={(e) => setRawContent(e.target.value)}
                  className="w-full h-64 bg-slate-900 border border-purple-500/20 rounded-lg p-4 text-slate-100 text-sm focus:outline-none focus:border-purple-500 resize-none"
                  placeholder="Paste your raw article content here..."
                />
              </div>

              {rawContent && (
                <button
                  onClick={() => refineArticle()}
                  disabled={isRefining}
                  className="w-full group relative overflow-hidden rounded-xl py-4 font-bold text-white transition-all hover:scale-105"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-600"></div>
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 bg-gradient-to-r from-pink-600 to-purple-600 transition-opacity"></div>
                  <div className="relative flex items-center justify-center gap-2">
                    {isRefining ? (
                      <>
                        <div className="animate-spin h-5 w-5 border-2 border-white border-r-transparent rounded-full"></div>
                        Refining with AI...
                      </>
                    ) : (
                      <>
                        <Brain className="w-5 h-5" />
                        Transform & Refine
                      </>
                    )}
                  </div>
                </button>
              )}
            </div>
          </div>
        )}

        {/* STEP 2: REVIEW */}
        {step === 'review' && refinedArticle && (
          <div className="space-y-6">
            {/* Article Preview */}
            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                {/* Headline */}
                <div className="bg-slate-800/50 border border-purple-500/20 rounded-xl p-8">
                  <h1 className="text-3xl lg:text-4xl font-black bg-gradient-to-r from-purple-300 to-pink-300 bg-clip-text text-transparent leading-tight">
                    {refinedArticle.headline}
                  </h1>
                  <p className="text-xs text-slate-400 mt-4">Version {currentVersion + 1} • {refinedArticle.generatedAt}</p>
                </div>

                {/* Opening */}
                <div className="bg-slate-800/50 border border-purple-500/20 rounded-xl p-6">
                  <p className="text-lg text-slate-200 leading-relaxed italic border-l-4 border-purple-500 pl-4">
                    {refinedArticle.openingParagraph}
                  </p>
                </div>

                {/* Sections */}
                {refinedArticle.sections && refinedArticle.sections.map((section, idx) => (
                  <div key={idx} className="bg-slate-800/30 border border-purple-500/10 rounded-xl p-6 hover:border-purple-500/30 transition-all">
                    <h2 className="text-xl font-bold text-purple-300 mb-3">{section.title || `Section ${idx + 1}`}</h2>
                    <p className="text-slate-300 leading-relaxed">{section.content || section}</p>
                  </div>
                ))}

                {/* Conclusion */}
                {refinedArticle.conclusion && (
                  <div className="bg-gradient-to-r from-purple-600/20 to-pink-600/20 border border-purple-500/30 rounded-xl p-6">
                    <h2 className="text-xl font-bold text-purple-300 mb-3">Conclusion</h2>
                    <p className="text-slate-200 leading-relaxed">{refinedArticle.conclusion}</p>
                  </div>
                )}

                {/* Key Insights */}
                {refinedArticle.keyInsights && (
                  <div className="bg-slate-800/50 border border-purple-500/20 rounded-xl p-6">
                    <h3 className="text-lg font-bold text-purple-300 mb-4 flex items-center gap-2">
                      <Zap className="w-5 h-5" /> Key Takeaways
                    </h3>
                    <ul className="space-y-3">
                      {refinedArticle.keyInsights.map((insight, idx) => (
                        <li key={idx} className="flex gap-3 text-slate-300">
                          <div className="text-purple-400 font-bold mt-1">→</div>
                          <span>{insight}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Social Quotes */}
                {refinedArticle.socialQuotes && (
                  <div className="bg-slate-800/50 border border-purple-500/20 rounded-xl p-6">
                    <h3 className="text-lg font-bold text-purple-300 mb-4">Social Media Quotes</h3>
                    <div className="space-y-3">
                      {refinedArticle.socialQuotes.map((quote, idx) => (
                        <div key={idx} className="bg-slate-900/50 border-l-4 border-purple-500 p-3 text-sm text-slate-300 italic">
                          "{quote}"
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Sidebar Controls */}
              <div className="lg:col-span-1 space-y-4">
                {/* Version Selector */}
                {refinedVersions.length > 1 && (
                  <div className="bg-slate-800/50 border border-purple-500/20 rounded-xl p-4">
                    <label className="text-xs font-semibold text-purple-300 block mb-3">Versions</label>
                    <select
                      value={currentVersion}
                      onChange={(e) => {
                        const idx = parseInt(e.target.value);
                        setCurrentVersion(idx);
                        setRefinedArticle(refinedVersions[idx]);
                      }}
                      className="w-full bg-slate-900 border border-purple-500/20 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-purple-500"
                    >
                      {refinedVersions.map((v, i) => (
                        <option key={i} value={i}>
                          Version {i + 1}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Improvement Prompts */}
                <div className="bg-slate-800/50 border border-purple-500/20 rounded-xl p-4 space-y-3">
                  <label className="text-xs font-semibold text-purple-300 block">Improve This Version</label>
                  <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Add more storytelling...
Make it more business-focused...
Include CEO perspective..."
                    className="w-full h-24 bg-slate-900 border border-purple-500/20 rounded-lg p-2 text-xs text-slate-200 focus:outline-none focus:border-purple-500 resize-none"
                  />
                  <button
                    onClick={() => refineArticle(prompt)}
                    disabled={isRefining || !prompt.trim()}
                    className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-slate-700 text-white px-3 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center justify-center gap-2"
                  >
                    <RotateCw className="w-4 h-4" />
                    Generate New Version
                  </button>
                </div>

                {/* Actions */}
                <div className="space-y-3 pt-4 border-t border-purple-500/20">
                  <button
                    onClick={() => setStep('publish')}
                    className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white px-4 py-3 rounded-lg font-bold transition-all flex items-center justify-center gap-2"
                  >
                    <CheckCircle className="w-5 h-5" />
                    Approve & Publish
                  </button>
                  <button
                    onClick={() => setStep('upload')}
                    className="w-full bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors"
                  >
                    Start Over
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: PUBLISH */}
        {step === 'publish' && refinedArticle && (
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Configuration */}
            <div className="space-y-6">
              <div className="bg-slate-800/50 border border-purple-500/20 rounded-xl p-6">
                <h2 className="text-xl font-bold text-purple-300 mb-4 flex items-center gap-2">
                  <Settings className="w-5 h-5" />
                  Publish Configuration
                </h2>
                
                <div className="space-y-4">
                  {/* Governance */}
                  <div>
                    <label className="text-sm font-semibold text-purple-300 block mb-2">Governance Rules</label>
                    <select
                      value={publishConfig.governance}
                      onChange={(e) => setPublishConfig({ ...publishConfig, governance: e.target.value })}
                      className="w-full bg-slate-900 border border-purple-500/20 rounded-lg px-4 py-2 text-slate-200 focus:outline-none focus:border-purple-500"
                    >
                      <option value="default">Standard Publishing</option>
                      <option value="strict">Strict Review Required</option>
                      <option value="brand">Brand Guidelines Only</option>
                      <option value="compliance">Full Compliance Check</option>
                    </select>
                  </div>

                  {/* Blog Platforms */}
                  <div>
                    <label className="text-sm font-semibold text-purple-300 block mb-3">Publish to Blogs</label>
                    <div className="space-y-2">
                      {['Medium', 'Dev.to', 'Substack', 'Ghost', 'WordPress'].map(platform => (
                        <label key={platform} className="flex items-center gap-3 text-slate-300 hover:text-purple-300 cursor-pointer">
                          <input
                            type="checkbox"
                            onChange={(e) => {
                              if (e.target.checked) {
                                setPublishConfig({
                                  ...publishConfig,
                                  blogs: [...publishConfig.blogs, platform]
                                });
                              } else {
                                setPublishConfig({
                                  ...publishConfig,
                                  blogs: publishConfig.blogs.filter(p => p !== platform)
                                });
                              }
                            }}
                            className="w-4 h-4 accent-purple-600"
                          />
                          <span className="text-sm">{platform}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Websites */}
                  <div>
                    <label className="text-sm font-semibold text-purple-300 block mb-3">Publish to Websites</label>
                    <div className="space-y-2">
                      {['Company Blog', 'Knowledge Base', 'News Section', 'Resource Hub', 'LinkedIn Article'].map(platform => (
                        <label key={platform} className="flex items-center gap-3 text-slate-300 hover:text-purple-300 cursor-pointer">
                          <input
                            type="checkbox"
                            onChange={(e) => {
                              if (e.target.checked) {
                                setPublishConfig({
                                  ...publishConfig,
                                  websites: [...publishConfig.websites, platform]
                                });
                              } else {
                                setPublishConfig({
                                  ...publishConfig,
                                  websites: publishConfig.websites.filter(p => p !== platform)
                                });
                              }
                            }}
                            className="w-4 h-4 accent-purple-600"
                          />
                          <span className="text-sm">{platform}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Publishing Summary */}
            <div className="space-y-6">
              <div className="bg-gradient-to-br from-purple-600/20 to-pink-600/20 border border-purple-500/30 rounded-xl p-6">
                <h3 className="text-lg font-bold text-purple-300 mb-4 flex items-center gap-2">
                  <Globe className="w-5 h-5" />
                  Publishing Summary
                </h3>
                
                <div className="space-y-4">
                  <div>
                    <p className="text-xs text-slate-400 mb-2">Article</p>
                    <p className="text-sm text-slate-200 font-semibold">{refinedArticle.headline}</p>
                  </div>
                  
                  <div className="pt-4 border-t border-purple-500/20">
                    <p className="text-xs text-slate-400 mb-2">Selected Blogs ({publishConfig.blogs.length})</p>
                    <div className="flex flex-wrap gap-2">
                      {publishConfig.blogs.length > 0 ? (
                        publishConfig.blogs.map(blog => (
                          <span key={blog} className="text-xs bg-purple-600/30 text-purple-300 px-3 py-1 rounded-full border border-purple-500/50">
                            {blog}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-slate-500">None selected</span>
                      )}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-purple-500/20">
                    <p className="text-xs text-slate-400 mb-2">Selected Websites ({publishConfig.websites.length})</p>
                    <div className="flex flex-wrap gap-2">
                      {publishConfig.websites.length > 0 ? (
                        publishConfig.websites.map(site => (
                          <span key={site} className="text-xs bg-pink-600/30 text-pink-300 px-3 py-1 rounded-full border border-pink-500/50">
                            {site}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-slate-500">None selected</span>
                      )}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-purple-500/20">
                    <p className="text-xs text-slate-400 mb-2">Governance</p>
                    <p className="text-sm text-slate-200 capitalize">{publishConfig.governance}</p>
                  </div>
                </div>
              </div>

              {/* Final Actions */}
              <div className="space-y-3">
                <button
                  onClick={() => {
                    alert(`✨ Publishing to:\n\nBlogs: ${publishConfig.blogs.join(', ') || 'None'}\nWebsites: ${publishConfig.websites.join(', ') || 'None'}\n\nGovernance: ${publishConfig.governance}\n\nIn production, this would sync with your publishing APIs.`);
                  }}
                  className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white px-6 py-4 rounded-lg font-bold transition-all flex items-center justify-center gap-2 text-lg"
                >
                  <Send className="w-6 h-6" />
                  Publish Now
                </button>
                <button
                  onClick={() => setStep('review')}
                  className="w-full bg-slate-700 hover:bg-slate-600 text-white px-6 py-2 rounded-lg font-semibold transition-colors flex items-center justify-center gap-2"
                >
                  <Eye className="w-5 h-5" />
                  Back to Review
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
