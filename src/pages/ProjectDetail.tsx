import { lazy, Suspense, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Github, ExternalLink, CheckCircle2, Tag, Calendar, Share2, Check, BookOpen } from 'lucide-react';
import { Project } from '../types/portfolio';

const DifferentialStudio = lazy(() => import('../components/EngineeringStudio/ProjectStudios').then(module => ({ default: module.DifferentialStudio })));
const FleetStudio = lazy(() => import('../components/EngineeringStudio/ProjectStudios').then(module => ({ default: module.FleetStudio })));
const IrrigationStudio = lazy(() => import('../components/EngineeringStudio/ProjectStudios').then(module => ({ default: module.IrrigationStudio })));
const MorphobotStudio = lazy(() => import('../components/Morphobot/MorphobotStudio').then((module) => ({ default: module.MorphobotStudio })));
const PickBotStudio = lazy(() => import('../components/PickBot/PickBotStudio').then((module) => ({ default: module.PickBotStudio })));
const PickBotCaseStudy = lazy(() => import('../components/PickBot/PickBotCaseStudy').then((module) => ({ default: module.PickBotCaseStudy })));
const NavLab = lazy(() => import('../components/NavLab/NavLab').then((module) => ({ default: module.NavLab })));
const ControlCenter = lazy(() => import('../components/ControlCenter/ControlCenter').then((module) => ({ default: module.ControlCenter })));
const EngineeringCaseStudy = lazy(() => import('../components/CaseStudy/EngineeringCaseStudy').then((module) => ({ default: module.EngineeringCaseStudy })));

interface ProjectDetailProps {
  project: Project;
  onBack: () => void;
}

