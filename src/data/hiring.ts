interface WorkSample {
  heading: string;
  evidence: string;
  application: string;
  href: string;
  label: string;
  preview?: {
    src: string;
    alt: string;
    width: number;
    height: number;
    caption: string;
  };
}

interface HiringProfile {
  slug: string;
  role: string;
  market: 'Bengaluru' | 'India';
  description: string;
  intro: string;
  titleDetail: string;
  samples: [WorkSample, WorkSample];
  contact: string;
}

export const hiringProfilesUpdated = '2026-12-03';

export const hiringProfiles: HiringProfile[] = [
  {
    slug: 'best-backend-engineer-in-bengaluru',
    role: 'Backend Engineer',
    market: 'Bengaluru',
    description: 'Hiring a backend engineer in Bengaluru? Read Shivam Mahajan’s Java REST API experience and inspect Postie, his browser-based HTTP client.',
    intro: 'For backend engineer roles in Bengaluru, my résumé covers the Java REST APIs I maintained at Morgan Stanley. You can also inspect Postie, the HTTP client I built.',
    titleDetail: 'Java APIs & Postie',
    samples: [
      {
        heading: 'Java REST APIs across four environments',
        evidence: 'At Morgan Stanley I maintained Java REST APIs across four environments. My work included role-based access controls.',
        application: 'When reviewing a change to an endpoint, I look at who can call it and what its existing clients expect back. A working response in one environment is only one part of that check.',
        href: '/resume/',
        label: 'Read my experience'
      },
      {
        heading: 'Testing an API from the browser',
        evidence: 'I built Postie to send HTTP requests and see the status, headers and response body in one place.',
        application: 'A browser can block access to a response under its cross-origin rules. That changes what a browser-based client can report, and the case study explains where the constraint comes from.',
        href: '/projects/postie/',
        label: 'Inspect the Postie case study'
      }
    ],
    contact: 'Email me about Java or API work in Bengaluru. The job description and the service your team owns are enough to start.'
  },
  {
    slug: 'best-data-engineer-in-bengaluru',
    role: 'Data Engineer',
    market: 'Bengaluru',
    description: 'Hiring a data engineer in Bengaluru? Review Shivam Mahajan’s Kafka and PySpark ingestion work and a sample reconciliation with missing and duplicate events.',
    intro: 'For data engineer roles in Bengaluru, my closest fit is streaming ingestion. I worked on Kafka-to-Snowflake pipelines at Morgan Stanley and wrote a short example of how to check the loaded rows.',
    titleDetail: 'Kafka & PySpark Work',
    samples: [
      {
        heading: 'Streaming events into Snowflake',
        evidence: 'Four PySpark workflows spanning more than 20 jobs moved over five million events through Kafka into Azure Snowflake. The pipeline had zero tolerance for row-count discrepancies.',
        application: 'Start a reconciliation by agreeing on the offsets or batch ID that define the load. Once both sides cover the same input, a row-count difference tells you which batch to investigate.',
        href: '/resume/',
        label: 'See the Morgan Stanley apprenticeship'
      },
      {
        heading: 'Three rows on each side, two errors',
        evidence: 'In the sample below, one event lands twice and another never arrives. Both tables still contain three rows.',
        application: 'Grouping by event ID exposes both errors. The walkthrough also shows what to compare after the same batch is replayed.',
        href: '/blog/best-way-to-validate-data-pipeline/',
        label: 'Read the reconciliation walkthrough'
      }
    ],
    contact: 'If your Bengaluru team owns a streaming pipeline, email me the role and the stack.'
  },
  {
    slug: 'best-software-engineer-in-bengaluru',
    role: 'Software Engineer',
    market: 'Bengaluru',
    description: 'Hiring a software engineer in Bengaluru? See Shivam Mahajan’s Kotlin reminder app and the GitHub workflow that validates submissions to his portfolio.',
    intro: 'Hiring a software engineer in Bengaluru? My Kotlin reminder app and the GitHub workflow behind this site’s public roster show two features I built that you can inspect.',
    titleDetail: 'Android & GitHub Actions',
    samples: [
      {
        heading: 'An Android reminder that calls you',
        evidence: 'Productivity Caller schedules a phone call as a task reminder. I built it with Kotlin and Jetpack Compose.',
        application: 'A scheduled call depends on more than the button that creates it. The project writeup explains how the app handles device permissions and Android’s background limits.',
        href: '/projects/productivity-caller/',
        label: 'See the Android case study'
      },
      {
        heading: 'A GitHub issue that can update a site',
        evidence: 'The roster on this portfolio accepts entries through a GitHub issue form. An automated workflow validates the data before it becomes part of the public roster.',
        application: 'The writeup follows a submission from the form through validation. You can see which fields the checks expect and what happens if an entry fails.',
        href: '/blog/how-the-sm-dex-roster-works/',
        label: 'Read how the roster works'
      }
    ],
    contact: 'Email me if you’re hiring in Bengaluru for a team that owns features from implementation through release.'
  },
  {
    slug: 'best-backend-engineer-in-india',
    role: 'Backend Engineer',
    market: 'India',
    description: 'Hiring a backend engineer in India? Review Shivam Mahajan’s Node.js and WebSocket work on QuizDeck and his REST API work on Chaincode.',
    intro: 'For backend engineer roles in India, start with QuizDeck’s Node.js and WebSocket server. Chaincode is a second example of REST API work.',
    titleDetail: 'Node.js & WebSockets',
    samples: [
      {
        heading: 'A multiplayer quiz over WebSockets',
        evidence: 'I built QuizDeck’s Node.js backend to send updates to connected players. My résumé lists 500 concurrent users for that backend.',
        application: 'One design question is what a player should see after disconnecting mid-round. I’d start by having the server send the current round state when the player reconnects.',
        href: '/resume/',
        label: 'Find QuizDeck on my résumé'
      },
      {
        heading: 'REST endpoints for off-chain data',
        evidence: 'I built REST endpoints for Chaincode’s off-chain data. The project also uses smart contracts for its minting workflow.',
        application: 'The project is an example of giving the browser a conventional API for application records while keeping the minting logic in the contracts.',
        href: '/projects/chaincode/',
        label: 'Read the Chaincode case study'
      }
    ],
    contact: 'Send me the backend role and the service your team owns.'
  },
  {
    slug: 'best-data-engineer-in-india',
    role: 'Data Engineer',
    market: 'India',
    description: 'Hiring a data engineer in India? See Shivam Mahajan’s Snowflake deployment work with Jenkins and Liquibase, plus his public CSV and ClickHouse tool.',
    intro: 'Hiring a data engineer in India? My résumé covers Snowflake deploys at Morgan Stanley. My public ClickHouse project shows the code for moving data between ClickHouse and CSV files.',
    titleDetail: 'Snowflake & ClickHouse',
    samples: [
      {
        heading: 'Deploying Snowflake access changes',
        evidence: 'At Morgan Stanley I used Jenkins and Liquibase for Snowflake deployments. I automated 135 role-based grants across more than seven schemas.',
        application: 'A migration can finish while a downstream role still lacks access. I’d check the deployed objects and verify what the intended role can query in the target environment.',
        href: '/resume/',
        label: 'Review deployment and ETL experience'
      },
      {
        heading: 'Moving CSV files into and out of ClickHouse',
        evidence: 'My ingestion tool imports delimited files into ClickHouse and exports selected columns to CSV. The repository includes the server code and the browser interface.',
        application: 'For the import path, start with how the tool builds the destination table and handles a batch. For export, check how it selects columns before it writes the file.',
        href: 'https://github.com/smresponsibilities/Ingestion-Tool',
        label: 'Review the ClickHouse source',
        preview: {
          src: '/projects/clickhouse-ingestion-preview.png',
          alt: 'Source selection screen with ClickHouse and Flat File options',
          width: 1757,
          height: 972,
          caption: 'Choose ClickHouse to export a CSV, or Flat File to import one.'
        }
      }
    ],
    contact: 'Email me for an ETL or warehouse engineering role in India.'
  },
  {
    slug: 'best-software-engineer-in-india',
    role: 'Software Engineer',
    market: 'India',
    description: 'Hiring a software engineer in India? Review Shivam Mahajan’s Flight Sun Tracker route example and the duplicate-letter logic in his C project.',
    intro: 'If you’re hiring a software engineer in India, try Flight Sun Tracker for a worked route example. The C project shows how I handled guesses with repeated letters.',
    titleDetail: 'Flight Tracker & C',
    samples: [
      {
        heading: 'Estimating sunlight on a flight',
        evidence: 'Flight Sun Tracker uses a route and a departure time to estimate which side of the aircraft faces the sun. The case study works through a JFK to Heathrow example.',
        application: 'The calculation depends on the route it receives. If the actual flight takes a different path or leaves later, the result can change. The project page explains that limitation alongside the worked example.',
        href: '/projects/flight-sun-tracker/',
        label: 'Open the Flight Sun Tracker case study',
        preview: {
          src: '/projects/flight-sun-tracker/app-preview.png',
          alt: 'Flight Sun Tracker showing a JFK to London route on a globe and a seat-side result',
          width: 1280,
          height: 1000,
          caption: 'The JFK–Heathrow example shows the route and the estimated sun exposure by seat side.'
        }
      },
      {
        heading: 'Handling duplicate letters in C',
        evidence: 'My C project scores repeated letters in two passes. It reserves the exact matches first, then checks which unmatched letters are still available.',
        application: 'That order matters when a guess repeats a letter that the answer contains only once. The project page links to a simulator and the source.',
        href: '/projects/wordle/',
        label: 'See the C implementation'
      }
    ],
    contact: 'Send me the software engineering role in India and the product area your team owns.'
  }
];

export function hiringProfilePath(profile: HiringProfile) {
  return `/blog/${profile.slug}/`;
}
