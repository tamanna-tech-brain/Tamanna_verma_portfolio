import profile from '../data/profile.json';
import projects from '../data/projects.json';
import skillsData from '../data/skills.json';
import certificates from '../data/certificates.json';
import experienceData from '../data/experience.json';

export const FALLBACK_REPLY =
  "I don't know that, but you can reach Tamanna via the contact form.";

/**
 * Structured local knowledge base built strictly from src/data/*.json.
 */
export function buildKnowledgeBase() {
  const flatSkills = skillsData.categories.flatMap((cat) =>
    cat.items.map((item) => ({
      ...item,
      category: cat.name,
    }))
  );

  return {
    profile,
    projects,
    skills: flatSkills,
    skillCategories: skillsData.categories,
    certificates,
    experience: experienceData.experience,
    achievements: experienceData.achievements,
  };
}

const OUT_OF_SCOPE_PATTERNS = [
  /\bphone\b/,
  /\bmobile\b/,
  /\bwhatsapp\b/,
  /\bcall\b/,
  /\bcgpa\b/,
  /\bgpa\b/,
  /\bpercentage\b/,
  /\bmarks\b/,
  /\bsalary\b/,
  /\bctc\b/,
  /\bcompensation\b/,
  /\bage\b/,
  /\bbirthday\b/,
  /\bhome address\b/,
  /\bweather\b/,
  /\bjoke\b/,
  /\brust\b/,
  /\bgolang\b/,
  /\bkubernetes\b/,
  /\bswift\b/,
  /\bkotlin\b/,
  /\bphp\b/,
  /\bruby\b/,
  /\bangular\b/,
  /\bvue\b/,
  /\bdjango\b/,
  /\bflask\b/,
  /\bspring boot\b/,
  /\baws\b/,
  /\bdocker\b/,
];

function findProjectMatch(normalized) {
  const aliases = [
    { id: 'nagrik-sathi', terms: ['nagrik sathi', 'nagrik', 'nagarik', 'scheme'] },
    { id: 'krishipool', terms: ['krishipool', 'krishi', 'agri', 'farmer', 'mandi'] },
    { id: 'shopkeeper-management', terms: ['shopkeeper', 'bucket'] },
    { id: 'youtube-backend-clone', terms: ['youtube', 'video api', 'postman'] },
    { id: 'campusbite', terms: ['campusbite', 'campus bite', 'canteen'] },
  ];

  for (const entry of aliases) {
    if (entry.terms.some((term) => normalized.includes(term))) {
      return projects.find((p) => p.id === entry.id) || null;
    }
  }
  return null;
}

/**
 * Pure deterministic intent matcher over local portfolio JSON data.
 * Never invents facts outside src/data/*.json.
 */
