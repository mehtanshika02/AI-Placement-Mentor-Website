import { Link } from 'react-router-dom';
import { Navbar } from '../components/navbar';

export function Privacy() {
  return (
    <div className="min-h-screen bg-bg">
      <Navbar />
      <div className="max-w-7xl mx-auto px-8 pt-32 pb-16">
        <h1 className="text-4xl font-semibold mb-4">Privacy Policy</h1>
        <p className="text-text-muted">This page is coming soon.</p>
        <Link to="/" className="text-neon-primary hover:underline mt-4 inline-block">← Back to Home</Link>
      </div>
    </div>
  );
}
