import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '../components/navbar';
import { Button } from '../components/button';
import { Textarea } from '../components/textarea';
import { GlassCard } from '../components/glass-card';
import { Upload, FileText, CheckCircle2, Sparkles, Target, Loader2, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { analyzeResume } from '../api'; // ✅ Fixed import name

export function ResumeAnalyzer() {
  const navigate = useNavigate();
  const [file, setFile] = useState<File | null>(null);
  const [jobDescription, setJobDescription] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && (droppedFile.type === 'application/pdf' || droppedFile.name.endsWith('.pdf'))) {
      setFile(droppedFile);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
    }
  };

  // ✅ Fixed handleAnalyze function with try/catch and proper state management
  const handleAnalyze = async () => {
    if (!file) {
      setError('Please upload a resume.');
      return;
    }
    
    const jd = jobDescription.trim();
    if (!jd) {
      setError('Please enter a job description for accurate analysis.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const result = await analyzeResume(file, jd);

      setIsLoading(false);

      if (result && result.success && result.data) {
        navigate('/resume-results', { state: { analysisData: result.data } });
      } else {
        setError(result?.error || 'Analysis failed. The server did not return valid data.');
      }
    } catch (err: unknown) {
      setIsLoading(false);
      const msg = err instanceof Error ? err.message : "Failed to connect to the server. Is it running?";
      const friendly = /JSON\.parse|unexpected character/i.test(msg)
        ? "Server returned invalid response. Is the backend running on port 5000?"
        : msg;
      setError(friendly);
      console.error("Analysis caught an error:", err);
    }
  };

  return (
    <div className="min-h-screen bg-bg">
      <Navbar />

      <div className="max-w-7xl mx-auto px-8 pt-32 pb-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-8"
        >
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-neon-primary/30">
              <FileText className="w-4 h-4 text-neon-primary" />
              <span className="text-sm text-text-muted">AI-Powered Analysis</span>
            </div>
            <h1 className="text-5xl font-semibold">Resume Analyzer</h1>
            <p className="text-xl text-text-muted">
              Upload your resume and job description to get AI-powered insights and recommendations
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left - Upload Section */}
            <div className="col-span-1 lg:col-span-2 space-y-6">
              <GlassCard hover={false} className="space-y-6">
                <div>
                  <h3 className="text-xl font-semibold mb-2">Upload Resume</h3>
                  <p className="text-sm text-text-muted">PDF format, max 5MB</p>
                </div>

                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  className={`
                    relative border-2 border-dashed rounded-2xl p-12 text-center transition-all duration-300
                    ${isDragging ? 'border-neon-primary bg-neon-primary/5 glow-blue-soft' : 'border-border hover:border-neon-primary/50'}
                    ${file ? 'border-success' : ''}
                  `}
                >
                  <input
                    type="file"
                    accept=".pdf"
                    onChange={handleFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />

                  {file ? (
                    <div className="space-y-4">
                      <div className="w-16 h-16 mx-auto rounded-2xl bg-success/20 flex items-center justify-center">
                        <CheckCircle2 className="w-8 h-8 text-success" />
                      </div>
                      <div>
                        <p className="text-lg font-medium">{file.name}</p>
                        <p className="text-sm text-text-muted mt-1">
                          {(file.size / 1024).toFixed(2)} KB
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setFile(null);
                        }}
                        className="text-sm text-error hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="w-16 h-16 mx-auto rounded-2xl glass flex items-center justify-center border border-neon-primary/30">
                        <Upload className="w-8 h-8 text-neon-primary" />
                      </div>
                      <div>
                        <p className="text-lg font-medium">
                          Drag & drop your resume here
                        </p>
                        <p className="text-sm text-text-muted mt-1">
                          or click to browse files
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </GlassCard>

              <GlassCard hover={false} className="space-y-4">
                <div>
                  <h3 className="text-xl font-semibold mb-2">Job Description (Required)</h3>
                  <p className="text-sm text-text-muted">Paste the job posting for accurate ATS matching</p>
                </div>

                <Textarea
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Paste job description here..."
                  rows={8}
                />
              </GlassCard>

              {error && (
                <div className="flex items-center gap-3 p-4 rounded-xl glass border border-error/30 text-error">
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  <p>{error}</p>
                </div>
              )}

              <Button
                variant="primary"
                onClick={handleAnalyze}
                disabled={!file || !jobDescription.trim() || isLoading}
                className="w-full py-4 text-lg"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 inline mr-2 animate-spin" />
                    Analyzing... (this may take 1–2 minutes)
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5 inline mr-2" />
                    Analyze Resume
                  </>
                )}
              </Button>
            </div>

            {/* Right - Info Cards */}
            <div className="space-y-6">
              <GlassCard hover={false} className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
                    <Target className="w-5 h-5 text-bg" />
                  </div>
                  <h3 className="text-lg font-semibold">How it works</h3>
                </div>

                <ul className="space-y-3 text-sm text-text-muted">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-neon-primary mt-0.5 flex-shrink-0" />
                    <span>AI analyzes your resume structure and content</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-neon-primary mt-0.5 flex-shrink-0" />
                    <span>Checks ATS compatibility and keyword matching</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-neon-primary mt-0.5 flex-shrink-0" />
                    <span>Provides actionable improvement suggestions</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-neon-primary mt-0.5 flex-shrink-0" />
                    <span>Matches against job description requirements</span>
                  </li>
                </ul>
              </GlassCard>

              <GlassCard hover={false} className="space-y-4">
                <h3 className="text-lg font-semibold">Pro Tips</h3>

                <div className="flex flex-wrap gap-2">
                  {[
                    'Action Verbs',
                    'Quantify Results',
                    'Keywords',
                    'Clear Format',
                    'No Typos',
                    'Relevant Skills',
                  ].map((tip) => (
                    <span
                      key={tip}
                      className="px-3 py-1.5 text-xs rounded-lg glass border border-neon-secondary/30 text-neon-secondary"
                    >
                      {tip}
                    </span>
                  ))}
                </div>
              </GlassCard>

              <GlassCard hover={false} className="bg-gradient-to-br from-neon-primary/10 to-neon-secondary/10 border-neon-primary/20">
                <div className="space-y-3">
                  <Sparkles className="w-8 h-8 text-neon-primary" />
                  <h3 className="text-lg font-semibold">Premium Feature</h3>
                  <p className="text-sm text-text-muted">
                    Get AI-generated resume improvements and personalized suggestions
                  </p>
                  <Button variant="secondary" className="w-full">
                    Upgrade Now
                  </Button>
                </div>
              </GlassCard>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}