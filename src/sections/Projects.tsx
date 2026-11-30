import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, CheckCircle2, Code2, FlaskConical, ScanEye } from 'lucide-react';
import { PROJECTS_DATA } from '../data/portfolioData';
import { FEATURED_SHOWCASES, type ShowcaseId } from '../data/showcaseEvidence';
import { EvidenceStatusBadges } from '../components/CaseStudy/EvidenceStatusBadges';
import { FeaturedProjectPreview } from '../components/CaseStudy/FeaturedProjectPreview';
import type { Project } from '../types/portfolio';

interface ProjectsProps {
  onProjectClick?: (project: Project) => void;
}

const EVIDENCE = FEATURED_SHOWCASES;

const FEATURED_IDS = new Set<string>(EVIDENCE.map((item) => item.id));

export function Projects({ onProjectClick }: ProjectsProps) {
  const otherProjects = PROJECTS_DATA.filter((project) => !FEATURED_IDS.has(project.id));
  const reduceMotion = useReducedMotion();
  const [activePreview, setActivePreview] = useState<ShowcaseId | null>(null);
  const previewStudy = EVIDENCE.find((study) => study.id === activePreview);
  const previewProject = PROJECTS_DATA.find((project) => project.id === activePreview);

  useEffect(() => {
    if (!activePreview) return;
    const frame = requestAnimationFrame(() => {
      const panel = document.getElementById('featured-preview');
      panel?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      panel?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [activePreview, reduceMotion]);

  const closePreview = () => {
    const previous = activePreview;
    setActivePreview(null);
    if (previous) requestAnimationFrame(() => document.getElementById(`preview-trigger-${previous}`)?.focus());
  };

  return (
    <section id="projects" className="relative overflow-hidden border-t border-blue-100/70 bg-brand-bg/65 py-12 lg:py-16">
      <div className="container-x relative z-10">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <h2 className="text-3xl font-extrabold tracking-tight text-brand-navy sm:text-4xl">Selected Projects</h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-brand-slate">
              Three featured engineering projects with real, inspectable logic. Explore live browser demos, case studies and public source.
            </p>
            <p className="mt-1 text-xs text-brand-slate">Software simulation-tested · Hardware unverified · AI-assisted portfolio implementations</p>
          </div>
          <div className="flex w-fit shrink-0 items-center gap-3 rounded-xl border border-blue-100 bg-brand-bg px-4 py-3">
            <CheckCircle2 className="h-5 w-5 text-brand-blue" aria-hidden="true" />
            <div>
              <p className="text-sm font-extrabold text-brand-navy">27 deterministic tests</p>
              <p className="text-[11px] text-brand-slate">8 PickBot · 10 Navigation · 9 Control</p>
            </div>
          </div>
        </div>

        <div className="mt-7 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {EVIDENCE.map((item, index) => {
            const project = PROJECTS_DATA.find((candidate) => candidate.id === item.id);
            if (!project) return null;

            return (
              <motion.article
                key={item.id}
                initial={reduceMotion ? false : { opacity: 0, y: 16 }}
                whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
                viewport={{ once: true, amount: .05 }}
                transition={{ duration: .4, delay: Math.min(index * .06, .12) }}
                className="group flex h-full min-w-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_5px_18px_-12px_rgba(15,23,42,.16)] transition-all duration-200 hover:border-brand-blue/40 hover:shadow-card focus-within:border-brand-blue/50 focus-within:ring-2 focus-within:ring-brand-blue/20"
              >
                <div className="relative h-44 overflow-hidden bg-slate-100 sm:h-48 lg:h-44 xl:h-44">
                  <img
                    src={project.image}
                    alt={`${project.title} project visualization`}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.035]"
                  />
                  <div className="absolute left-3 top-3 rounded-md bg-brand-navy/90 px-2 py-1 font-mono text-[10px] font-bold text-white">PROJECT {item.number}</div>
                </div>
                <div className="flex flex-1 flex-col p-4 sm:p-5">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-[.17em] text-brand-blue">{item.discipline}</p>
                  <h3 className="mt-1.5 text-lg font-extrabold tracking-tight text-brand-navy">{project.title.replace(/^P\d+ — /, '')}</h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-brand-slate">{project.subtitle}</p>
                  <div className="mt-3"><EvidenceStatusBadges compact /></div>
                  <details className="mt-3 rounded-lg border border-slate-100 px-3 py-2 text-xs text-brand-navy/85 open:bg-slate-50">
                    <summary className="cursor-pointer font-bold text-brand-blue">Engineering details &amp; test evidence</summary>
                    <p className="mt-3 font-mono text-[10px] font-bold uppercase tracking-wider text-brand-blue">My contribution</p>
                    <p className="mt-1.5 leading-relaxed">{item.contribution}</p>
                    <p className="mt-3 flex items-start gap-2 font-semibold text-emerald-700"><CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />{item.proof}</p>
                    <p className="mt-2 flex items-start gap-2 leading-relaxed text-brand-slate"><FlaskConical className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-blue" aria-hidden="true" />{item.boundary}</p>
                  </details>

                  <div className="mt-auto pt-4">
                    <button
                      type="button"
                      onClick={() => onProjectClick?.(project)}
                      className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-blue px-4 py-2 text-[13px] font-bold text-white transition-colors hover:bg-brand-blue-dark"
                    >
                      Live demo + case study <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      id={`preview-trigger-${item.id}`}
                      type="button"
                      aria-controls="featured-preview"
                      aria-expanded={activePreview === item.id}
                      onClick={() => setActivePreview(activePreview === item.id ? null : item.id)}
                      className="mt-2 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-brand-blue/20 bg-white px-4 py-2 text-[13px] font-bold text-brand-blue transition-colors hover:border-brand-blue hover:bg-brand-sky-light"
                    >
                      <ScanEye className="h-4 w-4" aria-hidden="true" /> {activePreview === item.id ? 'Hide project preview' : 'Preview project evidence'}
                    </button>
                    <a href={item.source} target="_blank" rel="noreferrer" className="mt-2 inline-flex min-h-11 w-full items-center justify-center gap-1.5 py-2 text-xs font-bold text-brand-blue hover:underline">
                      <Code2 className="h-3.5 w-3.5" aria-hidden="true" /> Review source <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>

        {previewStudy && previewProject && (
          <FeaturedProjectPreview
            key={previewStudy.id}
            showcase={previewStudy}
            project={previewProject}
            onOpen={() => onProjectClick?.(previewProject)}
            onClose={closePreview}
          />
        )}

        <div className="mt-12 border-t border-slate-200 pt-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h3 className="text-2xl font-extrabold text-brand-navy">More Projects</h3>
              <p className="mt-1 text-xs text-brand-slate">Additional engineering explorations — five projects from my original portfolio.</p>
            </div>
            <p className="max-w-xl text-xs leading-relaxed text-brand-slate">Project descriptions below reflect the published portfolio; verification and supporting evidence vary by project.</p>
          </div>
          <div className="mt-6 grid items-stretch gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {otherProjects.map((project, index) => (
              <motion.article
                key={project.id}
                initial={reduceMotion ? false : { opacity: 0, y: 18 }}
                whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
                viewport={{ once: true, amount: .08 }}
                transition={{ duration: .45, delay: Math.min((index % 3) * .07, .14) }}
                className="group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-brand-blue/30 hover:shadow-lift focus-within:border-brand-blue/50 focus-within:ring-2 focus-within:ring-brand-blue/20"
              >
                <div className="relative h-48 overflow-hidden bg-slate-100 sm:h-52">
                  <img
                    src={project.image}
                    onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = `${import.meta.env.BASE_URL}projects/morphobot.svg`; }}
                    alt={`${project.title} project illustration`}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute left-4 top-4 rounded-full bg-brand-blue/95 px-3 py-1 font-mono text-[11px] font-bold text-white shadow-sm">{project.category}</span>
                </div>
                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  <h4 className="text-lg font-extrabold leading-snug text-brand-navy transition-colors group-hover:text-brand-blue">{project.title}</h4>
                  <p className="mt-2 text-sm leading-relaxed text-brand-slate">{project.subtitle}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {project.tags.slice(0, 4).map((tag) => (
                      <span key={tag} className="rounded-lg bg-brand-sky-light px-2.5 py-1 text-[11px] font-bold text-brand-blue">{tag}</span>
                    ))}
                  </div>
                  <button type="button" onClick={() => onProjectClick?.(project)} className="mt-auto inline-flex min-h-11 items-center gap-2 self-start pt-5 text-sm font-bold text-brand-blue hover:gap-3 hover:underline focus-visible:rounded">
                    View Project <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
