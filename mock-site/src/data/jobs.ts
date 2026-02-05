export interface Job {
  id: string
  slug: string
  title: string
  company: string
  location: string
  type: string
  salary: string
  description: string
  requiredSkills: string[]
  preferredSkills: string[]
  experience: string
  education: string
  responsibilities: string[]
}

export const jobs: Job[] = [
  {
    id: '1',
    slug: 'frontend-engineer',
    title: 'Frontend Engineer',
    company: 'TechCorp',
    location: 'Remote',
    type: 'Full-time',
    salary: '$90K - $120K',
    description:
      'We are looking for a talented Frontend Engineer to join our growing product team. You will own the user-facing layer of our platform, working closely with designers and backend engineers to ship polished, performant experiences. You should be comfortable making architectural decisions for the frontend and have a strong eye for detail.',
    requiredSkills: ['React', 'TypeScript', 'CSS', 'HTML', 'Git'],
    preferredSkills: ['Tailwind CSS', 'Next.js', 'Redux', 'Unit Testing', 'Figma'],
    experience: '2-4 years',
    education: "Bachelor's in Computer Science or equivalent",
    responsibilities: [
      'Build responsive, accessible web interfaces using React and TypeScript',
      'Collaborate closely with product designers and backend engineers',
      'Write clean, maintainable code with proper documentation',
      'Implement unit and integration tests for frontend components',
      'Participate in code reviews and contribute to frontend architecture decisions',
    ],
  },
  {
    id: '2',
    slug: 'backend-engineer',
    title: 'Backend Engineer',
    company: 'DataFlow',
    location: 'San Francisco, CA',
    type: 'Full-time',
    salary: '$100K - $140K',
    description:
      'DataFlow is hiring a Backend Engineer to help build and scale our data processing platform. You will design APIs, manage database schemas, and ensure our systems handle millions of requests per day. You should have deep experience with distributed systems and a passion for writing code that runs at scale.',
    requiredSkills: ['Node.js', 'TypeScript', 'PostgreSQL', 'Docker', 'REST APIs'],
    preferredSkills: ['Redis', 'AWS', 'GraphQL', 'Microservices', 'Kubernetes'],
    experience: '3-5 years',
    education: "Bachelor's in Computer Science or related field",
    responsibilities: [
      'Design and implement RESTful and GraphQL APIs',
      'Manage PostgreSQL databases and write complex queries',
      'Build and maintain Docker containers and CI/CD pipelines',
      'Implement caching strategies using Redis',
      'Monitor system performance and optimize bottlenecks',
    ],
  },
  {
    id: '3',
    slug: 'fullstack-engineer',
    title: 'Full Stack Engineer',
    company: 'StartupAI',
    location: 'Remote (US)',
    type: 'Full-time',
    salary: '$110K - $150K',
    description:
      'StartupAI is an early-stage company building AI-powered developer tools. We need a versatile Full Stack Engineer who can ship features end-to-end, from React components to backend APIs to cloud infrastructure. We move fast and value engineers who can own entire features independently.',
    requiredSkills: ['React', 'Node.js', 'TypeScript', 'PostgreSQL', 'Git', 'AWS'],
    preferredSkills: ['Tailwind CSS', 'Docker', 'Redis', 'CI/CD', 'Python', 'ML basics'],
    experience: '3-6 years',
    education: 'Bachelor\'s in Computer Science',
    responsibilities: [
      'Build full-stack features from UI to database',
      'Deploy and maintain services on AWS',
      'Participate in code reviews and system design discussions',
      'Work directly with customers to understand their needs',
      'Help define and implement engineering best practices',
    ],
  },
  {
    id: '4',
    slug: 'devops-engineer',
    title: 'DevOps Engineer',
    company: 'InfraScale',
    location: 'New York, NY',
    type: 'Full-time',
    salary: '$120K - $160K',
    description:
      'InfraScale is seeking a DevOps Engineer to manage and scale our cloud infrastructure. You will design CI/CD pipelines, manage Kubernetes clusters, optimize cloud costs, and ensure high availability across our systems. You should have deep expertise in infrastructure-as-code and cloud platforms.',
    requiredSkills: ['Kubernetes', 'Docker', 'CI/CD', 'AWS', 'Terraform', 'Linux'],
    preferredSkills: ['Prometheus', 'Grafana', 'Ansible', 'Python', 'Go', 'Helm'],
    experience: '4-7 years',
    education: 'Bachelor\'s in Computer Science or Systems Administration',
    responsibilities: [
      'Design and maintain Kubernetes clusters for production workloads',
      'Build and optimize CI/CD pipelines using Jenkins and GitLab CI',
      'Manage infrastructure-as-code using Terraform',
      'Monitor system metrics and implement alerting strategies',
      'Automate deployment and infrastructure provisioning',
      'Manage AWS resources and optimize cloud spending',
    ],
  },
]

export function getJobBySlug(slug: string): Job | undefined {
  return jobs.find((j) => j.slug === slug)
}
