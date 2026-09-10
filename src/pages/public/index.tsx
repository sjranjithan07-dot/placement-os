import React from 'react';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { Sparkles, Check, ArrowRight, HelpCircle, Mail, DollarSign } from 'lucide-react';
import { Link } from 'react-router-dom';

export const FeaturesPage: React.FC = () => (
  <div className="space-y-6">
    <div className="text-center max-w-2xl mx-auto space-y-2">
      <Badge variant="ai" size="sm" icon={<Sparkles className="w-3 h-3 text-primary-300" />}>
        Platform Architecture
      </Badge>
      <h1 className="text-3xl font-bold tracking-tight text-white">
        Engineered for High-Frequency Placement Success
      </h1>
      <p className="text-xs text-[#8E8EA0]">
        Explore the intelligence modules powering candidate readiness benchmarks.
      </p>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
      {[
        { title: 'AI Mock Interview Simulator', desc: 'Real-time eye-contact tracking, voice pitch analysis, and STAR-method competency evaluation.' },
        { title: 'ATS Resume Scorer & Tailor', desc: 'Keyword extraction, semantic matching against Tier-1 job descriptions, and bullet-point impact rewrites.' },
        { title: 'Algorithmic Coding Sandbox', desc: 'Monaco-powered multi-language sandbox with automated edge test case generation and memory diagnostics.' },
      ].map((f, i) => (
        <Card key={i} variant="default" className="space-y-3 p-6">
          <div className="w-9 h-9 rounded-xl bg-primary-950/50 border border-primary-800/40 flex items-center justify-center text-primary-400 font-bold text-xs">
            0{i + 1}
          </div>
          <h3 className="text-base font-semibold text-white">{f.title}</h3>
          <p className="text-xs text-[#8E8EA0] leading-relaxed">{f.desc}</p>
        </Card>
      ))}
    </div>
  </div>
);

export const PricingPage: React.FC = () => (
  <div className="space-y-6">
    <div className="text-center max-w-2xl mx-auto space-y-2">
      <Badge variant="success" size="sm">
        Zero Upfront Risk
      </Badge>
      <h1 className="text-3xl font-bold tracking-tight text-white">
        Simple, Transparent Placement Plans
      </h1>
      <p className="text-xs text-[#8E8EA0]">
        Candidate plans designed to take you from foundational DSA to Tier-1 offers.
      </p>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 max-w-5xl mx-auto">
      {[
        { name: 'Starter Diagnostic', price: 'Free', desc: 'Full readiness assessment + ATS resume audit', popular: false },
        { name: 'Tier-1 Candidate Pass', price: '₹1,499', desc: 'Unlimited AI mock interviews + full coding sandbox access', popular: true },
        { name: 'Campus Enterprise', price: 'Custom', desc: 'Batch placement analytics for institutions', popular: false },
      ].map((p, i) => (
        <Card key={i} variant={p.popular ? 'ai' : 'default'} className={`p-6 space-y-4 ${p.popular ? 'border-primary-500 shadow-glow-primary' : ''}`}>
          {p.popular && <Badge variant="primary" size="sm">Most Popular</Badge>}
          <h3 className="text-base font-semibold text-white">{p.name}</h3>
          <div className="text-2xl font-bold text-white font-mono">{p.price}</div>
          <p className="text-xs text-[#8E8EA0]">{p.desc}</p>
          <Button variant={p.popular ? 'primary' : 'secondary'} size="sm" className="w-full">
            Select Plan
          </Button>
        </Card>
      ))}
    </div>
  </div>
);

export const FAQPage: React.FC = () => (
  <div className="space-y-6 max-w-3xl mx-auto">
    <div className="text-center space-y-2">
      <Badge variant="primary" size="sm" icon={<HelpCircle className="w-3 h-3" />}>
        Frequently Asked Questions
      </Badge>
      <h1 className="text-3xl font-bold tracking-tight text-white">Common Questions & Guidance</h1>
    </div>

    <div className="space-y-3 pt-4">
      {[
        { q: 'How does the AI Placement Readiness score work?', a: 'The readiness index aggregates data from quantitative drills, DSA sandbox submissions, speech pacing, and ATS keyword relevance against 120+ tech recruitment rubrics.' },
        { q: 'Can I simulate interviews for specific companies?', a: 'Yes. Placement OS provides tailored patterns for Google, Amazon, Microsoft, and high-frequency FinTech firms.' },
        { q: 'Is there any backend requirement to test the frontend?', a: 'No, this frontend application runs entirely standalone with local state and mock datasets.' },
      ].map((faq, i) => (
        <Card key={i} variant="default" className="p-5 space-y-2">
          <h4 className="text-sm font-semibold text-white">{faq.q}</h4>
          <p className="text-xs text-[#8E8EA0] leading-relaxed">{faq.a}</p>
        </Card>
      ))}
    </div>
  </div>
);

export const ContactPage: React.FC = () => (
  <div className="space-y-6 max-w-lg mx-auto">
    <div className="text-center space-y-2">
      <Badge variant="primary" size="sm" icon={<Mail className="w-3 h-3" />}>
        Contact & Support
      </Badge>
      <h1 className="text-2xl font-bold tracking-tight text-white">Get in Touch with Placement OS</h1>
      <p className="text-xs text-[#8E8EA0]">Have questions about placement partnerships or mock tests?</p>
    </div>

    <Card variant="default" className="p-6 space-y-4">
      <div className="space-y-1">
        <label className="text-xs text-[#8E8EA0]">Your Name</label>
        <input className="os-input" placeholder="e.g. Rohith Kumar" />
      </div>
      <div className="space-y-1">
        <label className="text-xs text-[#8E8EA0]">Email Address</label>
        <input className="os-input" type="email" placeholder="rohith@example.com" />
      </div>
      <div className="space-y-1">
        <label className="text-xs text-[#8E8EA0]">Message</label>
        <textarea className="os-input h-24 resize-none" placeholder="How can we assist your placement cycle?" />
      </div>
      <Button variant="primary" size="sm" className="w-full">
        Send Inquiry
      </Button>
    </Card>
  </div>
);
