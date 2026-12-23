import { useCallback } from 'react';
import { Navbar } from './components/Navbar';
import { PinnedShowcase } from './components/PinnedShowcase';
import { TechComparison } from './components/TechComparison';
import { TechExplorer } from './components/TechExplorer';
import { TechFooter } from './components/TechFooter';
import { WebGLHero } from './components/WebGLHero';

export default function App() {
  const scrollToSection = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  return (
    <div className="min-h-screen bg-[#08080A] text-[#F4F4F5]">
      <Navbar onNavigate={scrollToSection} />
      <main>
        <WebGLHero
          onExplore={() => scrollToSection('showcase')}
          onJumpToExplorer={() => scrollToSection('explorer')}
        />
        <PinnedShowcase />
        <TechComparison />
        <TechExplorer />
      </main>
      <TechFooter onNavigate={scrollToSection} />
    </div>
  );
}
