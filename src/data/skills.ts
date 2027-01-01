// The twelve skills in the collection. Each one has its own beetle.

export interface Beetle {
  /** Dark, main and highlight colour. */
  a: string;
  b: string;
  c: string;
  /** Size, about 0.8 to 1. */
  s: number;
  /** Width. */
  w?: number;
  /** Horns: 1 for a single horn, 2 for a pair. */
  h?: number;
  /** Pattern: 1 for spots, 2 for bands. Lines if left out. */
  p?: number;
  /** Extra feeler length. */
  t?: number;
}

const colours = {
  violet: { a: '#3a1a7a', b: '#8d5bff', c: '#e6d6ff' },
  teal: { a: '#07504d', b: '#1fcab8', c: '#d2fff6' },
  orange: { a: '#7a2410', b: '#ff7a3d', c: '#ffe3b8' },
  blue: { a: '#0f3f86', b: '#3f9dff', c: '#d8f0ff' },
  pink: { a: '#6a1140', b: '#ff4f93', c: '#ffd9e8' },
  gold: { a: '#5c4204', b: '#f0b429', c: '#fff3c4' },
  green: { a: '#0f5a2c', b: '#38d67a', c: '#ddffe4' },
};

export const skills: { name: string; kind: string; text: string; beetle: Beetle }[] = [
  {
    name: 'Manual testing',
    kind: 'Testing',
    text: 'Functional, non-functional and regression testing, with 25 routes and two user roles on TravelNest.',
    beetle: { ...colours.orange, s: 1, h: 2, w: 1.12 },
  },
  {
    name: 'Selenium',
    kind: 'Automation',
    text: 'Selenium WebDriver for the main user flows in TravelNest and the banking application.',
    beetle: { ...colours.green, s: 0.96, h: 1 },
  },
  {
    name: 'Java',
    kind: 'Language',
    text: 'The language behind my Selenium and TestNG tests.',
    beetle: { ...colours.gold, s: 0.9, p: 1, w: 1.1 },
  },
  {
    name: 'Python',
    kind: 'Language',
    text: 'A language I know alongside Java, and part of the toolset at Spireon.',
    beetle: { ...colours.blue, s: 0.84, h: 2, w: 0.95 },
  },
  {
    name: 'API testing',
    kind: 'Testing',
    text: 'REST APIs tested with Postman on TravelNest.',
    beetle: { ...colours.pink, s: 0.9, p: 1 },
  },
  {
    name: 'TestNG',
    kind: 'Automation',
    text: 'Organises my automated tests, including data-driven tests for the banking application.',
    beetle: { ...colours.violet, s: 0.84, t: 0.08 },
  },
  {
    name: 'Playwright',
    kind: 'Automation',
    text: 'Browser automation with Playwright, alongside Selenium.',
    beetle: { ...colours.teal, s: 0.84, p: 2, w: 1.06 },
  },
  {
    name: 'Jira',
    kind: 'Defects',
    text: 'My defect tracking tool, also used at Spireon.',
    beetle: { ...colours.pink, s: 1, h: 1, w: 1.14 },
  },
  {
    name: 'MySQL',
    kind: 'Database',
    text: 'Databases with MySQL, backed by a course in SQL from IBM SkillsNetwork.',
    beetle: { ...colours.blue, s: 0.78, w: 0.86 },
  },
  {
    name: 'Jenkins',
    kind: 'Pipeline',
    text: 'Runs automated regression for TravelNest in a CI/CD pipeline.',
    beetle: { ...colours.green, s: 0.8, p: 2 },
  },
  {
    name: 'GitHub',
    kind: 'Git and CI/CD',
    text: 'Git and GitHub for projects and at Spireon. GitHub Actions CI/CD builds and deploys this site.',
    beetle: { ...colours.violet, s: 0.8, p: 1, w: 1.05 },
  },
  {
    name: 'SDLC, STLC',
    kind: 'Process',
    text: 'Software development and testing life cycles, from requirements to retest.',
    beetle: { ...colours.gold, s: 0.78 },
  },
];