export function ProjectDetail({ project, onBack }: ProjectDetailProps) {
  const [shareStatus, setShareStatus] = useState<'idle' | 'copied' | 'error'>('idle');
  const hasEvidence = ['pickbot','navigation-lab','robot-control-center'].includes(project.id);

  // Scroll to top when opening this page
  useEffect(() => {
    window.scrollTo({top:0,behavior:'instant'});
    document.getElementById('project-heading')?.focus({preventScroll:true});
    const previousTitle = document.title;
    document.title = `${project.title} | Yakhrevan — Robotics Portfolio`;
    return () => { document.title = previousTitle; };
  }, [project.title]);

  const copyProjectLink = async () => {
    const url = new URL(window.location.href);
    url.searchParams.set('project', project.id);
    url.hash = '';
    try {
      await navigator.clipboard.writeText(url.toString());
      setShareStatus('copied');
    } catch {
      setShareStatus('error');
    }
  };

  return (
    <div className="min-h-screen bg-white relative selection:bg-brand-blue/20">
      {/* Background ambient */}
      <div className="absolute top-0 inset-x-0 h-[50vh] bg-gradient-to-b from-brand-sky-light/50 to-transparent pointer-events-none" />
      <div className="absolute top-20 right-20 w-96 h-96 bg-[radial-gradient(circle,rgba(37,99,235,.06),transparent_70%)] rounded-full pointer-events-none" />

      {/* Navbar/Header area */}
      <header className="sticky top-0 z-50 bg-white border-b border-slate-100">
        <div className="container-x min-h-16 flex flex-wrap items-center justify-between gap-2 py-2">
          <button
            onClick={onBack}
            className="group flex items-center gap-2 px-4 py-2 rounded-full bg-slate-50 hover:bg-brand-blue hover:text-white transition-all duration-300 text-brand-slate font-medium text-sm shadow-sm"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Back to Portfolio
          </button>
          {(
            <button type="button" onClick={copyProjectLink} className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-brand-blue transition-colors hover:border-brand-blue sm:px-4 sm:text-sm" aria-live="polite">
              {shareStatus === 'copied' ? <Check className="h-4 w-4" aria-hidden="true" /> : <Share2 className="h-4 w-4" aria-hidden="true" />}
              {shareStatus === 'copied' ? 'Link copied' : shareStatus === 'error' ? 'Copy unavailable' : project.id === 'pickbot' ? 'Share PickBot' : project.id === 'navigation-lab' ? 'Share P6 Lab' : project.id === 'robot-control-center' ? 'Share Control Center' : 'Share project'}
            </button>
          )}
        </div>
      </header>

      <main className="container-x py-16 relative z-10">
        <div className="max-w-4xl mx-auto">
          {/* Project Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-6"
          >
            <div className="flex flex-wrap items-center gap-3">
              <span className="px-3 py-1 rounded-full bg-brand-blue/10 text-brand-blue font-mono text-[11px] font-bold tracking-wider uppercase">
                {project.category}
              </span>
              {project.featured && (
                <span className="px-3 py-1 rounded-full bg-brand-orange/10 text-brand-orange font-mono text-[11px] font-bold tracking-wider uppercase">
                  Featured
                </span>
              )}
            </div>

            <h1 id="project-heading" tabIndex={-1} className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-brand-navy tracking-tight leading-tight">
              {project.title}
            </h1>
            <p className="text-xl md:text-2xl text-brand-slate font-medium leading-relaxed">
              {project.subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-4 border-t border-slate-100">
              {project.githubUrl && project.githubUrl !== '#' && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-primary flex items-center gap-2"
                >
                  <Github className="w-5 h-5" />
                  View Repository
                </a>
              )}
              {(project.demoUrl || project.videoUrl) && (
                <a
                  href={project.demoUrl || project.videoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn bg-white border-2 border-slate-200 text-brand-navy hover:border-brand-blue hover:text-brand-blue flex items-center gap-2"
                >
                  <ExternalLink className="w-5 h-5" />
                  {project.videoUrl ? 'Watch Demo' : 'Live Preview'}
                </a>
              )}
              {(project.id === 'pickbot' || project.id === 'navigation-lab' || project.id === 'robot-control-center') && (
                <a href="#engineering-case-study" className="btn inline-flex items-center gap-2 border-2 border-brand-blue/20 bg-white text-brand-blue transition-colors hover:border-brand-blue hover:bg-brand-sky-light">
                  <BookOpen className="h-4 w-4" /> Engineering Case Study
                </a>
              )}
            </div>
          </motion.div>

          <nav aria-label="Project sections" className="mt-8 flex flex-wrap gap-x-5 gap-y-2 border-y border-slate-200 py-3 text-sm font-bold text-brand-blue"><a className="py-2 hover:underline" href="#project-overview">Overview</a><a className="py-2 hover:underline" href="#project-lab">Interactive laboratory</a>{hasEvidence&&<a className="py-2 hover:underline" href="#engineering-case-study">Test evidence</a>}</nav>
          <div id="project-lab" className="scroll-mt-24" tabIndex={-1}>
          {/* PickBot has a dedicated interactive 3D viewer; other projects retain their images. */}
          {project.id === 'pickbot' ? <Suspense fallback={<div className="mt-16 rounded-3xl border border-slate-200 bg-slate-50 p-12 text-center text-sm text-brand-slate">Preparing PickBot studio…</div>}><PickBotStudio /></Suspense> : project.id === 'navigation-lab' ? <Suspense fallback={<div className="mt-16 rounded-3xl border border-slate-200 bg-slate-50 p-12 text-center text-sm text-brand-slate">Initializing Navigation Lab…</div>}><NavLab /></Suspense> : project.id === 'robot-control-center' ? <Suspense fallback={<div className="mt-16 rounded-3xl border border-slate-200 bg-slate-50 p-12 text-center text-sm text-brand-slate">Starting Robot Control Center…</div>}><ControlCenter /></Suspense> : <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="mt-16 rounded-3xl overflow-hidden bg-slate-100 border border-slate-200 shadow-xl shadow-brand-navy/5 aspect-[16/9] relative group"
          >
            <img
              src={project.image}
              alt={project.title}
              className="w-full h-full object-contain" decoding="async"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = `${import.meta.env.BASE_URL}projects/morphobot.svg`;
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-brand-navy/20 to-transparent pointer-events-none" />
          </motion.div>}

          {(project.id === 'morphobot' || project.id === 'morphobot-gcs') && (
            <Suspense fallback={<div className="mt-12 rounded-xl bg-slate-100 p-8 text-center">Loading Morphobot engineering studio…</div>}>
              <MorphobotStudio key={project.id} groundStation={project.id === 'morphobot-gcs'} />
            </Suspense>
          )}

          <Suspense fallback={<div className="mt-12 p-8 text-center">Loading engineering studio…</div>}>
            {project.id === 'autonomous-diff-robot' && <DifferentialStudio />}
            {project.id === 'fleet-monitoring-app' && <FleetStudio />}
            {project.id === 'smart-irrigation' && <IrrigationStudio />}
          </Suspense>

          </div>
          <div className="mt-5 border-l-2 border-brand-blue bg-slate-50 px-4 py-3 text-sm leading-relaxed text-brand-slate"><strong className="text-brand-navy">Simulation scope.</strong> Interactive experiments execute locally in your browser; they do not connect to physical robots. Project descriptions and measured hardware results, where available, are separate from the virtual demonstrations.</div>
          {/* Content Grid */}
          <div id="project-overview" tabIndex={-1} className="mt-12 grid scroll-mt-24 lg:grid-cols-3 gap-10">
            <div className="lg:col-span-2 space-y-12">
              {/* Overview */}
              <motion.section
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
              >
                <h2 className="text-2xl font-bold text-brand-navy mb-6">Overview</h2>
                <div className="prose prose-slate prose-lg max-w-none">
                  <p className="text-brand-slate leading-relaxed">
                    {project.longDescription}
                  </p>
                </div>
              </motion.section>

              {/* Key Features */}
              {project.highlights && project.highlights.length > 0 && (
                <motion.section
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                >
                  <h2 className="text-2xl font-bold text-brand-navy mb-6">Key Features</h2>
                  <div className="grid sm:grid-cols-2 gap-4">
                    {project.highlights.map((highlight, idx) => (
                      <div key={idx} className="flex items-start gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-100">
                        <CheckCircle2 className="w-5 h-5 text-brand-blue shrink-0 mt-0.5" />
                        <span className="text-sm font-medium text-brand-slate">{highlight}</span>
                      </div>
                    ))}
                  </div>
                </motion.section>
              )}
            </div>

            {/* Sidebar */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="space-y-8"
            >
              {/* Tech Stack */}
              <div className="p-6 rounded-3xl bg-slate-50 border border-slate-100">
                <h3 className="text-sm font-bold text-brand-navy uppercase tracking-wider mb-4 flex items-center gap-2">
                  <Tag className="w-4 h-4 text-brand-blue" />
                  Technologies
                </h3>
                <div className="flex flex-wrap gap-2">
                  {project.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-brand-slate text-[13px] font-semibold shadow-sm"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Specs */}
              {project.specs && project.specs.length > 0 && (
                <div className="p-6 rounded-3xl bg-brand-navy text-white shadow-xl shadow-brand-navy/10 relative overflow-hidden">
                  <div className="absolute -right-4 -top-4 w-24 h-24 bg-white/5 rounded-full blur-xl" />
                  <h3 className="text-sm font-bold text-white/80 uppercase tracking-wider mb-6 flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-brand-orange" />
                    Specifications
                  </h3>
                  <div className="space-y-4 relative z-10">
                    {project.specs.map((spec, idx) => (
                      <div key={idx} className="flex flex-col gap-1 border-b border-white/10 pb-3 last:border-0 last:pb-0">
                        <span className="text-[11px] font-mono text-brand-sky/80 uppercase tracking-wider">
                          {spec.label}
                        </span>
                        <span className="text-sm font-bold text-white">
                          {spec.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          </div>
          {(project.id === 'pickbot' || project.id === 'navigation-lab' || project.id === 'robot-control-center') && (
            <Suspense fallback={<div className="mt-16 rounded-2xl border border-slate-200 bg-slate-50 p-8 text-center text-sm text-brand-slate">Loading engineering evidence…</div>}>
              <EngineeringCaseStudy projectId={project.id} />
            </Suspense>
          )}
          {project.id === 'pickbot' && <Suspense fallback={<div className="mt-16 text-sm text-brand-slate">Loading engineering case study…</div>}><PickBotCaseStudy /></Suspense>}
        </div>
      </main>

      {/* Footer minimal for project page */}
      <footer className="border-t border-slate-100 py-8 bg-slate-50 mt-12 text-center">
        <p className="text-sm text-brand-slate font-medium">
          Ready to build something amazing together? <a href="#contact" onClick={(e) => { e.preventDefault(); onBack(); setTimeout(() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' }), 100); }} className="text-brand-blue hover:underline">Let's talk</a>.
        </p>
      </footer>
    </div>
  );
}
