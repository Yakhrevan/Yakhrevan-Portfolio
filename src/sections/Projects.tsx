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
    <section id="projects" className="relative overflow-hidden border-t border-slate-200 bg-[#f8fafc] py-14 lg:py-20">
      <div className="container-x relative z-10">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <h2 className="text-3xl font-extrabold tracking-[-.035em] text-brand-navy sm:text-[2.6rem]">Selected Projects</h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-brand-slate">
              Eight engineering projects. Start with the three featured, evidence-backed simulations, or explore the remaining project laboratories.
            </p>
            <p className="mt-1 text-xs text-brand-slate">Software simulation-tested · Hardware unverified · AI-assisted portfolio implementations</p>
          </div>
          <div className="flex w-fit shrink-0 items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
            <CheckCircle2 className="h-5 w-5 text-brand-blue" aria-hidden="true" />
            <div>
              <p className="text-sm font-extrabold text-brand-navy">27 featured-demo tests</p>
              <p className="text-[11px] text-brand-slate">8 PickBot · 10 Navigation · 9 Control</p>
            </div>
          </div>
        </div>

        <div className="mt-8 grid items-stretch gap-5 lg:grid-cols-2">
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
                className={`group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border bg-white shadow-[0_10px_30px_-24px_rgba(15,23,42,.3)] transition-colors duration-200 hover:border-brand-blue/50 focus-within:border-brand-blue/50 focus-within:ring-2 focus-within:ring-brand-blue/20 ${index === 0 ? 'border-brand-blue/30 lg:col-span-2 lg:grid lg:grid-cols-[minmax(0,.95fr)_minmax(0,1.05fr)]' : 'border-slate-200'}`}
              >
                <div className={index === 0 ? 'relative h-56 min-h-0 overflow-hidden bg-slate-100 sm:h-72 lg:h-full lg:min-h-[390px]' : 'relative h-48 overflow-hidden bg-slate-100 sm:h-52'}>
                  <img
                    src={project.image}
                    alt={`${project.title} project visualization`}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.035]"
                  />
                </div>
                <div className={`flex min-w-0 flex-1 flex-col ${index === 0 ? 'p-5 sm:p-7 lg:p-9' : 'p-5 sm:p-6'}`}>
                  <p className="font-mono text-[11px] font-bold uppercase tracking-[.14em] text-brand-blue">{item.discipline}</p>
                  <h3 className={`mt-2 font-extrabold tracking-tight text-brand-navy ${index === 0 ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-[1.4rem]'}`}>{project.title.replace(/^P\d+ — /, '')}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-brand-slate">{project.subtitle}</p>
                  <div className="mt-3"><EvidenceStatusBadges compact /></div>
                  <details className="mt-4 rounded-lg border border-slate-200 px-3 py-3 text-xs text-brand-navy/85 open:bg-slate-50">
                    <summary className="cursor-pointer font-bold text-brand-blue">Engineering details &amp; test evidence</summary>
                    <p className="mt-3 font-mono text-[10px] font-bold uppercase tracking-wider text-brand-blue">My contribution</p>
                    <p className="mt-1.5 leading-relaxed">{item.contribution}</p>
                    <p className="mt-3 flex items-start gap-2 font-semibold text-emerald-700"><CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />{item.proof}</p>
                    <p className="mt-2 flex items-start gap-2 leading-relaxed text-brand-slate"><FlaskConical className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-blue" aria-hidden="true" />{item.boundary}</p>
                  </details>

                  <div className="mt-auto pt-5">
                    <button
                      type="button"
                      id={`open-project-${project.id}`}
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

        <div className="mt-14 border-t border-slate-200 pt-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h3 className="text-2xl font-extrabold text-brand-navy">More Projects</h3>
              <p className="mt-1 text-xs text-brand-slate">Five additional projects with dedicated interactive engineering laboratories.</p>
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
                className="group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_8px_24px_-20px_rgba(15,23,42,.28)] transition-colors duration-200 hover:border-brand-blue/40 focus-within:border-brand-blue/50 focus-within:ring-2 focus-within:ring-brand-blue/20"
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
                  <button type="button" id={`open-project-${project.id}`} onClick={() => onProjectClick?.(project)} className="mt-auto inline-flex min-h-11 items-center gap-2 self-start pt-5 text-sm font-bold text-brand-blue hover:gap-3 hover:underline focus-visible:rounded">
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
