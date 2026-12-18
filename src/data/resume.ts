/**
 * Single source of truth for the résumé on the site. It feeds the home page
 * and `/cv/`. `public/cv.pdf` is kept by hand and must be updated separately.
 *
 * Text fields support `**emphasis**` (rendered as <strong>); nothing else
 * is interpreted.
 */

/** A calendar month in `YYYY-MM` format, e.g. `"2022-01"`. */
export type YearMonth = `${number}-${number}`;

/** A period of time. Without `end`, it is ongoing. */
export interface Period {
  readonly start: YearMonth;
  readonly end?: YearMonth;
}

export interface Job {
  readonly role: string;
  readonly company: string;
  readonly period: Period;
  readonly location: string;
  readonly industry: string;
  readonly responsibilities: readonly string[];
  readonly accomplishments: readonly string[];
}

export interface Project {
  readonly name: string;
  readonly url: string;
  readonly language: string;
  readonly description: string;
}

export interface SkillGroup {
  readonly name: string;
  readonly skills: readonly string[];
}

export interface Education {
  readonly degree: string;
  readonly institution: string;
  readonly period: Period;
  readonly location: string;
}

export interface Language {
  readonly name: string;
  readonly level: string;
}

export interface Resume {
  readonly name: string;
  readonly role: string;
  /** One-line pitch used in the home page hero and meta descriptions. */
  readonly headline: string;
  readonly location: string;
  readonly contact: {
    readonly email: string;
    readonly phone: string;
    readonly github: string;
    readonly linkedin: string;
  };
  /** Receives the years of experience, computed at build time from `experience`. */
  readonly summary: (context: { readonly years: number }) => string;
  /** Most recent first. */
  readonly experience: readonly Job[];
  readonly skills: readonly SkillGroup[];
  /** Skills from `skills` to emphasize: shown on the home page and highlighted in the CV. */
  readonly coreSkills: readonly string[];
  readonly education: readonly Education[];
  readonly languages: readonly Language[];
  readonly projects: readonly Project[];
}

export const resume: Resume = {
  name: "Álvaro Torres Cogollo",
  role: "Senior DevOps Engineer",
  headline: "Specializing in Infrastructure as Code, cloud infrastructure, and automation.",
  location: "Madrid, Spain",
  contact: {
    email: "atorrescogollo@gmail.com",
    phone: "+34 649 534 655",
    github: "https://github.com/atorrescogollo",
    linkedin: "https://www.linkedin.com/in/atorrescogollo",
  },
  summary: ({ years }) =>
    `${years}+ years of experience as a Senior DevOps / SRE Engineer with proven experience in Infrastructure as Code, automation, and large-scale cloud infrastructure on AWS. Expert in Terraform/OpenTofu, Kubernetes, and CI/CD workflows. Strong development background in Go and Python. Recognized for a proactive, research-driven approach and deep technical understanding across infrastructure domains.`,
  experience: [
    {
      role: "Senior DevOps Engineer",
      company: "Too Good To Go",
      period: { start: "2022-01" },
      location: "Madrid, Spain",
      industry: "Food Waste Reduction Marketplace (B2C)",
      responsibilities: [
        "Ensure **high availability, reliability, and scalability** of core infrastructure, including onboarding new regions and supporting new product features.",
        "Support product and engineering teams by managing infrastructure, enabling them to focus on feature development and bug fixes.",
      ],
      accomplishments: [
        "Led a **company-wide Terraform/OpenTofu rebuild**, designing and implementing scalable infrastructure, onboarding multiple teams, and establishing best practices for maintainable Infrastructure as Code.",
        "Built a **company-wide CLI in Golang from scratch**, now used daily by front-end, back-end, infrastructure, and finance teams to streamline workflows.",
        "Developed a **High Availability core alerting system using Python**, AWS Lambda, and SQS, through which all alerts are filtered and routed to the appropriate destinations; became a critical component for incident response across the company.",
        "Migrated the **most critical CI workflow to GitHub Actions from Jenkins**, resolving significant technical debt while achieving faster, cache-efficient, and more reliable pipelines.",
      ],
    },
    {
      role: "DevOps Engineer",
      company: "Telefónica",
      period: { start: "2019-07", end: "2022-01" },
      location: "Madrid, Spain",
      industry: "Telecommunications Services",
      responsibilities: [
        "Maintain the development environment and tooling for the company’s R&D business branch.",
        "Support product and engineering teams with infrastructure, CI/CD pipelines, and internal developer tooling.",
      ],
      accomplishments: [
        "Co-developed an **Internal Developer Platform (Python + React)** serving as a marketplace for developers, simplifying resource discovery and access.",
        "Co-led the setup of **OpenShift/Kubernetes clusters**, establishing scalable, reliable environments for R&D teams.",
        "Maintained **CI/CD as a Service platform based on Jenkins and GitHub Actions**, ensuring fast, reliable, and consistent deployments across multiple teams.",
      ],
    },
    {
      role: "Linux Systems Administrator",
      company: "Adminia Sistemas S.L.",
      period: { start: "2018-09", end: "2019-07" },
      location: "Madrid, Spain",
      industry: "IT Service Provider",
      responsibilities: ["Maintain high-availability systems for daily use by office staff."],
      accomplishments: [
        "Ensured reliable operation and availability of Linux and FreeBSD infrastructure, including mail servers, storage systems, and physical hosting.",
      ],
    },
  ],
  skills: [
    {
      name: "Platform",
      skills: [
        "Amazon Web Services (AWS)",
        "Terraform / OpenTofu",
        "Kubernetes",
        "ArgoCD",
        "Prometheus / Grafana",
        "GitHub Actions",
        "Jenkins",
        "Linux",
      ],
    },
    {
      name: "Languages & tools",
      skills: ["Golang", "Python", "Bash", "TypeScript", "Sentry", "PagerDuty", "Spacelift"],
    },
    {
      name: "Approach",
      skills: [
        "Research & Development (R&D)",
        "Deep technical understanding",
        "Proactive mindset",
        "Pragmatic thinking",
        "Problem solving",
        "Analytical thinking",
      ],
    },
  ],
  coreSkills: [
    "Amazon Web Services (AWS)",
    "Terraform / OpenTofu",
    "Kubernetes",
    "GitHub Actions",
    "Golang",
    "Python",
  ],
  education: [
    {
      degree: "Telecommunications & Telematics Engineering",
      institution: "Polytechnic University of Madrid",
      period: { start: "2014-09", end: "2020-06" },
      location: "Madrid, Spain",
    },
  ],
  languages: [
    { name: "Spanish", level: "Native" },
    { name: "English", level: "Fluent" },
  ],
  projects: [
    {
      name: "Offensive Tor Toolkit",
      url: "https://github.com/atorrescogollo/offensive-tor-toolkit",
      language: "Go",
      description:
        "Offensive Tor Toolkit is a Go-based collection of tools designed to simplify Tor usage during exploitation and post-exploitation activities. Each tool embeds its own isolated Tor instance, allowing the operator to execute tasks by uploading a single self-contained file to the target system.",
    },
    {
      name: "mtlsocks5",
      url: "https://github.com/atorrescogollo/mtlsocks5",
      language: "Go",
      description:
        "Transparent SOCKS5 proxy implemented over mTLS, enabling secure and authenticated routing of client traffic through a remote server. It provides VPN-like connectivity by transparently forwarding outbound requests through an encrypted tunnel.",
    },
  ],
};
