// Everything written on the page comes from this file and skills.ts.
// Edit the text here, save, and the site updates.

export const person = {
  name: ['Shweta', 'Ingole'],
  title: 'Software tester',
  tagline: 'Software tester with an eye for detail.',
  intro:
    'I test web applications by hand, and automate them with Selenium and TestNG. In my current job I check image data for accuracy and consistency.',
  photoAlt: 'Shweta Ingole, smiling, in a navy blazer',
  about:
    'Detail-oriented, with experience in image annotation, and now moving into software testing. I am looking to learn and grow in a QA role within a supportive team.',
  email: 'shwetaingole50@gmail.com',
  linkedin: 'https://www.linkedin.com/in/shweta-ingole-6bb7bb245',
  github: 'https://github.com/shwetai50',
};

// The short list beside the photo. The page tests each line live.
export const facts = [
  { label: 'Now', value: 'Data annotator at Spireon, since October 2022' },
  { label: 'Testing', value: 'Manual, automation and API testing' },
  { label: 'Tools', value: 'Selenium, TestNG, Postman, Jenkins and Jira' },
  { label: 'Code and data', value: 'Java, Python and MySQL' },
  { label: 'Certifications', value: 'ISTQB, and testing with AI from IBM SkillsNetwork' },
];

export const job = {
  heading: 'Data annotator, Spireon',
  dates: 'October 2022 to present. I label and check the images that teach computer vision models what they see.',
  // The street image plays one scene for each of these four, in this order.
  duties: [
    {
      name: 'Annotate',
      text: 'Label objects, classes and regions in each image, following the project guidelines.',
    },
    {
      name: 'Validate',
      text: 'Review annotated data for accuracy, consistency and quality standards.',
    },
    {
      name: 'Correct',
      text: 'Fix perspective and grid with fSpy, and position every object precisely.',
    },
    {
      name: 'Collaborate',
      text: 'Resolve annotation issues with developers and data science teams to improve the dataset.',
    },
  ],
  tools: 'Tools at work: fSpy, Jira, Wiki, GitHub, Python, Java, JavaScript and React.',
};

export const projects = [
  {
    name: 'TravelNest',
    kind: 'Travel booking web application',
    points: [
      'Manual functional and regression testing across 25 routes, six booking modules, and user and admin roles',
      'Test cases, access control checks, and defects documented with steps and severity',
      'Key flows automated with Selenium WebDriver and TestNG',
      'REST APIs tested in Postman, with regression runs through Jenkins and Git',
    ],
  },
  {
    name: 'Banking application',
    kind: 'Banking web application',
    points: [
      'Automated tests for registering an account, checking a balance and sending money',
      'Built with Java, Selenium WebDriver and TestNG, running in Chrome',
      'Data-driven testing for wider coverage',
      'Reports generated to confirm functionality and reliability',
    ],
  },
];

export const certifications = [
  'International Software Testing Qualifications Board (ISTQB)',
  'Master in Software Testing with AI, IBM SkillsNetwork',
  'Prompt Engineering, TDD and BDD, Software Testing, SQL, IBM SkillsNetwork',
  'National Skill Development Corporation (NSDC)',
  'Software Testing with AI, IT Vedant',
];

export const education = [
  'Bachelor of Engineering, PVPIT, Pune, 2021',
  'Diploma, Government Polytechnic, Yavatmal, 2018',
];

export const contact = {
  heading: 'Got bugs? Send them over.',
  text: 'I am looking for a QA role in a supportive team.',
};
