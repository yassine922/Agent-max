import React, { useState } from 'react';
import { useApp, ContentPost } from '../context/AppContext.tsx';
import { 
  Sparkles, Send, Calendar, CheckCircle2, RefreshCw, PenTool, 
  MessageSquare, HelpCircle, FileText, ChevronRight, Hash, Eye
} from 'lucide-react';

export const ContentStudio: React.FC = () => {
  const { contentPosts, createNewPost, showToast, isLoading, setIsLoading } = useApp();

  // Create Mode states
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [platform, setPlatform] = useState<'facebook' | 'instagram' | 'multi'>('instagram');
  const [hashtagsStr, setHashtagsStr] = useState('');

  // AI Generation states
  const [aiTopic, setAiTopic] = useState('');
  const [aiTone, setAiTone] = useState('engaging');
  const [aiPlatform, setAiPlatform] = useState('instagram');
  const [aiIdeas, setAiIdeas] = useState<{ title: string; explanation: string; suggestedHashtags: string[] }[]>([]);
  const [generatedCaption, setGeneratedCaption] = useState('');

  // Rephrase helper
  const [rephraseStyle, setRephraseStyle] = useState('bold');

  // Generate multi-ideas via Gemini proxy
  const handleGenerateIdeas = async () => {
    if (!aiTopic.trim()) {
      showToast("Please enter a subject seed or theme first.", "error");
      return;
    }
    setIsLoading(true);
    setAiIdeas([]);
    try {
      const res = await fetch('/api/ai/ideas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: aiTopic, platform: aiPlatform })
      });
      if (res.ok) {
        const data = await res.json();
        setAiIdeas(data.ideas || []);
        showToast("Gemini compiled viral ideas successfully!", "success");
      } else {
        showToast("AI model failed to assemble ideas. Using fallback simulation.", "info");
      }
    } catch (e) {
      showToast("Network issue prompting ideas.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  // Generate finished social post via Gemini proxy
  const handleWriteCaption = async (themeText: string) => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/ai/write-caption', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ theme: themeText, platform: aiPlatform, tone: aiTone })
      });
      if (res.ok) {
        const data = await res.json();
        setBody(data.postText || '');
        setHashtagsStr((data.suggestedHashtags || []).join(', '));
        if (title === '') {
          setTitle(`AI: ${themeText.slice(0, 25)}...`);
        }
        showToast("Gemini wrote a responsive custom post caption!", "success");
      }
    } catch (e) {
      showToast("Writing caption failed.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  // Rephrase post body via Gemini proxy
  const handleRephrase = async () => {
    if (!body.trim()) {
      showToast("Please write or generate text to rephrase first.", "info");
      return;
    }
    setIsLoading(true);
    try {
      const res = await fetch('/api/ai/rephrase', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: body, style: rephraseStyle })
      });
      if (res.ok) {
        const data = await res.json();
        setBody(data.rephrased || body);
        showToast(`Text rephrased into ${rephraseStyle} style!`, "success");
      }
    } catch (e) {
      showToast("Rephrasing process timed out.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  // Dispatch post to store
  const handlePublishPost = async (status: 'published' | 'scheduled') => {
    if (!title.trim() || !body.trim()) {
      showToast("Post title and body text are required.", "error");
      return;
    }

    const tags = hashtagsStr
      .split(',')
      .map(t => t.trim().replace('#', ''))
      .filter(t => t.length > 0);

    const success = await createNewPost({
      title,
      body,
      platform,
      status,
      hashtags: tags,
      scheduledFor: status === 'scheduled' ? new Date(Date.now() + 2*24*60*60*1000).toISOString() : undefined
    });

    if (success) {
      setTitle('');
      setBody('');
      setHashtagsStr('');
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-xl font-bold text-white flex items-center gap-2">
          <PenTool className="w-5 h-5 text-indigo-400" />
          <span>AI Content & Creative Studio</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Draft highly-converting posts or prompt Gemini to generate headlines and ideas.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Side (L-5/12): AI Idea Engine & Generator */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-400" />
              <span>AI Research Specialist</span>
            </h2>

            <div className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Core Subject / Core Keyword</label>
                <input 
                  type="text" 
                  value={aiTopic}
                  onChange={(e) => setAiTopic(e.target.value)}
                  placeholder="e.g. Sustainable luxury fashion or fitness coaching"
                  className="bg-slate-950 border border-slate-850 rounded-lg p-2.5 w-full text-white placeholder:text-slate-600 focus:outline-hidden focus:border-indigo-500 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Target App</label>
                  <select 
                    value={aiPlatform} 
                    onChange={(e) => setAiPlatform(e.target.value)}
                    className="bg-slate-950 border border-slate-850 rounded-lg p-2.5 w-full text-white text-xs focus:outline-hidden"
                  >
                    <option value="instagram">Instagram</option>
                    <option value="facebook">Facebook</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Brand Tone</label>
                  <select 
                    value={aiTone} 
                    onChange={(e) => setAiTone(e.target.value)}
                    className="bg-slate-950 border border-slate-850 rounded-lg p-2.5 w-full text-white text-xs focus:outline-hidden"
                  >
                    <option value="engaging">Engaging & Relatable</option>
                    <option value="professional">Authority & Corporate</option>
                    <option value="bold">Bold & Provocative</option>
                    <option value="educational">Educational & Structured</option>
                  </select>
                </div>
              </div>

              <button
                onClick={handleGenerateIdeas}
                disabled={isLoading}
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-semibold flex items-center justify-center gap-1.5 transition-all disabled:opacity-50"
              >
                {isLoading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                <span>Generate Viral Concepts</span>
              </button>
            </div>
          </div>

          {/* AI Idea Output list */}
          {aiIdeas.length > 0 && (
            <div className="space-y-4 animate-fade-in text-xs">
              <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Select Concept to Write</h3>
              {aiIdeas.map((idea, index) => (
                <div 
                  key={index} 
                  className="bg-slate-900 border border-slate-850 hover:border-slate-750 p-4 rounded-xl space-y-3 cursor-pointer group transition-all"
                  onClick={() => {
                    setTitle(idea.title);
                    handleWriteCaption(idea.title + " " + idea.explanation);
                  }}
                >
                  <div className="flex justify-between items-start gap-2">
                    <span className="font-bold text-white group-hover:text-indigo-400 transition-colors">{idea.title}</span>
                    <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-indigo-400 transition-colors shrink-0" />
                  </div>
                  <p className="text-slate-400 leading-relaxed text-[11px]">{idea.explanation}</p>
                  {idea.suggestedHashtags?.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {idea.suggestedHashtags.map((tag, idx) => (
                        <span key={idx} className="text-[9px] bg-slate-950 border border-slate-800 text-slate-400 px-1.5 py-0.5 rounded-sm">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Side (L-7/12): Editor Canvas */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              <PenTool className="w-4 h-4 text-indigo-400" />
              <span>Compose Message</span>
            </h2>

            <div className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Interactive Header Title</label>
                <input 
                  type="text" 
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Sustainable Fashion - Timeless knit fabrics"
                  className="bg-slate-950 border border-slate-850 rounded-lg p-3 w-full text-white placeholder:text-slate-600 focus:outline-hidden focus:border-indigo-500 text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Social Caption Copywriting</label>
                <textarea 
                  rows={8}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="Insert copy or click on an AI concept card to write automatically..."
                  className="bg-slate-950 border border-slate-850 rounded-lg p-3 w-full text-white placeholder:text-slate-605 focus:outline-hidden focus:border-indigo-500 text-xs leading-relaxed"
                />
              </div>

              {/* Rephrasing toolbar */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 p-3 bg-slate-950/50 border border-slate-850 rounded-xl">
                <div className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                  <span className="text-[10px] text-slate-400">Rephrase this text:</span>
                  <select 
                    value={rephraseStyle}
                    onChange={(e) => setRephraseStyle(e.target.value)}
                    className="bg-slate-900 border border-slate-800 text-[10px] rounded px-1.5 py-0.5 text-white"
                  >
                    <option value="bold">Bold & Direct</option>
                    <option value="educational">Educational Insight</option>
                    <option value="professional">Polished Professional</option>
                  </select>
                </div>
                <button
                  onClick={handleRephrase}
                  disabled={isLoading}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-200 rounded px-2.5 py-1 text-[10px] font-semibold transition-colors flex items-center gap-1 shrink-0 self-end sm:self-auto"
                >
                  {isLoading ? "Running..." : "Apply Rephrase"}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Platform Target</label>
                  <select 
                    value={platform} 
                    onChange={(e: any) => setPlatform(e.target.value)}
                    className="bg-slate-950 border border-slate-850 rounded-lg p-2.5 w-full text-white text-xs focus:outline-hidden"
                  >
                    <option value="instagram">Instagram Feed</option>
                    <option value="facebook">Facebook Group / Page</option>
                    <option value="multi">Universal Cross-Post</option>
                  </select>
                </div>

                <div className="space-y-1 w-full">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Tags (comma separated)</label>
                  <input 
                    type="text" 
                    value={hashtagsStr}
                    onChange={(e) => setHashtagsStr(e.target.value)}
                    placeholder="Sustainable, OrganicLuxury"
                    className="bg-slate-950 border border-slate-850 rounded-lg p-2.5 w-full text-white text-xs focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="flex gap-3 justify-end pt-3">
                <button
                  onClick={() => handlePublishPost('scheduled')}
                  className="px-4 py-2 bg-slate-850 hover:bg-slate-800 text-slate-200 font-medium rounded-lg text-xs"
                >
                  <Calendar className="w-3.5 h-3.5 inline mr-1.5" /> Queue Schedule
                </button>
                <button
                  onClick={() => handlePublishPost('published')}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-lg text-xs"
                >
                  <Send className="w-3.5 h-3.5 inline mr-1.5" /> Publish Now
                </button>
              </div>

            </div>
          </div>

          {/* Social Studio calendar dashboard lists */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Posts Library</h3>
            <div className="space-y-3">
              {contentPosts.map((post) => (
                <div key={post.id} className="p-4 bg-slate-950 border border-slate-850 rounded-xl space-y-2 text-xs">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="font-bold text-white block">{post.title}</span>
                      <span className="text-[10px] text-slate-400">target: {post.platform}</span>
                    </div>
                    <span className={`px-2 py-0.5 text-[9px] uppercase font-bold rounded-md tracking-wider ${
                      post.status === 'published' 
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/10' 
                        : 'bg-amber-500/10 text-amber-400 border border-amber-500/10'
                    }`}>
                      {post.status}
                    </span>
                  </div>
                  <p className="text-slate-350 leading-relaxed text-[11px] whitespace-pre-wrap">{post.body}</p>
                  
                  {post.hashtags?.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-1">
                      {post.hashtags.map((tag, idx) => (
                        <span key={idx} className="text-[9px] text-indigo-400 font-medium font-mono">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
