interface ProjectNote {
  slug: string;
  name: string;
  title: string;
  description: string;
  intro: string;
  repository: string;
  source: string;
  sourceLabel: string;
  sections: { heading: string; paragraphs: string[] }[];
}

export const projectNotes: ProjectNote[] = [
  {
    slug: 'shopify-insights',
    name: 'Shopify Insights',
    title: 'Shopify Insights Dashboard | KPI Data Flow',
    description: 'Follow how Shopify Insights calculates revenue and average order value in a Next.js API, from Supabase records or the Shopify fallback.',
    intro: 'Shopify Insights is a Next.js dashboard for store metrics. Its KPI route calculates revenue and average order value from saved orders when available, with a Shopify API fallback.',
    repository: 'Xeno2',
    source: 'src/app/api/insights/kpis/route.ts',
    sourceLabel: 'Read the KPI route',
    sections: [
      { heading: 'Where the totals come from', paragraphs: [
        'The route looks up the account associated with imported store data, then reads prices from the stored orders. It counts orders and customers separately and divides revenue by the order count. A store with no orders gets an average order value of zero.',
        'When no stored order rows are available, it requests customers and orders from Shopify. It returns the same metric fields and identifies the source of the result.'
      ] },
      { heading: 'How I’d check the fallback', paragraphs: [
        'I’d put the same small set of orders and customers behind both paths and compare the results. A useful fixture includes an empty store and several orders at different prices. If the values differ, the response’s source field tells you which path supplied the result.'
      ] }
    ]
  },
  {
    slug: 'fertilizer-recommendation-api',
    name: 'Fertilizer Recommendation API',
    title: 'Fertilizer Recommendation API | Flask Inference',
    description: 'Trace a Flask inference request through input ordering, an XGBoost pipeline and the response mapping in the Fertilizer Recommendation API.',
    intro: 'This Flask project wraps a saved XGBoost pipeline in a JSON endpoint. The case study follows the input fields through prediction and shows where the result becomes a label.',
    repository: 'fertilizertypeapi',
    source: 'app.py',
    sourceLabel: 'Read the Flask endpoint',
    sections: [
      { heading: 'Turn the request into one model input', paragraphs: [
        'The Flask endpoint reads named fields, including soil type and nutrient measurements. It puts them in a fixed order before shaping them into a single NumPy row. That order is part of the contract with the saved model.',
        'The pipeline returns a class ID, which the app maps to a fertilizer label. A missing field takes the existing invalid-input path.'
      ] },
      { heading: 'What I’d check before relying on the endpoint', paragraphs: [
        'I’d test one known request, one missing field and one value with the wrong type. I’d also document the units and category encodings next to the API so callers can construct the same input that the model expects.',
        'This project shows how the model is served. The endpoint does not establish whether its output is suitable for a particular field or crop.'
      ] }
    ]
  },
  {
    slug: 'jobscraper-hourly',
    name: 'JobScraper Hourly',
    title: 'JobScraper Hourly | Job Feed Filtering & Deduplication',
    description: 'See how JobScraper Hourly filters company job listings and tracks seen roles before sending alerts, with a focus on the state behind repeated runs.',
    intro: 'JobScraper Hourly polls company job boards, filters the listings and prepares alerts for new matches. The interesting part is deciding what is new when the same role returns in several runs.',
    repository: 'jobscraper_hourly',
    source: 'src/index.ts',
    sourceLabel: 'Read the job feed runner',
    sections: [
      { heading: 'Carry state across runs', paragraphs: [
        'The runner loads previously seen items and board state before processing new listings. It uses freshness, location and role classification to decide whether a listing belongs in an alert.',
        'The project also has a dry-run mode for inspecting matches. That is useful when changing a filter because I can review the result before sending an email.'
      ] },
      { heading: 'Which cases I’d test first', paragraphs: [
        'I’d run a fixture twice with an identical listing and expect a repeat alert to be suppressed. Then I’d change the location on a second listing and check that the location rule gives the expected result. A board fetch failure needs its own case because an unavailable feed and a feed with no openings mean different things.'
      ] }
    ]
  },
  {
    slug: 'clickless',
    name: 'Clickless',
    title: 'Clickless | Rust Keyboard Pointer Controller',
    description: 'Explore how the Clickless Rust project separates keyboard pointer controls from the state and labels shown in its first-run practice window.',
    intro: 'Clickless is a Rust tool for controlling the pointer from a keyboard grid. This write-up looks at its first-run experience, including how users practice and pause pointer control.',
    repository: 'clickless',
    source: 'crates/clickless-core/src/lib.rs',
    sourceLabel: 'Read the core view model',
    sections: [
      { heading: 'Give the native window a model to render', paragraphs: [
        'The core exposes a home view model with a title, status, explanation and first-run state. The native window renders these values and sends the selected action back.',
        'The shared model also names the configured activation key. That keeps the practice instructions consistent with the home window.'
      ] },
      { heading: 'Keep the pause action clear', paragraphs: [
        'When control is active, the button says “Pause pointer control.” When control is inactive, it says “Resume pointer control.” Both labels describe what the next press does.',
        'The browser lab lets you try activating the grid, moving selection and pausing without a mouse. It does not control the operating-system pointer; use the native installation guide for that.'
      ] }
    ]
  },
  {
    slug: 'taskflow',
    name: 'TaskFlow & Daily Quotes',
    title: 'TaskFlow & Daily Quotes | Browser Storage Case Study',
    description: 'Review TaskFlow’s JavaScript task form and localStorage handling, including why free-text fields make a delimiter-based format hard to round-trip.',
    intro: 'TaskFlow is a browser task list written in JavaScript. The form reads a task name and description, saves the list in localStorage and updates the page.',
    repository: 'FEETODOWEBSITE',
    source: 'feeProject/addtask.js',
    sourceLabel: 'Read the task form code',
    sections: [
      { heading: 'Follow a task from form to storage', paragraphs: [
        'The task handler rejects an empty name and puts each accepted task in an array. It then combines fields into one string and stores that string under a single localStorage key.',
        'Local storage keeps the project small. The scope is one browser profile, so a visitor opening the app on another device has a separate list.'
      ] },
      { heading: 'Preserve punctuation in saved tasks', paragraphs: [
        'The current serializer uses pipes between fields and commas between tasks. A task description can contain either character. I’d write a round-trip test for a task with both, then switch storage to JSON so text and field boundaries remain distinct.'
      ] }
    ]
  },
  {
    slug: 'python-game-arcade',
    name: 'Python Game Arcade',
    title: 'Python Game Arcade | Terminal Game State',
    description: 'Trace game state through a Python terminal arcade. See how its number-guessing loop keeps attempts local and updates session-wide wins and coins.',
    intro: 'This Python arcade groups several small terminal games in one script. The number-guessing game is a useful example of local game state and counters shared for the session.',
    repository: 'Gamehub',
    source: 'pythonprojectfinaldraft.py',
    sourceLabel: 'Read the arcade script',
    sections: [
      { heading: 'Separate one round from the session', paragraphs: [
        'Each number-guessing round chooses a target and tracks the number of attempts. It prints feedback based on the distance from the target.',
        'A win changes the shared win and coin counters. A loss changes the session loss count after the player runs out of attempts.'
      ] },
      { heading: 'Make the rules easier to test', paragraphs: [
        'The original loop reads directly from the terminal and chooses a random target. I’d pull the comparison into a small function that takes a fixed target and a guess, so tests can check a correct guess and the boundaries of the hint ranges. The terminal loop can stay responsible for input and printing.'
      ] }
    ]
  }
];
