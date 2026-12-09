import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Download, Github, Linkedin, Mail, MapPin } from 'lucide-react';
import { PERSONAL_INFO as P } from '../data/portfolioData';
import { FloatingSkills } from '../components/FloatingSkills';

const CAPABILITIES = ['Robot motion & IK', 'Autonomous navigation', 'Embedded control', 'Operator interfaces'];

export function Hero() {
  const reduceMotion = useReducedMotion();
  return (
    <section id="home" className="relative overflow-hidden bg-[linear-gradient(115deg,#fff_0%,#fff_56%,#f3f8ff_100%)] pb-12 pt-20 sm:pb-14 sm:pt-24 xl:pt-24">
      <div className="absolute inset-0 grid-dots opacity-10 [mask-image:radial-gradient(60%_65%_at_80%_45%,#000,transparent)] pointer-events-none" />
      <FloatingSkills />

      <div className="container-x relative z-10 grid items-center gap-10 sm:gap-12 xl:grid-cols-[minmax(0,1.08fr)_minmax(330px,.92fr)] xl:gap-16">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          className="min-w-0"
        >
          <div className="inline-flex max-w-full flex-wrap items-center gap-2 border-l-[3px] border-brand-blue bg-white/80 py-1 pl-3 text-[11px] font-bold tracking-wider text-brand-blue">
            <span className="h-2 w-2 rounded-full bg-brand-orange" aria-hidden="true" />
            <span>MECHATRONICS ENGINEER</span>
            <span className="text-slate-300" aria-hidden="true">/</span>
            <span className="text-brand-slate">ROBOTICS + EMBEDDED SYSTEMS</span>
          </div>

          <p className="mt-9 text-sm font-bold tracking-wide text-brand-blue">Hi, I'm {P.name}.</p>
          <h1 className="mt-3 max-w-2xl text-[clamp(2.05rem,7vw,2.8rem)] leading-[1.1] sm:text-5xl lg:text-[3.25rem] xl:text-[3.6rem] font-extrabold tracking-[-.045em] text-brand-navy">
            Building practical <span className="text-brand-blue">robotics</span> &amp; embedded systems.
          </h1>

          <p className="mt-5 max-w-[54ch] text-base leading-[1.75] text-brand-slate">
            I design, code and test robotic systems, from hardware integration to autonomous software.
          </p>
          <p className="mt-2 text-sm font-bold text-brand-navy/85">
            A small engineer, bigger tomorrow.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <a href="#projects" className="btn-primary w-full justify-center sm:w-auto">
              Explore Projects <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <a href={`${import.meta.env.BASE_URL}Yakhrevan_S_Resume.pdf`} download="Yakhrevan_S_Resume.pdf" className="btn-ghost w-full justify-center sm:w-auto">
              <Download className="h-4 w-4" aria-hidden="true" /> Download CV
            </a>
            <a href="#engineering" className="inline-flex min-h-11 items-center gap-1.5 px-3 py-3 text-sm font-bold text-brand-navy hover:text-brand-blue">Engineering labs <ArrowUpRight className="h-4 w-4" aria-hidden="true" /></a>
            <a href={`mailto:${P.socials.email}`} className="inline-flex items-center gap-1.5 px-3 py-3 text-sm font-bold text-brand-navy hover:text-brand-blue">
              Contact <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-slate-200/80 pt-4 text-xs font-semibold text-brand-slate">
            <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4 text-brand-blue" />{P.location}</span>
            <span>{P.status}</span>
            <div className="flex items-center gap-3">
              <a href={P.socials.github} target="_blank" rel="noreferrer" aria-label="Yakhrevan on GitHub" className="hover:text-brand-blue"><Github className="h-4 w-4" /></a>
              <a href={P.socials.linkedin} target="_blank" rel="noreferrer" aria-label="Yakhrevan on LinkedIn" className="hover:text-brand-blue"><Linkedin className="h-4 w-4" /></a>
              <a href={`mailto:${P.socials.email}`} aria-label="Email Yakhrevan" className="hover:text-brand-blue"><Mail className="h-4 w-4" /></a>
            </div>
          </div>
          <details className="mt-3 max-w-2xl text-xs leading-relaxed text-brand-slate">
            <summary className="w-fit cursor-pointer font-semibold text-brand-blue hover:underline">About my engineering demos</summary>
            <p className="mt-2">I build robotics systems you can explore and test. I work across mechanical design, embedded control and autonomous software. Explore eight project pages with interactive engineering experiments, case studies where available, and clearly stated simulation limits.</p>
            <div className="mt-3 flex flex-wrap gap-2" aria-label="Engineering focus areas">
              {CAPABILITIES.map((capability) => (
                <span key={capability} className="rounded-md border border-brand-blue/10 bg-white/80 px-2.5 py-1.5 text-[11px] font-semibold text-brand-navy/70">
                  {capability}
                </span>
              ))}
            </div>
          </details>
        </motion.div>

        <motion.div
          initial={reduceMotion ? false : { opacity: 0, scale: .96, y: 14 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: .65, delay: .1 }}
          className="mx-auto w-full max-w-[410px] lg:max-w-none"
        >
          <div className="relative mx-auto w-full max-w-[440px] border-l-2 border-brand-blue/15 pl-4 sm:pl-7 xl:pl-9">
            <div className="relative mx-auto aspect-square w-[86%] max-w-[360px] overflow-hidden rounded-[1rem] border-[5px] border-white bg-white shadow-[0_18px_45px_-25px_rgba(15,42,94,.3)] ring-1 ring-brand-blue/20">
              <img
                src={`${import.meta.env.BASE_URL}profile.webp`}
                alt="Portrait of Yakhrevan S"
                width="880"
                height="924"
                fetchPriority="high"
                decoding="async"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="relative mt-6 flex items-center gap-4 rounded-xl border border-slate-200 bg-white/95 p-3.5 shadow-[0_8px_25px_-20px_rgba(15,42,94,.25)]">
              <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-brand-blue/10 bg-brand-bg sm:h-14 sm:w-14">
                <img src={`${import.meta.env.BASE_URL}brand/${import.meta.env.VITE_OPTIMIZED_IMAGES === '1' ? 'hero-robot-reading.webp' : 'hero-robot-reading.png'}`} alt="Illustration of a friendly robot reading" loading="lazy" decoding="async" className="h-full w-full object-cover" />
              </div>
              <div className="min-w-0">
                <p className="font-mono text-[10px] font-bold uppercase tracking-[.16em] text-brand-blue">My engineering motto</p>
                <p className="mt-1 text-base font-extrabold leading-tight text-brand-navy">
                  <span className="text-brand-blue">Think.</span> <span className="text-brand-orange">Build.</span> <span className="text-brand-blue">Repeat.</span>
                </p>
              </div>
            </div>
            <div className="relative mt-2 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white/90 px-3.5 py-3">
              <div>
                <p className="text-[10px] font-mono font-bold uppercase tracking-[.18em] text-brand-blue">Portfolio focus</p>
                <p className="mt-1 text-sm font-extrabold text-brand-navy">Robotics · Controls · Autonomy</p>
              </div>
              <span className="rounded-lg bg-brand-navy px-3 py-2 font-mono text-[10px] font-bold text-white">BUILD / TEST</span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
