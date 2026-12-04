import { Category, Project } from './_models/Project';

const github = 'https://github.com/suhaasbadada/';
const slides = (prefix: string, count: number, ext = 'png') =>
  Array.from({ length: count }, (_, i) => `assets/${prefix}${i + 1}.${ext}`);
export const categories: Category[] = ['Applied AI', 'Data & research', 'Web apps', 'Developer tools'];
export const projects: Project[] = [
  {
    slug: 'handsfree',
    name: 'HandsFree',
    year: 2026,
    category: 'Applied AI',
    summary:
      'Local-first dictation for Mac. Tap a shortcut, speak, and put the transcript back in the text field where you started.',
    note: 'Whisper runs on Apple Silicon using Metal. After the initial model download, dictation works offline without an account or cloud transcription. If HandsFree can’t verify the original field, it offers a manual paste instead.',
    url: 'https://suhaasbadada.github.io/handsfree/',
    source: github + 'handsfree',
    pictures: ['assets/previews/handsfree-window.webp', 'assets/previews/handsfree-editor.webp'],
    captions: [
      'HandsFree on macOS (local usage totals hidden)',
      'Private dictation editor and microphone controls',
    ],
    tags: ['macOS', 'Whisper', 'Metal', 'Rust', 'Tauri', 'TypeScript'],
  },
  {
    slug: 'widenet',
    name: 'Widenet',
    year: 2026,
    category: 'Applied AI',
    summary:
      'A job-search copilot that turns a résumé and job description into tailored answers, cover letters and outreach drafts.',
    url: 'https://widenet.vercel.app',
    pictures: slides('wn', 3),
    tags: ['FastAPI', 'Next.js', 'Supabase', 'Groq API'],
  },
  {
    slug: 'strike3',
    name: 'Strike3',
    year: 2026,
    category: 'Applied AI',
    summary: 'Read the page, then shrink the file: a custom OCR model paired with lossless text compression.',
    note: 'Built in under 24 hours for the Luddy Hackathon. A convolutional neural network recognizes the text; adaptive Huffman coding compresses that text without discarding characters.',
    url: 'https://strike3-hackathon.vercel.app',
    pictures: slides('strike', 3),
    captions: [
      'Compression pipeline overview',
      'Adaptive Huffman tree visualization',
      'Image upload for optical character recognition',
    ],
    tags: ['FastAPI', 'Next.js', 'PyTorch', 'Render', 'Vercel', 'OpenCV'],
  },
  {
    slug: 'hoosier-prints',
    name: 'Hoosier Prints',
    year: 2026,
    category: 'Web apps',
    summary:
      'A campus printer finder for IU students who need the nearest available printer, right from their phone.',
    note: 'Geolocation puts nearby printers on a campus map. The installable progressive web app keeps the same finder close at hand on mobile.',
    url: 'https://hoosier-prints.web.app/',
    pictures: ['assets/hp.png', 'assets/hp-pwa.png'],
    captions: ['Printer locations on the campus map', 'Hoosier Prints in its mobile layout'],
    tags: ['React', 'PWA', 'Firebase', 'Geolocation', 'Python', 'Copilot'],
  },
  {
    slug: 'softlight-agent',
    name: 'SoftLight Agent',
    year: 2025,
    category: 'Applied AI',
    summary:
      'A browser automation agent that turns repetitive data-entry tasks into sequences of UI actions.',
    url: github + 'softlight_agent',
    pictures: ['assets/sl.mp4'],
    tags: ['FastAPI', 'Playwright', 'Groq API', 'Automation'],
  },
  {
    slug: 'mailmart',
    name: 'MailMart',
    year: 2025,
    category: 'Web apps',
    summary: 'An email-offer storefront that groups promotional messages into deals you can browse.',
    url: 'https://mailmart.vercel.app/',
    pictures: [],
    tags: ['FastAPI', 'Next.js', 'PostgreSQL'],
  },
  {
    slug: 'innovaite',
    name: 'InnovAIte',
    year: 2025,
    category: 'Applied AI',
    summary:
      'An idea evaluation portal that compares proposals by business impact, return on investment and strategic fit.',
    url: github + '4tokens',
    pictures: slides('ia', 8, 'jpg'),
    tags: ['AI agents', 'LangChain', 'Flask', 'Power BI'],
  },
  {
    slug: 'indiana-toxicity-watch',
    name: 'Indiana Toxicity Watch',
    year: 2024,
    category: 'Data & research',
    summary:
      'An interactive atlas of chemical releases and environmental health risks across 90+ Indiana counties.',
    note: 'I worked with public health researchers to bring release incidents, population exposure and industrial sites into one place. County maps and Power BI dashboards let visitors move from a statewide pattern to a local question.',
    url: 'https://toxwatch.oneill.indiana.edu/',
    source: github + 'jimmy_johns',
    pictures: slides('itw', 6),
    captions: [
      'County search on the landing page',
      'County suggestions',
      'Incident details on the county map',
      'Indiana Toxicity Watch map filters',
      'Chemical-release breakdown by facility',
      'Chemical-release trend over time',
    ],
    tags: ['ML', 'Power BI', 'Data analysis', 'Flask', 'React', 'Python', 'HTML', 'CSS'],
  },
  {
    slug: 'vocabcards',
    name: 'VocabCards',
    year: 2023,
    category: 'Web apps',
    summary: 'A vocabulary practice app for GRE candidates, with gamified flashcards for repeat study.',
    url: github + 'VocabCards',
    pictures: slides('vc', 4),
    tags: ['Angular', 'ASP.NET Web API', 'SQL', 'Azure', 'Firebase', 'Material UI', 'SSMS'],
  },
  {
    slug: 'resusight',
    name: 'ResuSight',
    year: 2023,
    category: 'Applied AI',
    summary:
      'An interview preparation tool that reads a résumé and generates questions tailored to the candidate.',
    url: github + 'ResuSight',
    pictures: slides('rs', 4),
    tags: ['AI agents', 'Flask', 'MongoDB', 'GraphQL'],
  },
  {
    slug: 'am-i-okay',
    name: 'Am I Okay',
    year: 2022,
    category: 'Applied AI',
    summary: 'A Hoya Hacks prototype exploring symptom analysis and nearby medical facility lookup.',
    url: 'https://devpost.com/software/amiok',
    pictures: slides('amiok', 3),
    tags: ['ML', 'GCP API', 'Flask', 'JavaScript', 'jQuery'],
  },
  {
    slug: 'resume-generator',
    name: 'Resume Generator',
    year: 2022,
    category: 'Web apps',
    summary: 'A template-based builder that turns structured work and education history into a résumé.',
    url: github + 'ResumeGenerator',
    pictures: slides('rg', 9),
    tags: ['Flask', 'Firebase', 'Python', 'JavaScript'],
  },
  {
    slug: 'mvbt-encryptor',
    name: 'MVBT Encryptor',
    year: 2021,
    category: 'Developer tools',
    summary:
      'An experimental multilayer encryption project with a web interface for trying different input types.',
    url: github + 'MVBT-Encryptor',
    pictures: slides('mvbt', 3),
    tags: ['Cryptography', 'Flask', 'Python', 'HTML', 'CSS'],
  },
  {
    slug: 'food-decision-helper',
    name: 'Food Decision Helper',
    year: 2021,
    category: 'Applied AI',
    summary: 'A recommendation app that suggests food based on the user’s mood.',
    url: github + 'Food-Decision-Helper',
    pictures: slides('fdh', 5),
    tags: ['ML', 'Flask', 'Python', 'HTML', 'CSS'],
  },
  {
    slug: 'caesar-cipher',
    name: 'Caesar Cipher Encryption',
    year: 2021,
    category: 'Developer tools',
    summary: 'A desktop visualization of how a Caesar cipher shifts characters during encryption.',
    url: github + 'Caesar-Cipher-Tkinter-',
    pictures: slides('cc', 2),
    tags: ['Cryptography', 'Tkinter', 'Python'],
  },
  {
    slug: 'book-recommendations',
    name: 'Book Recommendation Engine',
    year: 2021,
    category: 'Data & research',
    summary: 'A notebook-based recommender for exploring a book catalog and discovering related reads.',
    url: github + 'Book-Recommendation-Engine-Recommender-System',
    pictures: slides('bre', 1),
    tags: ['ML', 'Python', 'Jupyter'],
  },
  {
    slug: 'loan-pay-analysis',
    name: 'Loan Pay Analysis',
    year: 2020,
    category: 'Data & research',
    summary: 'An exploration of international loan records and predictive models for repayment risk.',
    url: github + 'Loan-Pay-Analysis',
    pictures: slides('lpa', 1),
    tags: ['ML', 'Python', 'Jupyter'],
  },
  {
    slug: 'shop-management-system',
    name: 'Shop Management System',
    year: 2020,
    category: 'Web apps',
    summary: 'A PHP and MySQL application for managing shop inventory and orders.',
    url: github + 'shop-management-system',
    pictures: slides('sms', 9),
    tags: ['PHP', 'MySQL', 'HTML', 'CSS'],
  },
];
export const selectedWork = ['indiana-toxicity-watch', 'strike3', 'hoosier-prints'].map(
  (slug) => projects.find((p) => p.slug === slug)!,
);
export const linkLabel = (project: Project) =>
  project.url.startsWith(github)
    ? 'Source code'
    : project.url.includes('devpost.com')
      ? 'Devpost'
      : 'Visit site';
