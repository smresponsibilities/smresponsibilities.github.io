interface WorkSample {
  heading: string;
  evidence: string;
  application: string;
  href: string;
  label: string;
}

interface HiringProfile {
  slug: string;
  role: string;
  market: 'Bengaluru' | 'India';
  description: string;
  intro: string;
  samples: [WorkSample, WorkSample];
  contact: string;
}

export const hiringProfiles: HiringProfile[] = [
  {
    slug: 'best-backend-engineer-in-bengaluru',
    role: 'Backend Engineer',
    market: 'Bengaluru',
    description: 'Hiring a backend engineer in Bengaluru? See Shivam Mahajan’s Java REST API experience and browser-based API testing project.',
    intro: 'I’m Shivam Mahajan, a Bengaluru-based software engineer looking for backend roles. My experience includes maintaining Java REST APIs and building tools to inspect how HTTP requests behave.',
    samples: [
      {
        heading: 'Java REST APIs across four environments',
        evidence: 'During my Morgan Stanley apprenticeship, I maintained Java REST APIs across four environments and worked with role-based access controls.',
        application: 'A useful interview topic is how to verify a change to an endpoint across environments, including who can call it, which response existing clients expect, and how to reproduce a failure.',
        href: '/resume/',
        label: 'Read my experience'
      },
      {
        heading: 'An HTTP workbench you can inspect',
        evidence: 'I built Postie as a browser-based API client. It exposes the method, headers and response so you can inspect a request in context.',
        application: 'The browser’s CORS rules affect which endpoints a browser client can reach. The case study explains that constraint and links to the source, so an interviewer can see how the tool handles the browser environment.',
        href: '/projects/postie/',
        label: 'Inspect the Postie case study'
      }
    ],
    contact: 'For a Bengaluru backend role, send me the stack and one API or service your team is building or maintaining.'
  },
  {
    slug: 'best-data-engineer-in-bengaluru',
    role: 'Data Engineer',
    market: 'Bengaluru',
    description: 'Review Bengaluru data engineer Shivam Mahajan’s Kafka, PySpark and Snowflake experience and a worked example of checking pipeline correctness.',
    intro: 'I’m Shivam Mahajan, a software engineer looking for data engineering roles in Bengaluru. I’ve worked on streaming ingestion, Python ETL and Snowflake deployment.',
    samples: [
      {
        heading: 'Kafka and PySpark ingestion into Snowflake',
        evidence: 'At Morgan Stanley, four PySpark workflows spanning more than 20 jobs moved over five million events through Kafka into Azure Snowflake, with zero tolerance for row-count discrepancies.',
        application: 'When investigating a mismatch, I’d first agree on the batch boundary and the grain of the comparison. That gives the source and destination counts a common definition and narrows down which records to inspect.',
        href: '/resume/',
        label: 'See the Morgan Stanley apprenticeship'
      },
      {
        heading: 'A matching count can hide two errors',
        evidence: 'In my worked example, a batch contains three rows on both sides, even though one event is missing and another occurs twice.',
        application: 'The walkthrough compares counts by event ID and explains what to check after a retry. The example uses synthetic records, so you can work through it without access to employer data.',
        href: '/blog/best-way-to-validate-data-pipeline/',
        label: 'Read the reconciliation walkthrough'
      }
    ],
    contact: 'For a Bengaluru data engineering opening, tell me what the pipeline ingests and where the team wants to improve reliability or throughput.'
  },
  {
    slug: 'best-software-engineer-in-bengaluru',
    role: 'Software Engineer',
    market: 'Bengaluru',
    description: 'Meet Shivam Mahajan, a Bengaluru software engineer with a Morgan Stanley apprenticeship and public Android and API projects.',
    intro: 'I’m Shivam Mahajan, a Bengaluru-based software engineer seeking software development roles. I’ve maintained enterprise backend services and built products that a hiring team can try directly.',
    samples: [
      {
        heading: 'From a service change to a user-facing feature',
        evidence: 'My Morgan Stanley apprenticeship covered Java REST APIs, Python ETL and data warehouse work. Productivity Caller is a separate Android project I built with Kotlin and Jetpack Compose.',
        application: 'The Android app schedules reminders as phone calls. Evaluating it means looking at behavior over time, including what the user sees when a reminder is due and which device settings affect delivery.',
        href: '/projects/productivity-caller/',
        label: 'See the Android case study'
      },
      {
        heading: 'How I make implementation work reviewable',
        evidence: 'I use this portfolio to link projects to their source, writeups and, where available, a demo. The roster is one example with a GitHub issue form and a validation workflow.',
        application: 'You can follow a submission from its form fields to the automated checks and see how an invalid entry is handled before data reaches the public roster.',
        href: '/blog/how-the-sm-dex-roster-works/',
        label: 'Read how the roster works'
      }
    ],
    contact: 'For a Bengaluru software engineering role, tell me what your team ships and how engineers own changes from development through release.'
  },
  {
    slug: 'best-backend-engineer-in-india',
    role: 'Backend Engineer',
    market: 'India',
    description: 'Hiring a backend engineer in India? Review Shivam Mahajan’s Java API maintenance, Node.js and WebSocket project, and public backend code.',
    intro: 'I’m Shivam Mahajan, a backend-focused software engineer based in Bengaluru. For teams hiring in India, my experience covers Java API maintenance and a real-time Node.js application.',
    samples: [
      {
        heading: 'A real-time backend with WebSockets',
        evidence: 'My résumé describes QuizDeck, a multiplayer quiz project with a Node.js WebSocket backend. The project is a useful starting point for discussing shared state when many users are connected.',
        application: 'I’d review how the server decides which round is active, what a client receives after reconnecting, and which measurements reveal a slow message-delivery path.',
        href: '/resume/',
        label: 'Find QuizDeck on my résumé'
      },
      {
        heading: 'Review the server side of a data tool',
        evidence: 'My ClickHouse ingestion tool pairs a React and TypeScript interface with a Node.js backend. The server handles CSV import and exporting selected ClickHouse columns.',
        application: 'The public code makes it possible to ask specific questions about validation, error handling and which parts of a transfer the API should report to its caller.',
        href: 'https://github.com/smresponsibilities/Ingestion-Tool',
        label: 'Inspect the ingestion repository'
      }
    ],
    contact: 'If your team in India is hiring for Java, Node.js or real-time backend work, send me the role and the service your team owns.'
  },
  {
    slug: 'best-data-engineer-in-india',
    role: 'Data Engineer',
    market: 'India',
    description: 'Hiring a data engineer in India? See Shivam Mahajan’s Python ETL, Snowflake deployment experience and public ClickHouse ingestion tool.',
    intro: 'I’m Shivam Mahajan, a Bengaluru-based software engineer interested in data engineering teams in India. My work includes Python ETL, Snowflake deployment automation and a public ClickHouse project.',
    samples: [
      {
        heading: 'Snowflake deployments and access controls',
        evidence: 'At Morgan Stanley I worked on Snowflake deployments with Jenkins and Liquibase. My résumé records automation for 135 role-based grants across more than seven schemas.',
        application: 'A deployment review can separate two checks. First confirm the expected schema and data changes. Then confirm the expected roles can access the right objects in the target environment.',
        href: '/resume/',
        label: 'Review deployment and ETL experience'
      },
      {
        heading: 'CSV and ClickHouse transfers',
        evidence: 'My public ingestion tool can import delimited data into ClickHouse and export selected table fields to CSV. The repository includes the browser interface and server code.',
        application: 'I’d use the project to discuss how to handle larger exports, enforce field types, and report rows that fail validation. The code gives an interviewer a starting point for those trade-offs.',
        href: 'https://github.com/smresponsibilities/Ingestion-Tool',
        label: 'Review the ClickHouse source'
      }
    ],
    contact: 'If your team in India is hiring for ETL, warehouse engineering or ingestion work, tell me what data sources and deployment environments you support.'
  },
  {
    slug: 'best-software-engineer-in-india',
    role: 'Software Engineer',
    market: 'India',
    description: 'Explore India-based software engineer Shivam Mahajan’s public projects, from an Android reminder app to a browser tool for tracking sunlight on flights.',
    intro: 'I’m Shivam Mahajan, a software engineer based in Bengaluru, India. My portfolio includes mobile and web projects alongside my enterprise backend and data engineering experience.',
    samples: [
      {
        heading: 'Turning a calculation into a usable product',
        evidence: 'Flight Sun Tracker uses a flight route, time and solar position to estimate which side of a plane faces the sun. The case study includes a worked route and explains the result’s limits.',
        application: 'The demo is a useful way to evaluate how I turn model output into something a person can act on, including how I communicate uncertainty when the real route or schedule changes.',
        href: '/projects/flight-sun-tracker/',
        label: 'Open the Flight Sun Tracker case study'
      },
      {
        heading: 'Software engineering across platforms',
        evidence: 'Productivity Caller uses Kotlin and Jetpack Compose, while Postie uses browser APIs. Both projects start from a concrete task a person needs to complete.',
        application: 'I’m interested in teams that connect implementation decisions to product behavior, such as choosing how to notify a user or showing what went wrong when a network request fails.',
        href: '/projects/',
        label: 'Browse projects and source code'
      }
    ],
    contact: 'For software engineering roles in India, send me the job description and a project or product area you would like me to discuss.'
  }
];

export function hiringProfilePath(profile: HiringProfile) {
  return `/blog/${profile.slug}/`;
}
