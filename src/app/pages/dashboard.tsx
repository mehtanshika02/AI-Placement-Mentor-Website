import { useId, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Navbar } from '../components/navbar';
import { Button } from '../components/button';
import { GlassCard } from '../components/glass-card';
import { TrendingUp, Target, Brain, CheckCircle2, Circle, Sparkles, FileText, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { getLatestAnalysis } from '../api'; // ✅ Import your API function

export function Dashboard() {
  const gradientId = useId().replace(/:/g, '');
  
  // ✅ State to hold your real Firebase data
  const [dbData, setDbData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  // ✅ Fetch data when dashboard loads
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const result = await getLatestAnalysis();
        if (result) {
          setDbData(result);
        }
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  // ✅ Map Firebase trend array into Recharts format dynamically
  const performanceData = dbData?.performanceTrend?.map((score: number, index: number) => ({
    date: `Test ${index + 1}`,
    score: score
  })) || [
    { date: 'No Data', score: 0 } // Fallback if brand new
  ];

  // ✅ Use real keywords from AI, fallback to static if empty
  const matchingKeywords = dbData?.matchingKeywords?.length > 0 
    ? dbData.matchingKeywords 
    : ['Analytical Thinker', 'Problem Solver', 'Team Player'];

  // ✅ Use real AI improvement suggestions, fallback to static if empty
  const improvementSuggestions = dbData?.improvementSuggestions?.length > 0
    ? dbData.improvementSuggestions.map((title: string) => ({ title, completed: false }))
    : [{ title: 'Complete Resume Optimization', completed: false }];

  // ✅ Real ATS Score
  const currentScore = dbData?.atsScore || 0;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-neon-primary animate-spin" />
      </div>
    );
  }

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
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <h1 className="text-5xl font-semibold">Your Dashboard</h1>
              <p className="text-xl text-text-muted">Track your progress and improvement</p>
            </div>
            <Link to="/confidence">
              <Button variant="secondary">
                <Brain className="w-4 h-4 mr-2" />
                Confidence Coach
              </Button>
            </Link>
          </div>

          {/* Stats Overview */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <GlassCard hover={false} className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center">
                  <Target className="w-6 h-6 text-bg" />
                </div>
                <TrendingUp className="w-5 h-5 text-success" />
              </div>
              <div>
                <div className="text-3xl font-semibold text-gradient-primary">{currentScore}</div>
                <div className="text-sm text-text-muted mt-1">Latest ATS Score</div>
              </div>
            </GlassCard>

            <GlassCard hover={false} className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-xl bg-neon-secondary/20 border border-neon-secondary/30 flex items-center justify-center">
                  <Brain className="w-6 h-6 text-neon-secondary" />
                </div>
              </div>
              <div>
                <div className="text-3xl font-semibold">{dbData?.performanceTrend?.length || 0}</div>
                <div className="text-sm text-text-muted mt-1">Total Analyses</div>
              </div>
            </GlassCard>

            <GlassCard hover={false} className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-xl bg-accent-cyan/20 border border-accent-cyan/30 flex items-center justify-center">
                  <FileText className="w-6 h-6 text-accent-cyan" />
                </div>
              </div>
              <div>
                <div className="text-3xl font-semibold">{dbData?.missingSkills?.length || 0}</div>
                <div className="text-sm text-text-muted mt-1">Missing Skills Found</div>
              </div>
            </GlassCard>

            <GlassCard hover={false} className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-xl bg-success/20 border border-success/30 flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6 text-success" />
                </div>
              </div>
              <div>
                <div className="text-3xl font-semibold">{matchingKeywords.length}</div>
                <div className="text-sm text-text-muted mt-1">Matched Keywords</div>
              </div>
            </GlassCard>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Performance Chart */}
            <div className="col-span-1 lg:col-span-2 space-y-6">
              <GlassCard hover={false} className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-semibold">Score History</h2>
                    <p className="text-sm text-text-muted mt-1">Your ATS score trend over time</p>
                  </div>
                </div>

                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={performanceData}>
                      <defs>
                        <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#00E5FF" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#00E5FF" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                      <XAxis dataKey="date" stroke="#94A3B8" style={{ fontSize: '12px' }} />
                      <YAxis stroke="#94A3B8" style={{ fontSize: '12px' }} domain={[0, 100]} />
                      <Tooltip
                        contentStyle={{
                          background: 'rgba(17, 25, 40, 0.9)',
                          border: '1px solid rgba(255,255,255,0.1)',
                          borderRadius: '12px',
                          backdropFilter: 'blur(24px)',
                          color: '#E2E8F0',
                        }}
                      />
                      <Area type="monotone" dataKey="score" stroke="#00E5FF" strokeWidth={3} fill="url(#colorScore)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </GlassCard>

              {/* Matching Keywords */}
              <GlassCard hover={false} className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
                    <Sparkles className="w-5 h-5 text-bg" />
                  </div>
                  <h2 className="text-xl font-semibold">Matched Keywords</h2>
                </div>

                <div className="flex flex-wrap gap-3">
                  {matchingKeywords.map((trait: string, idx: number) => (
                    <motion.span
                      key={idx}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: idx * 0.1 }}
                      className="px-4 py-2 rounded-xl glass border border-neon-primary/30 text-neon-primary hover:bg-surface-hover transition-all cursor-pointer"
                    >
                      {trait}
                    </motion.span>
                  ))}
                </div>
              </GlassCard>

              {/* Improvement Roadmap (AI Suggestions) */}
              <GlassCard hover={false} className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
                    <Target className="w-5 h-5 text-bg" />
                  </div>
                  <h2 className="text-xl font-semibold">AI Recommendations</h2>
                </div>

                <div className="space-y-3">
                  {improvementSuggestions.map((item: any, idx: number) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className="flex items-start gap-3 p-4 rounded-xl glass hover:bg-surface-hover transition-all cursor-pointer"
                    >
                      <Circle className="w-5 h-5 text-neon-secondary flex-shrink-0 mt-0.5" />
                      <span className="text-text">{item.title}</span>
                    </motion.div>
                  ))}
                </div>
              </GlassCard>
            </div>

            {/* Right Sidebar */}
            <div className="space-y-6">
              <GlassCard hover={false} className="space-y-4">
                <h2 className="text-xl font-semibold">ATS Match Score</h2>
                
                <div className="relative inline-block w-full flex justify-center">
                  <svg className="w-32 h-32 transform -rotate-90">
                    <circle cx="64" cy="64" r="56" stroke="rgba(255,255,255,0.1)" strokeWidth="8" fill="none" />
                    <circle
                      cx="64" cy="64" r="56" stroke={`url(#${gradientId})`} strokeWidth="8" fill="none"
                      strokeDasharray={`${(currentScore / 100) * 351.68} 351.68`} 
                      strokeLinecap="round" className="glow-blue-soft"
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
                      <div className="text-4xl font-semibold text-gradient-primary">{currentScore}</div>
                    </div>
                  </div>
                </div>

                <Link to="/resume">
                  <Button variant="secondary" className="w-full">Upload New Resume</Button>
                </Link>
              </GlassCard>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}