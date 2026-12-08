import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { DeferredSection } from './components/DeferredSection';
import { Hero } from './sections/Hero';
import { About } from './sections/About';
import { Skills } from './sections/Skills';
import { Experience } from './sections/Experience';
import { Projects } from './sections/Projects';
import { Contact } from './sections/Contact';
import { GitHubRepos } from './sections/GitHubRepos';
import { LabDirectory } from './components/EngineeringStudio/LabDirectory';
import type { Project } from './types/portfolio';
import { PROJECTS_DATA } from './data/portfolioData';

const ProjectDetail = lazy(() => import('./pages/ProjectDetail').then(module => ({default:module.ProjectDetail})));

const SECTION_IDS = ['home', 'projects', 'about', 'skills', 'experience', 'engineering', 'lab', 'can-lab', 'protocol-lab', 'contact'] as const;
const ProtocolLab = lazy(() => import('./components/ProtocolLab/ProtocolLab').then(module => ({ default: module.ProtocolLab })));
const CanLab = lazy(() => import('./components/CanLab/CanLab').then((module) => ({ default: module.CanLab })));
const RobotLab = lazy(() => import('./sections/RobotLab').then((module) => ({ default: module.RobotLab })));
const ScrollCompanion = lazy(() => import('./components/ScrollCompanion').then((module) => ({ default: module.ScrollCompanion })));
const Splash = lazy(() => import('./components/Splash').then((module) => ({ default: module.Splash })));

function introAlreadySeen(){
  try{return sessionStorage.getItem('portfolio-intro-seen')==='1';}catch{return false;}
}
function projectFromUrl(): Project | null {
  const projectId = new URLSearchParams(window.location.search).get('project');
  return PROJECTS_DATA.find((project) => project.id === projectId) ?? null;
}

export default function App() {
  const [selectedProject, setSelectedProject] = useState<Project | null>(projectFromUrl);
  const returnTarget = useRef<{section:string;projectId?:string}|null>(null);
  const [showCompanion, setShowCompanion] = useState(false);
  const [showIntro, setShowIntro] = useState(() =>
    !introAlreadySeen() &&
    projectFromUrl() === null &&
    window.location.hash === '' &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const dismissIntro = useCallback(() => {
    try{sessionStorage.setItem('portfolio-intro-seen','1');}catch{/* private browsing */}
    setShowIntro(false);
  }, []);

  useEffect(() => {
    const handleBackForward = () => {const next=projectFromUrl();if(!next)returnTarget.current={section:window.location.hash.slice(1)||'projects'};setSelectedProject(next);};
    window.addEventListener('popstate', handleBackForward);
    return () => window.removeEventListener('popstate', handleBackForward);
  }, []);


  const openProject = (project: Project) => {
    const url = new URL(window.location.href);
    url.searchParams.set('project', project.id);
    url.hash = '';
    window.history.pushState({}, '', url);
    setSelectedProject(project);
  };

  useEffect(()=>{
    if(selectedProject||!returnTarget.current)return;
    const target=returnTarget.current;returnTarget.current=null;
    const frame=requestAnimationFrame(()=>{
      const el=document.getElementById(target.projectId?'open-project-'+target.projectId:target.section)??document.getElementById(target.section);
      if(el){if(!el.hasAttribute('tabindex')&&el.tagName!=='BUTTON'&&el.tagName!=='A')el.setAttribute('tabindex','-1');el.focus({preventScroll:true});el.scrollIntoView({behavior:'instant',block:'start'});}
    });return()=>cancelAnimationFrame(frame);
  },[selectedProject]);
  const closeProject = (section='projects') => {
    const url = new URL(window.location.href);
    url.searchParams.delete('project');
    url.hash = section;
    returnTarget.current={section,projectId:section==='projects'?selectedProject?.id:undefined};
    window.history.pushState({}, '', url);
    setSelectedProject(null);

  };

  return (
    <>
      <AnimatePresence>
        {showIntro && (
          <Suspense fallback={<div className="fixed inset-0 z-[100] flex items-center justify-center bg-brand-bg text-sm font-bold text-brand-blue" role="status">Preparing your robotics portfolio…</div>}>
            <Splash onDone={dismissIntro} />
          </Suspense>
        )}
      </AnimatePresence>
      {selectedProject && (
        <Suspense fallback={<main className="container-x py-24" role="status">Loading project details…</main>}><ProjectDetail key={selectedProject.id} project={selectedProject} onBack={closeProject} /></Suspense>
      )}
      {!selectedProject && (
        <>
          <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-2 focus:z-[110] focus:rounded focus:bg-white focus:px-4 focus:py-3 focus:text-brand-navy">Skip to main content</a>
          <Navbar />
          {showCompanion && (
            <Suspense fallback={null}>
              <ScrollCompanion sectionIds={SECTION_IDS} />
            </Suspense>
          )}
          <button type="button" aria-pressed={showCompanion} className="fixed bottom-3 right-3 z-40 rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-brand-navy shadow-sm" onClick={()=>setShowCompanion(v=>!v)}>{showCompanion?'Hide companion':'Show companion'}</button>
          <main id="main-content" tabIndex={-1}>
            <Hero />
            <Projects onProjectClick={openProject} />
            <About />
            <Skills />
            <Experience />
            <GitHubRepos />
            <LabDirectory />
            <DeferredSection
              id="lab"
              placeholder={<section className="min-h-[480px] bg-brand-navy px-6 py-20 text-center text-white"><p className="font-mono text-xs uppercase tracking-widest text-brand-sky">Interactive 3D lab</p><p className="mt-4 text-2xl font-extrabold">Robot lab loads as you explore</p></section>}
            >
              <Suspense fallback={<section className="min-h-[480px] bg-brand-navy px-6 py-20 text-center text-slate-200">Preparing the interactive robot lab…</section>}>
                <RobotLab />
              </Suspense>
            </DeferredSection>
            <DeferredSection id="can-lab" placeholder={<section className="min-h-[320px] bg-slate-950 p-12 text-center text-white">CAN engineering lab loads on approach</section>}>
              <Suspense fallback={<section className="min-h-[320px] bg-slate-950 p-12 text-center text-white">Loading CAN engineering lab…</section>}>
                <CanLab />
              </Suspense>
            </DeferredSection>
            <DeferredSection id="protocol-lab" placeholder={<section className="min-h-[320px] bg-slate-950 p-12 text-center text-white">Embedded protocol lab loads on approach</section>}>
              <Suspense fallback={<section className="min-h-[320px] bg-slate-950 p-12 text-center text-white">Loading protocol lab…</section>}><ProtocolLab /></Suspense>
            </DeferredSection>
            <Contact />
          </main>
          <Footer />
        </>
      )}
    </>
  );
}
