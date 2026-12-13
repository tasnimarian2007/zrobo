import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ShieldCheck, Check, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { EducationLevel, onboardingSchema } from '../types/connect';

const SUGGESTED_SKILLS = [
  'ROS 2',
  'ESP32',
  'Arduino',
  'Python',
  'C++',
  'STM32',
  'PCB Design',
  'CAD',
  'OpenCV',
  'LiDAR SLAM',
  'KiCad',
  'Motor Control',
];

export function OnboardingModal() {
  const { user, completeOnboarding, signOut } = useAuth();
  const [username, setUsername] = useState(
    (user?.displayName || 'engineer')
      .toLowerCase()
      .replace(/[^a-z0-9_]+/g, '_')
      .replace(/^[^a-z]+/, 'z_')
      .slice(0, 24),
  );
  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [country, setCountry] = useState('');
  const [birthYear, setBirthYear] = useState<string>('2005');
  const [headline, setHeadline] = useState('');
  const [school, setSchool] = useState('');
  const [educationLevel, setEducationLevel] = useState<EducationLevel>('undergraduate');
  const [skills, setSkills] = useState<string[]>(['ROS 2', 'Python']);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const parsedYear = Number(birthYear);
  const currentYear = new Date().getFullYear();
  const isMinorPreview = !Number.isNaN(parsedYear) && currentYear - parsedYear >= 13 && currentYear - parsedYear < 18;

  const toggleSkill = (s: string) => {
    setSkills((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : prev.length < 20 ? [...prev, s] : prev));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const check = onboardingSchema.safeParse({
      username,
      displayName,
      country,
      birthYear: Number(birthYear),
      headline,
      school,
      educationLevel,
      skills,
      acceptTerms,
    });

    if (!check.success) {
      setError(check.error.issues[0]?.message || 'Please check the form fields.');
      return;
    }

    setSubmitting(true);
    const res = await completeOnboarding(check.data);
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error || 'Unable to complete onboarding.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/35 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        className="surface-card max-w-xl w-full rounded-2xl p-6 sm:p-8 my-8"
      >
        <div className="mb-6">
          <p className="text-xs font-medium text-blue-600 mb-1.5">Google-verified member onboarding</p>
          <h2 className="text-2xl font-bold text-slate-950 tracking-tight">Set up your ZRobo Engineer Profile</h2>
          <p className="text-sm text-slate-500 mt-1.5">
            Your Google email is stored privately and never shown publicly on your profile.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">Unique username</label>
              <div className="relative">
                <span className="absolute left-3.5 top-2.5 text-sm text-slate-400">@</span>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value.toLowerCase())}
                  placeholder="your_handle"
                  className="w-full pl-8 pr-3.5 py-2 text-sm rounded-xl border border-slate-200 focus:border-slate-900 focus:outline-none transition-colors font-mono"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">Display name</label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Alex Rivera"
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 focus:border-slate-900 focus:outline-none transition-colors"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">Country</label>
              <input
                type="text"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                placeholder="United States"
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 focus:border-slate-900 focus:outline-none transition-colors"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">Birth year (private)</label>
              <input
                type="number"
                min={1920}
                max={2026}
                value={birthYear}
                onChange={(e) => setBirthYear(e.target.value)}
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 focus:border-slate-900 focus:outline-none transition-colors tabular-nums"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">Education level</label>
              <select
                value={educationLevel}
                onChange={(e) => setEducationLevel(e.target.value as EducationLevel)}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 bg-white focus:border-slate-900 focus:outline-none"
              >
                <option value="lower_secondary">Middle school</option>
                <option value="upper_secondary">High school</option>
                <option value="diploma">Diploma</option>
                <option value="undergraduate">Undergraduate</option>
                <option value="postgraduate">Postgraduate</option>
                <option value="self_taught">Self-taught</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>

          {isMinorPreview && (
            <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-200/70 text-xs text-slate-700 flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-slate-900">Youth privacy safeguards active:</span> Your profile
                defaults to members-only visibility, non-public search, and mutual-connection contact limits.
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">Headline (optional)</label>
              <input
                type="text"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder="Autonomous rovers & embedded C++"
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 focus:border-slate-900 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">School / University (optional)</label>
              <input
                type="text"
                value={school}
                onChange={(e) => setSchool(e.target.value)}
                placeholder="Self-reported institution"
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 focus:border-slate-900 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-2">Select engineering skills</label>
            <div className="flex flex-wrap gap-1.5">
              {SUGGESTED_SKILLS.map((skill) => {
                const active = skills.includes(skill);
                return (
                  <button
                    key={skill}
                    type="button"
                    onClick={() => toggleSkill(skill)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-slate-900'
                    }`}
                  >
                    {skill}
                  </button>
                );
              })}
            </div>
          </div>

          <label className="flex items-start gap-2.5 text-xs text-slate-600 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={acceptTerms}
              onChange={(e) => setAcceptTerms(e.target.checked)}
              className="mt-0.5 rounded border-slate-300 text-slate-900 focus:ring-slate-900"
            />
            <span>
              I accept the ZRobo Connect Terms of Service, Privacy Policy, and Community Safety Guidelines (including
              hardware safety & open-remix attribution rules).
            </span>
          </label>

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={signOut}
              className="text-xs font-medium text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
            >
              Cancel & sign out
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-950 text-white text-sm font-medium hover:bg-slate-800 disabled:opacity-50 transition-all cursor-pointer"
            >
              <Check className="w-4 h-4" />
              {submitting ? 'Creating profile...' : 'Complete setup'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
