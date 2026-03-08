import { useId } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Navbar } from '../components/navbar';
import { Button } from '../components/button';
import { GlassCard } from '../components/glass-card';
import { CheckCircle2, Sparkles, Download, FileEdit, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';

type AnalysisData = {
  atsScore: number;
  matchingKeywords: string[];
  missingSkills: string[];
  improvementSuggestions: string[];
};

export function ResumeResults() {
  const gradientId = useId().replace(/:/g, '');
  const location = useLocation();
  const analysisData = location.state?.analysisData as AnalysisData | undefined;

  // Redirect if no data (user came directly to this page)
  if (!analysisData) {
    return (
      <div className="min-h-screen bg-bg">
        <Navbar />
        <div className="max-w-7xl mx-auto px-8 pt-32 pb-16">
          <GlassCard hover={false} className="space-y-4 max-w-xl">
            <div className="flex items-center gap-3 text-warning">
              <AlertCircle className="w-8 h-8" />
              <h2 className="text-xl font-semibold">No analysis data</h2>
            </div>
            <p className="text-text-muted">Please upload your resume and run an analysis first.</p>
            <Link to="/resume">
              <Button variant="primary">Go to Resume Analyzer</Button>
            </Link>
          </GlassCard>
        </div>
      </div>
    );
  }

  const atsScore = analysisData.atsScore ?? 0;
  const matchedKeywords = analysisData.matchingKeywords ?? [];
  const missingKeywords = analysisData.missingSkills ?? [];
  const suggestions = [
    {
      category: 'AI Recommendations',
      items: analysisData.improvementSuggestions ?? [],
    },
  ].filter((s) => s.items.length > 0);

  const totalKeywords = matchedKeywords.length + missingKeywords.length;
  const keywordMatchScore = totalKeywords > 0
    ? Math.round((matchedKeywords.length / totalKeywords) * 100)
    : atsScore;

  const skillScores = [
    { name: 'ATS Compatibility', score: atsScore, color: 'neon-primary' },
    { name: 'Keyword Match', score: Math.min(100, keywordMatchScore), color: 'neon-secondary' },
    { name: 'Content Quality', score: Math.min(100, Math.round(atsScore * 0.95)), color: 'accent-cyan' },
  ];

  return (
    <div className="min-h-screen bg-bg">
      <Navbar />

      <div className="max-w-7xl mx-auto px-8 pt-32 pb-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-8"
        >
          {/* Header */}
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-success/30">
              <CheckCircle2 className="w-4 h-4 text-success" />
              <span className="text-sm text-text-muted">Analysis Complete</span>
            </div>
            <h1 className="text-5xl font-semibold">Resume Analysis Results</h1>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <GlassCard hover={false} className="text-center space-y-4">
                <div className="relative inline-block">
                  <svg className="w-32 h-32 transform -rotate-90">
                    <circle
                      cx="64"
                      cy="64"
                      r="56"
                      stroke="rgba(255,255,255,0.1)"
                      strokeWidth="8"
                      fill="none"
                    />
                    <circle
                      cx="64"
                      cy="64"
                      r="56"
                      stroke={`url(#${gradientId})`}
                      strokeWidth="8"
                      fill="none"
                      strokeDasharray={`${(atsScore / 100) * 351.68} 351.68`}
                      strokeLinecap="round"
                      className="glow-blue-soft"
                    />
                    <defs>
                      <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#00E5FF" />
                        <stop offset="100%" stopColor="#8B5CF6" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                      <div className="text-4xl font-semibold text-gradient-primary">{atsScore}</div>
                      <div className="text-xs text-text-muted">/ 100</div>
                    </div>
                  </div>
                </div>
                <div>
                  <h3 className="text-xl font-semibold">ATS Score</h3>
                  <p className="text-sm text-text-muted mt-1">Good compatibility</p>
                </div>
              </GlassCard>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <GlassCard hover={false} className="space-y-4">
                <h3 className="text-xl font-semibold">Keyword Match</h3>
                
                <div className="space-y-3">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-text-muted">Matched</span>
                      <span className="text-sm font-medium text-success">{matchedKeywords.length}</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {matchedKeywords.slice(0, 4).map((keyword) => (
                        <span
                          key={keyword}
                          className="px-2 py-1 text-xs rounded-lg glass border border-success/30 text-success"
                        >
                          {keyword}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-text-muted">Missing</span>
                      <span className="text-sm font-medium text-warning">{missingKeywords.length}</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {missingKeywords.map((keyword) => (
                        <span
                          key={keyword}
                          className="px-2 py-1 text-xs rounded-lg glass border border-warning/30 text-warning"
                        >
                          {keyword}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </GlassCard>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <GlassCard hover={false} className="space-y-4">
                <h3 className="text-xl font-semibold">Actions</h3>
                <div className="space-y-3">
                  <Button variant="primary" className="w-full justify-center">
                    <FileEdit className="w-4 h-4 mr-2" />
                    Improve Resume
                  </Button>
                  <Button variant="secondary" className="w-full justify-center">
                    <Download className="w-4 h-4 mr-2" />
                    Export Report
                  </Button>
                  <Link to="/interview" className="block">
                    <Button variant="ghost" className="w-full justify-center">
                      <Sparkles className="w-4 h-4 mr-2" />
                      Start Mock Interview
                    </Button>
                  </Link>
                </div>
              </GlassCard>
            </motion.div>
          </div>

          <div className="grid grid-cols-3 gap-8">
            {/* Suggestions */}
            <div className="col-span-2 space-y-6">
              <h2 className="text-2xl font-semibold">AI Suggestions</h2>
              
              {suggestions.map((section, idx) => (
                <motion.div
                  key={section.category}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 + idx * 0.1 }}
                >
                  <GlassCard hover={false} className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
                        <AlertCircle className="w-5 h-5 text-bg" />
                      </div>
                      <h3 className="text-lg font-semibold">{section.category}</h3>
                    </div>

                    <ul className="space-y-3">
                      {section.items.map((item, itemIdx) => (
                        <li key={itemIdx} className="flex items-start gap-3 text-text-muted">
                          <CheckCircle2 className="w-5 h-5 text-neon-primary mt-0.5 flex-shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </GlassCard>
                </motion.div>
              ))}
            </div>

            {/* Skill Breakdown */}
            <div className="space-y-6">
              <h2 className="text-2xl font-semibold">Skill Assessment</h2>
              
              <GlassCard hover={false} className="space-y-6">
                {skillScores.map((skill, idx) => (
                  <motion.div
                    key={skill.name}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.6 + idx * 0.1 }}
                    className="space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">{skill.name}</span>
                      <span className="text-sm text-text-muted">{skill.score}%</span>
                    </div>
                    <div className="h-2 bg-surface rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${skill.score}%` }}
                        transition={{ delay: 0.6 + idx * 0.1, duration: 0.8 }}
                        className={`h-full bg-${skill.color} glow-blue-soft`}
                        style={{
                          background: skill.color === 'neon-primary' 
                            ? 'linear-gradient(90deg, #00E5FF 0%, #22D3EE 100%)'
                            : skill.color === 'neon-secondary'
                            ? 'linear-gradient(90deg, #8B5CF6 0%, #A78BFA 100%)'
                            : 'linear-gradient(90deg, #22D3EE 0%, #06B6D4 100%)',
                        }}
                      />
                    </div>
                  </motion.div>
                ))}
              </GlassCard>

              <GlassCard hover={false} className="bg-gradient-to-br from-neon-primary/10 to-neon-secondary/10 border-neon-primary/20 space-y-4">
                <Sparkles className="w-8 h-8 text-neon-primary" />
                <h3 className="text-lg font-semibold">Ready for Next Step?</h3>
                <p className="text-sm text-text-muted">
                  Practice your interview skills with our AI-powered mock interview system
                </p>
                <Link to="/interview">
                  <Button variant="secondary" className="w-full">
                    Start Interview
                  </Button>
                </Link>
              </GlassCard>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
