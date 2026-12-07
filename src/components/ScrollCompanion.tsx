import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Robot3D } from './Robot3D';
import type { ClipName } from './RobotModel';

// Map section IDs to animation clips for the companion robot
const SECTION_CLIPS: Record<string, ClipName> = {
  home: 'Idle_15',
  about: 'Mirror_Viewing',           // Thinking/Curious
  skills: 'Talk_with_Left_Hand_on_Hip', // Working
  projects: 'Bubble_Dance',          // Excited
  lab: 'CrouchLookAroundBow',        // Curious/Focused
  contact: 'Big_Wave_Hello',         // Waving
};

interface ScrollCompanionProps {
  sectionIds: readonly string[];
}

export function ScrollCompanion({ sectionIds }: ScrollCompanionProps) {
  const [activeSection, setActiveSection] = useState('home');
  useEffect(() => {
    let frame=0;
    let previous='';
    const measure = () => {
      frame=0;
      // Determine active section
      let current = sectionIds[0] || 'home';
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top < 200) {
          current = id;
        }
      }
      if(current!==previous){previous=current;setActiveSection(current);}
    };

    const handleScroll=()=>{if(!frame)frame=requestAnimationFrame(measure)};
    measure();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {window.removeEventListener('scroll', handleScroll);cancelAnimationFrame(frame)};
  }, [sectionIds]);

  const currentClip = SECTION_CLIPS[activeSection] || 'Idle_15';

  return (
    <AnimatePresence>
      <motion.div
          initial={{ opacity: 0, x: 60 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 60 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="pointer-events-none fixed bottom-14 right-2 z-30 h-[76px] w-16 sm:bottom-14 sm:right-4 sm:h-[116px] sm:w-[100px] lg:bottom-14 lg:h-[140px] lg:w-[120px]"
          aria-hidden="true"
        >
          <div className="h-full w-full opacity-40 sm:opacity-75 lg:opacity-100">
            <Robot3D
              clip={currentClip}
              loop
              className="h-full w-full"
              cam={[0, 0.8, 3.2]}
              fov={28}
            />
          </div>
        </motion.div>
    </AnimatePresence>
  );
}