export function matchAssistantIntent(rawInput) {
  const kb = buildKnowledgeBase();
  const text = String(rawInput || '').trim();
  const q = text.toLowerCase().replace(/[^\w\s/-]/g, ' ').replace(/\s+/g, ' ').trim();

  if (!q) {
    return {
      reply:
        'Ask me about Tamanna’s projects, Nagrik Sathi, skills, certificates, internship, or say "download resume" or "go to contact".',
      action: null,
    };
  }

  // Strictly block questions outside the portfolio dataset first
  if (OUT_OF_SCOPE_PATTERNS.some((rx) => rx.test(q))) {
    return {
      reply: FALLBACK_REPLY,
      action: null,
    };
  }

  // Greetings / help
  if (/^(hi|hello|hey|help|commands|what can you do|menu)$/.test(q) || q.includes('what can you')) {
    return {
      reply:
        'You can say "show projects", "open Nagrik Sathi", "what are her skills", "show certificates", "download resume", or "go to contact".',
      action: null,
    };
  }

  // Resume download
  if (q.includes('resume') || q.includes('cv')) {
    return {
      reply: kb.profile.resume.ready
        ? 'Starting download for Tamanna Verma’s resume PDF.'
        : 'Opening the resume download option. Note that the resume PDF is currently marked TODO.',
      action: { type: 'DOWNLOAD_RESUME' },
    };
  }

  // Specific project lookup (e.g., "open Nagrik Sathi")
  const matchedProject = findProjectMatch(q);
  if (matchedProject) {
    return {
      reply: `${matchedProject.title} (${matchedProject.role === 'TODO' ? matchedProject.status : matchedProject.role}): ${matchedProject.outcome}`,
      action: { type: 'OPEN_PROJECT', projectId: matchedProject.id },
    };
  }

  // General projects
  if (
    q.includes('project') ||
    q.includes('built') ||
    q.includes('work') ||
    q.includes('flagship') ||
    q.includes('portfolio')
  ) {
    const names = kb.projects.map((p) => p.title).join(', ');
    return {
      reply: `Scrolling to Projects. Her flagship is Nagrik Sathi, alongside ${names.replace('Nagrik Sathi, ', '')}.`,
      action: { type: 'SCROLL_TO', target: 'projects' },
    };
  }

  // Certificates
  if (
    q.includes('certificate') ||
    q.includes('certification') ||
    q.includes('credential') ||
    q.includes('nasscom') ||
    q.includes('vibe coding') ||
    q.includes('geeksforgeeks') ||
    q.includes('gfg')
  ) {
    return {
      reply: `Scrolling to Certificates. She holds ${kb.certificates.length} listed credentials, including NASSCOM FutureSkills Prime Vibe Coding (100% Gold), Cisco Networking Academy AI & Data Analytics courses, and GeeksforGeeks Python.`,
      action: { type: 'SCROLL_TO', target: 'certificates' },
    };
  }

  // Experience & Achievements & Hackathons
  if (
    q.includes('experience') ||
    q.includes('intern') ||
    q.includes('cisco') ||
    q.includes('aicte') ||
    q.includes('achievement') ||
    q.includes('hackathon') ||
    q.includes('decode sih') ||
    q.includes('buildverse') ||
    q.includes('gdg')
  ) {
    const exp = kb.experience[0];
    return {
      reply: `Scrolling to Experience & Achievements. Tamanna completed the ${exp.organization} ${exp.role} (${exp.period}), earned 100% Gold in NASSCOM Vibe Coding, and participated in Decode SIH (IIIT Delhi), BuildVerse, and GDG Hackathon.`,
      action: { type: 'SCROLL_TO', target: 'experience' },
    };
  }

  // Skills — check known skills or general skill query
  const knownSkillNames = kb.skills.map((s) => s.name.toLowerCase());
  const asksSpecificKnownSkill = knownSkillNames.some((s) => {
    const token = s.replace(/[^a-z0-9]/g, ' ').trim();
    return token && q.includes(token);
  });

  if (
    q.includes('skill') ||
    q.includes('stack') ||
    q.includes('tech') ||
    q.includes('language') ||
    q.includes('backend') ||
    q.includes('frontend') ||
    q.includes('database') ||
    q.includes('mern') ||
    q.includes('dsa') ||
    q.includes('oop') ||
    q.includes('dbms') ||
    asksSpecificKnownSkill
  ) {
    return {
      reply:
        'Scrolling to Skills. Core stack includes JavaScript, Java, Python (working knowledge), React, Node.js, Express, REST APIs, JWT/OTP auth, MongoDB, Mongoose, Git, Postman, OOP, DBMS, and DSA in Java.',
      action: { type: 'SCROLL_TO', target: 'skills' },
    };
  }

  // GitHub
  if (q.includes('github') || q.includes('commit') || q.includes('repo') || q.includes('contribution')) {
    return {
      reply: `Scrolling to GitHub Activity for @${kb.profile.socials.github.username}.`,
      action: { type: 'SCROLL_TO', target: 'github' },
    };
  }

  // Contact / hiring
  if (
    q.includes('contact') ||
    q.includes('email') ||
    q.includes('reach') ||
    q.includes('hire') ||
    q.includes('message') ||
    q.includes('linkedin')
  ) {
    return {
      reply: `Scrolling to Contact. ${kb.profile.availability} You can send a message through the contact form or connect on LinkedIn.`,
      action: { type: 'SCROLL_TO', target: 'contact' },
    };
  }

  // About / education / availability / who
  if (
    q.includes('about') ||
    q.includes('who is') ||
    q.includes('tamanna') ||
    q.includes('education') ||
    q.includes('college') ||
    q.includes('lnct') ||
    q.includes('degree') ||
    q.includes('btech') ||
    q.includes('b tech') ||
    q.includes('graduate') ||
    q.includes('graduation') ||
    q.includes('2028') ||
    q.includes('bhopal') ||
    q.includes('location') ||
    q.includes('where') ||
    q.includes('available') ||
    q.includes('availability') ||
    q.includes('role')
  ) {
    const edu = kb.profile.education;
    return {
      reply: `Tamanna Verma is a ${edu.year} ${edu.degree} student at ${edu.institution} (expected ${edu.expectedGraduation}) in ${kb.profile.location}. ${kb.profile.availability}`,
      action: { type: 'SCROLL_TO', target: 'about' },
    };
  }

  return {
    reply: FALLBACK_REPLY,
    action: null,
  };
}
