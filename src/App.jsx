import { useCallback, useState } from 'react';
import { MotionConfig, useReducedMotion } from 'framer-motion';
import profile from './data/profile.json';
import projects from './data/projects.json';
import skillsData from './data/skills.json';
import certificates from './data/certificates.json';
import experienceData from './data/experience.json';
import { ThemeProvider } from './components/ThemeProvider';
import { ToastProvider } from './components/ToastProvider';
import { useToast } from './hooks/useToast';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { About } from './components/About';
import { Projects } from './components/Projects';
import { ProjectDrawer } from './components/ProjectDrawer';
import { Skills } from './components/Skills';
import { GitHubActivity } from './components/GitHubActivity';
import { Certificates } from './components/Certificates';
import { CertificateModal } from './components/CertificateModal';
import { Experience } from './components/Experience';
import { Contact } from './components/Contact';
import { VoiceAssistant } from './components/VoiceAssistant';
import { Footer } from './components/Footer';

function PortfolioShell() {
  const prefersReduced = useReducedMotion();
  const { showToast } = useToast();

  const [selectedProject, setSelectedProject] = useState(null);
  const [activeCertIndex, setActiveCertIndex] = useState(null);
  const [assistantOpen, setAssistantOpen] = useState(false);

  const handleScrollTo = useCallback(
    (sectionId) => {
      const target = document.getElementById(sectionId);
      if (target) {
        target.scrollIntoView({
          behavior: prefersReduced ? 'auto' : 'smooth',
          block: 'start',
        });
      }
    },
    [prefersReduced]
  );

  const handleOpenProjectById = useCallback(
    (projectId) => {
      const found = projects.find((p) => p.id === projectId);
      if (!found) return;
      handleScrollTo('projects');
      setSelectedProject(found);
    },
    [handleScrollTo]
  );

  const handleDownloadResume = useCallback(async () => {
    const resume = profile.resume;
    if (!resume.ready) {
      showToast({
        title: 'Resume PDF is marked TODO',
        description:
          'Add public/Tamanna_Verma_Resume.pdf and set resume.ready to true in src/data/profile.json.',
        type: 'info',
      });
      return;
    }

    try {
      const res = await fetch(resume.url, { method: 'HEAD' });
      const contentType = res.headers.get('content-type') || '';
      if (!res.ok || !contentType.toLowerCase().includes('pdf')) {
        showToast({
          title: 'Resume file not found',
          description: `Expected a valid PDF at ${resume.url}.`,
          type: 'error',
        });
        return;
      }

      const link = document.createElement('a');
      link.href = resume.url;
      link.download = resume.fileName || 'Tamanna_Verma_Resume.pdf';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      showToast({
        title: 'Downloading resume',
        description: resume.fileName,
        type: 'success',
      });
    } catch {
      showToast({
        title: 'Unable to download resume',
        description: 'Please try again or request it via the contact form.',
        type: 'error',
      });
    }
  }, [showToast]);

  const handlePrevCert = useCallback(() => {
    setActiveCertIndex((prev) => {
      if (prev === null || certificates.length === 0) return null;
      return (prev - 1 + certificates.length) % certificates.length;
    });
  }, []);

  const handleNextCert = useCallback(() => {
    setActiveCertIndex((prev) => {
      if (prev === null || certificates.length === 0) return null;
      return (prev + 1) % certificates.length;
    });
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors duration-200 dark:bg-[#090d12] dark:text-slate-100">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-emerald-600 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      <Navbar profile={profile} />

      <main id="main-content">
        <Hero
          profile={profile}
          onDownloadResume={handleDownloadResume}
          onOpenAssistant={() => setAssistantOpen(true)}
        />
        <About profile={profile} />
        <Projects
          projects={projects}
          onSelectProject={setSelectedProject}
        />
        <Skills skillsData={skillsData} />
        <GitHubActivity profile={profile} />
        <Certificates
          certificates={certificates}
          onSelectCertificate={setActiveCertIndex}
        />
        <Experience experienceData={experienceData} />
        <Contact profile={profile} />
      </main>

      <Footer profile={profile} />

      <ProjectDrawer
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />

      <CertificateModal
        certificates={certificates}
        activeIndex={activeCertIndex}
        onClose={() => setActiveCertIndex(null)}
        onPrev={handlePrevCert}
        onNext={handleNextCert}
      />

      <VoiceAssistant
        isOpen={assistantOpen}
        onOpenChange={setAssistantOpen}
        onScrollTo={handleScrollTo}
        onOpenProject={handleOpenProjectById}
        onDownloadResume={handleDownloadResume}
      />
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <ToastProvider>
          <PortfolioShell />
        </ToastProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}
