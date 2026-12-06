import { links } from '../links';

/**
 * English copy. Drafted from MEDOMICS_APP_ANALYSIS.md in our own words.
 * `{version}` and `{date}` are replaced at render time from releases.json.
 * Rule: never describe a disabled module (MEDprofiles) as available. Extraction is presented
 * as available from V2 on (project owner's decision, Dec 2026).
 */
export const en = {
  meta: {
    siteName: 'MEDomics',
    title: 'MEDomics: open-source platform for medical data modeling',
    description:
      'MEDomics is an open-source platform that helps interdisciplinary medical AI research teams work better together, from the design to the development and the deployment of machine learning with tabular data',
  },

  nav: {
    skip: 'Skip to content',
    home: 'MEDomics home',
    /*
     * Every menu says where its links lead, with the same marker on each item:
     * '#' a section of a page, '→' another page of this site, '↗' an external site (new tab).
     */
    kinds: {
      section: 'Section of a page',
      page: 'Page of this site',
      external: 'External site (new tab)',
    },
    overview: 'Overview',
    overviewIntro: {
      title: 'Home page',
      text: 'Jump to a section of the home page.',
    },
    /** the small banner under the Overview menu's legend: opens the video viewer */
    videoBanner: { label: 'Intro video', title: 'Watch MEDomics in a few minutes' },
    overviewItems: [
      { title: 'Layers', text: 'Design, development and deployment. Collaboration throughout.', anchor: 'layers' },
      { title: 'Pipelines and code', text: 'Produce, export and share pipelines.', anchor: 'workflow' },
      { title: 'Proofs of concept', text: 'Three clinical questions.', anchor: 'proof' },
      { title: 'Resources', text: 'Docs, videos and community.', anchor: 'resources' },
      { title: 'Contribute', text: 'From your first branch to a merged pull request.', anchor: 'contribute' },
      { title: 'Other pages', text: 'Platform, ecosystem, download, ongoing work and about.', anchor: 'explore' },
      { title: 'FAQ', text: 'Frequently asked questions.', anchor: 'faq' },
    ],
    platform: 'Platform',
    platformIntro: {
      title: 'Platform page',
      text: 'Three core layers and seven modules, from raw data to predictions.',
    },
    platformPage: { title: 'Platform overview', text: 'Front end, back end and code generation.', anchor: 'overview' },
    platformItems: [
      { title: 'Design layer', text: 'Extraction, Input and Exploratory modules.', anchor: 'design' },
      { title: 'Development layer', text: 'Learning, Evaluation and Federated Learning.', anchor: 'development' },
      { title: 'Collaboration', text: 'Share code, models and pipelines.', anchor: 'collaborate' },
      { title: 'Deployment layer', text: 'The Application module.', anchor: 'deployment' },
      { title: 'Guardrails', text: 'Mistakes caught on the canvas.', anchor: 'guardrails' },
      { title: 'File types', text: 'Everything is a workspace file.', anchor: 'files' },
      { title: 'Also in the box', text: 'Editor, terminal, Jupyter, viewers.', anchor: 'tools' },
    ],
    resources: 'Resources',
    resourcesIntro: {
      title: 'External resources',
      text: 'Guides, videos, community and code. Every link opens in a new tab.',
    },
    resourcesItems: [
      { title: 'Documentation', text: 'Module-by-module guides and best practices.', icon: 'book', href: links.docs },
      { title: 'Proofs of concept', text: 'Three reproducible studies.', icon: 'flask', href: links.pocs },
      { title: 'Video tutorials', text: 'Timestamped walkthroughs of every module.', icon: 'play', href: links.youtube },
      { title: 'Discord', text: 'Ask the team and the community.', icon: 'discord', href: links.discord },
      { title: 'GitHub', text: 'Source code, issues and discussions.', icon: 'cube', href: links.github },
      { title: 'Release notes', text: 'What changed in each version.', icon: 'download', href: links.releases },
      { title: 'Project board', text: 'What we are working on, and the plan.', icon: 'nodes', href: links.projectBoard },
    ],
    more: 'More',
    moreIntro: {
      title: 'Other pages',
      text: 'Installers and work in progress.',
    },
    morePages: [
      {
        title: 'Download',
        path: 'download',
        sections: [
          { title: 'Installers', anchor: 'installers' },
          { title: 'System requirements', anchor: 'requirements' },
          { title: 'Install & uninstall', anchor: 'install' },
        ],
      },
      {
        title: 'Ongoing developments',
        path: 'ongoing',
        sections: [
          { title: 'Remote MEDomics', anchor: 'remote' },
          { title: 'In progress', anchor: 'in-progress' },
          { title: 'Project board', anchor: 'board' },
        ],
      },
      {
        title: 'About',
        path: 'about',
        sections: [
          { title: 'History', anchor: 'history' },
          { title: 'Team & partners', anchor: 'team' },
          { title: 'Contributors', anchor: 'contributors' },
        ],
      },
    ],
    ecosystem: 'Ecosystem',
    ecosystemIntro: {
      title: 'Ecosystem page',
      text: 'What MEDomicsLab builds around the platform, and the tools MEDomics integrates.',
    },
    ecosystemPage: { title: 'Ecosystem overview', text: 'Packages, plugins and external tools.' },
    ecosystemItems: [
      { title: 'MEDomics packages', text: 'MEDfl, MEDiml and MED3pa.', anchor: 'packages' },
      { title: 'MEDomics plugins', text: 'Coming soon, starting with STARHE.', anchor: 'plugins' },
      { title: 'External tools', text: 'Superset, PyCaret and more.', anchor: 'tools' },
    ],
    docs: 'Documentation',
    about: 'About',
    download: 'Download',
    github: 'GitHub',
    menu: 'Open menu',
    close: 'Close menu',
    theme: 'Toggle dark mode',
  },

  hero: {
    title: ['A Collaborative Platform', 'for Medical Data Modeling'],
    text: 'MEDomics is an open-source platform. Its mission is to help interdisciplinary medical AI research teams to better work together.',
    releaseLabel: 'Latest release',
    releaseTitle: 'MEDomics {version}',
    releaseNote: 'Released {date}.',
    releaseLink: 'Release notes',
    cta: 'Download MEDomics',
    docs: 'Read the documentation',
    pocs: 'Reproduce proofs of concept',
    tutorials: 'Watch tutorials',
    video: 'Watch the intro video',
    scroll: 'Scroll',
    scrollLabel: 'Scroll to the layers',
    sceneTitle: 'Learning module · experiment',
    sceneLabel:
      'Animation of the MEDomics Learning module: Dataset and Split nodes are dragged into the Initialization box, and three Model nodes (logistic regression, XGBoost and random forest), Train model and Analysis into the Learning box. They are linked into three pipelines that share the same dataset, and run. The results panel shows pipeline 1 with an example ROC curve with an AUC of 0.91, the metrics table and the confusion matrix, with pipelines 2 and 3 collapsed below.',
  },

  /** The intro video viewer, opened from the hero button and the Overview menu banner. */
  toc: {
    label: 'Home page sections',
    items: [
      { label: 'Layers', anchor: 'layers' },
      { label: 'Pipelines and code', anchor: 'workflow' },
      { label: 'Proofs of concept', anchor: 'proof' },
      { label: 'Resources', anchor: 'resources' },
      { label: 'Contribute', anchor: 'contribute' },
      { label: 'Other pages', anchor: 'explore' },
      { label: 'FAQ', anchor: 'faq' },
    ],
  },

  video: {
    title: 'Meet MEDomics in a few minutes',
    close: 'Close the video',
  },

  layers: {
    title: ['One workspace, from the design', 'to the development and the deployment', 'of machine learning (ML)', 'with tabular data'],
    intro:
      'MEDomics arranges the life of a clinical model into layers. Each one builds on the last, inside a single workspace that keeps datasets, experiments and models side by side.',
    /** `text` is an optional lead sentence; each module is shown as "Name: what it does". */
    steps: [
      {
        key: 'design',
        tag: 'Design',
        title: 'Prepare and understand your data',
        text: '',
        modules: [
          { name: 'Extraction module', text: 'Extract tabular data embeddings from medical images, text and time-series.' },
          { name: 'Exploratory module', text: 'Visualize and understand tabular data.' },
          { name: 'Input module', text: 'Prepare tabular data for machine learning experiments.' },
        ],
        primary: { label: 'See the Design layer', href: 'platform#design' },
        secondary: { label: 'Read the guide', href: links.inputModule },
      },
      {
        key: 'development',
        tag: 'Development',
        title: 'Build and evaluate ML pipelines',
        text: '',
        modules: [
          { name: 'Learning module', text: 'Build ML pipelines and create models from tabular data.' },
          { name: 'Evaluation module', text: 'Test and explain models.' },
          { name: 'FL module', text: 'Simulate federated learning experiments.' },
        ],
        primary: { label: 'See the Development layer', href: 'platform#development' },
        secondary: { label: 'Read the guide', href: links.learningModule },
      },
      {
        key: 'collaborate',
        tag: 'Collaborate',
        title: 'Share code, models and pipelines',
        text: 'Generate code from graphical ML pipelines. Share pipelines. Package and share models.',
        modules: [{ name: 'FL module', text: 'Perform real-world federated learning experiments.' }],
        primary: { label: 'See collaboration', href: 'platform#collaborate' },
        secondary: { label: 'Federated learning guide', href: links.federatedModule },
      },
      {
        key: 'deployment',
        tag: 'Deployment',
        title: 'Put a model to work',
        text: '',
        modules: [{ name: 'Application module', text: 'Apply packaged models on new patient data.' }],
        primary: { label: 'See the Deployment layer', href: 'platform#deployment' },
        secondary: { label: 'Read the guide', href: links.applicationModule },
      },
    ],
  },

  workflow: {
    title: ['Produce and share', 'reproducible pipelines with code'],
    /** One sentence per line. */
    intro: [
      'Graphical ML pipelines created in MEDomics can be saved and exported.',
      'Code associated to pipelines can be generated as Jupyter notebooks.',
      'Collaborators can import pipelines and code in MEDomics.',
    ],
    inputsLabel: 'Inputs',
    outputsLabel: 'Outputs',
    steps: [
      { title: 'Prepare', text: 'Merge, clean, encode and split into learning and holdout sets.' },
      { title: 'Explore', text: 'Profile datasets and compare cohorts before modeling.' },
      { title: 'Learn', text: 'Train, tune and compare models on a visual canvas.' },
      { title: 'Evaluate', text: 'Test on unseen cohorts and explain every prediction.' },
    ],
  },

  proof: {
    title: ['Tested on diverse', 'clinical questions'],
    /** The intro carries a link on its middle part ("proofs of concept"). */
    intro: {
      before: 'The documentation proposes three reproducible ',
      link: 'proofs of concept',
      after: ' based on public data to walk users through the MEDomics utilities.',
    },
    /** `text` parts: plain strings, or { link, href } for an inline link (credit to Superset). */
    items: [
      {
        key: 'paris',
        art: 'shap',
        label: 'Questionnaires',
        name: 'PaRIS',
        text: [
          'Using patient-reported questionnaire data, a Random Forest built in MEDomics predicted emotional distress, and its SHAP analysis pointed to sleep quality as the strongest predictor. Every step, from curation using ',
          { link: 'Superset', href: links.supersetSite },
          ' to per-patient predictions, ran inside the platform.',
        ],
        link: 'Go to the PaRIS demo',
        href: links.pocParis,
      },
      {
        key: 'homr',
        art: 'form',
        label: 'Hospital admissions · synthetic data',
        name: 'Hospital-patient One-year Mortality Risk (HOMR)',
        text: [
          'A Random Forest baseline predicts the risk of death within one year of a hospital admission, on a public synthetic dataset, from tagging variables in the Input module to applying the model.',
        ],
        link: 'Go to the HOMR demo',
        href: links.pocSynthetic,
      },
      {
        key: 'icu',
        art: 'network',
        label: 'ICU · MIMIC-IV & eICU',
        name: 'End-to-end ICU pipeline',
        text: [
          'A model trained on MIMIC-IV was tested internally, on aggregated eICU data and hospital by hospital, then compared with a federated model trained across nine eICU hospitals.',
        ],
        link: 'Go to the ICU demo',
        href: links.pocEndToEnd,
      },
    ],
    cta: {
      title: 'Try them yourself.',
      text: 'Each proof of concept comes with its data and step-by-step instructions, so you can reproduce it on your own computer.',
      button: 'Start a proof of concept',
      secondary: 'Download MEDomics',
    },
  },

  resources: {
    title: ['Resources'],
    intro: 'Documentation, video tutorials and a community of researchers who use MEDomics.',
    feature: {
      title: 'Documentation',
      text: 'Module-by-module guides, best-practice DO’s and DON’Ts, and reproducible proofs of concept with public data.',
      href: links.docs,
    },
    cards: [
      { title: 'Video tutorials', href: links.youtube, tone: 'red' },
      { title: 'Quick start', href: links.quickStart, tone: 'green' },
      { title: 'Discord community', href: links.discord, tone: 'discord' },
      { title: 'Release notes', href: links.releases, tone: 'orange' },
    ],
    all: 'All documentation',
  },

  /** The /ecosystem/ page: what MEDomicsLab builds around MEDomics, then the third-party tools it integrates. */
  ecosystem: {
    meta: {
      title: 'Ecosystem',
      description: 'The packages and plugins MEDomicsLab develops around MEDomics, and the open-source tools the platform integrates.',
    },
    title: ['The MEDomics', 'ecosystem.'],
    intro:
      'Everything in the MEDomics ecosystem is developed by MEDomicsLab, and it grows as new packages and plugins join the platform. The open-source tools that MEDomics integrates, such as Apache Superset and PyCaret, are developed by others: they are listed at the end of this page.',
    /** The key under the intro: what each kind of building block is, each linking to its section. */
    kindsLabel: 'Kinds of building blocks',
    kinds: [
      {
        anchor: 'packages',
        title: 'Package',
        by: 'By MEDomicsLab',
        text: 'Both an integration with MEDomics and a standalone application: use it inside the platform, or on its own.',
      },
      {
        anchor: 'plugins',
        title: 'Plugin',
        by: 'By MEDomicsLab',
        text: 'An extension of MEDomics, with no external application: it adds features from inside the platform.',
      },
      {
        anchor: 'tools',
        title: 'External tool',
        by: 'By others',
        text: 'Open-source software developed outside MEDomicsLab and integrated into MEDomics.',
      },
    ],
    /** The ecosystem tree, as it stood on the home page: the platform (mother) and its packages (daughters). */
    packages: {
      title: ['MEDomics', 'packages'],
      intro:
        'MEDomics is open-source and released under the GPL-3.0 license. Its building blocks are comprised of standalone open-source packages that can also be used on their own.',
      root: 'medomics/',
      /** The mother application; `items` are its daughter apps, drawn one level deeper in the tree. */
      platform: {
        name: 'MEDomics',
        tag: 'Core platform',
        text: 'The desktop platform: an Electron and React client with Node, Go and Python services.',
        primary: { label: 'GitHub', href: links.github },
        secondary: { label: 'Releases', href: links.releases },
        icon: 'cube',
      },
      items: [
        {
          name: 'MEDfl',
          text: 'Federated learning for tabular medical data, built on Flower and Optuna, with optional differential privacy.',
          primary: { label: 'GitHub', href: links.medflRepo },
          secondary: { label: 'medfl.app', href: links.medfl },
          icon: 'network',
        },
        {
          name: 'MEDiml',
          text: 'Radiomics processing and feature extraction, also available as a standalone application.',
          primary: { label: 'GitHub', href: links.medimlRepo },
          secondary: { label: 'mediml.app', href: links.mediml },
          icon: 'disk',
        },
        {
          name: 'MED3pa',
          tag: 'In progress',
          text: 'Reliability analysis for deployed models: covariate shift, uncertainty and problematic profiles. Graphical integration is upcoming.',
          primary: { label: 'GitHub', href: links.med3paRepo },
          secondary: { label: 'med3pa.app', href: links.med3pa },
          icon: 'shield',
        },
      ],
    },
    plugins: {
      title: ['MEDomics', 'plugins'],
      intro:
        'A plugin extends MEDomics from the inside: it adds features to the platform, with no external application of its own. Plugins are coming soon.',
      items: [
        {
          name: 'STARHE',
          badge: 'In development',
          icon: 'flask',
          text: 'The first MEDomics plugin. It builds on research on ultrasound-based deep learning models for the risk stratification and early detection of hepatocellular carcinoma (HCC).',
          repo: { label: 'GitHub', href: links.starheRepo, note: 'Repository under construction' },
          paper: {
            label: 'Paper · JHEP Reports · 2025',
            title: 'Improving risk stratification and detection of early HCC using ultrasound-based deep learning models',
            href: links.starhePaper,
          },
        },
      ],
      /** a dashed placeholder beside the plugins, until there are more of them */
      next: { title: 'More plugins to come', text: 'New plugins will appear here as they are developed.' },
    },
    /** Moved from the About page ("Standing on open source"). */
    tools: {
      title: 'External tools',
      intro:
        'Open-source projects developed by others and integrated into MEDomics. MEDomics relies on these projects. Thank you to their maintainers.',
      list: [
        { name: 'PyCaret', href: links.tools.pycaret },
        { name: 'scikit-learn', href: links.tools.scikitLearn },
        { name: 'SHAP', href: links.tools.shap },
        { name: 'ExplainerDashboard', href: links.tools.explainerDashboard },
        { name: 'SweetViz', href: links.tools.sweetviz },
        { name: 'ydata-profiling', href: links.tools.ydataProfiling },
        { name: 'D-Tale', href: links.tools.dtale },
        { name: 'Apache Superset', href: links.tools.superset },
        { name: 'Flower', href: links.tools.flower },
        { name: 'Optuna', href: links.tools.optuna },
        { name: 'MongoDB', href: links.tools.mongodb },
        { name: 'Jupyter', href: links.tools.jupyter },
        { name: 'Electron', href: links.tools.electron },
        { name: 'React', href: links.tools.react },
      ],
    },
  },

  /** Summarized, in our own words, from the documentation's Contributing page (links.collaboration). */
  contributing: {
    title: ['Contribute', 'to MEDomics'],
    intro: 'MEDomics is an open-source project developed by the community. We are always looking for collaborators.',
    pathsLabel: 'Two ways in',
    paths: [
      {
        icon: 'cube',
        title: 'Members of the MEDomicsLab organization',
        text: 'Clone the repository on its develop branch, create your own branch from it, and open a pull request back into develop.',
        code: 'git clone -b develop https://github.com/MEDomicsLab/MEDomics.git',
      },
      {
        icon: 'github',
        title: 'External contributors',
        text: 'Fork the repository, add the official one as an upstream remote, and work on a feature branch kept in sync with develop.',
        code: 'git checkout -b feature/your-feature-name',
      },
    ],
    stepsLabel: 'From setup to merge',
    steps: [
      {
        title: 'Learn the architecture',
        text: 'A map of the files, modules, databases and the link between front end and back end shows where things live.',
      },
      {
        title: 'Set up your machine',
        text: 'MongoDB Community Edition and its database tools, Node.js LTS through nvm, and Go for the back-end server.',
      },
      { title: 'Branch from develop', text: 'Pull the latest develop, then make your changes on a branch of your own.' },
      {
        title: 'Commit small',
        text: 'Short, descriptive commits, each with a prefix: feat:, fix:, docs:, refactor: or test:.',
      },
      {
        title: 'Open a pull request',
        text: 'Into develop. The code builds and runs without console errors, tests pass, and the description says what changed and why.',
      },
      {
        title: 'Review and merge',
        text: 'Answer the reviewers on the same branch. Once merged, update your develop and delete the branch.',
      },
    ],
    primary: 'Read the contributing guide',
    standards: 'Coding standards',
    issues: 'Open issues',
    /**
     * The island beside the buttons: an outside contributor's route, one step at a time.
     * Each step has a first line (a command to copy, a link, or a status) and a note under it.
     */
    route: {
      label: 'Contributing from outside MEDomicsLab, step by step',
      roledescription: 'carousel',
      step: 'Step',
      prev: 'Previous step',
      next: 'Next step',
      goTo: 'Step {n}: {title}',
      status: 'Step {n} of {total}: {title}',
      copy: 'Copy the command',
      copied: 'Copied',
      tip: 'Tip',
      steps: [
        {
          icon: 'fork',
          tone: 'blue',
          title: 'Fork the repository',
          code: 'gh repo fork MEDomicsLab/MEDomics --clone',
          note: 'Clones your fork too, with the official repository as upstream.',
        },
        {
          icon: 'branch',
          tone: 'orange',
          title: 'Create a branch',
          code: 'git checkout -b feature/your-feature-name',
          note: 'Work on your own branch, kept in sync with develop.',
        },
        {
          icon: 'shield',
          tone: 'yellow',
          title: 'Make your changes',
          // commits after the GitKraken template: a type(scope): summary line, then one bullet per change
          code: 'git commit -m "feat(scope): summary" -m "- change"',
          note: 'type(scope): summary, then one bullet per change.',
          link: { label: 'Coding standards', href: links.codingStandards },
        },
        {
          icon: 'pr',
          tone: 'red',
          title: 'Open a pull request',
          code: 'gh pr create --base develop',
          note: 'Request a reviewer:',
          noteCode: 'gh pr edit --add-reviewer <login>',
          tip: true,
        },
        {
          icon: 'check',
          tone: 'green',
          title: 'Wait for approval',
          status: 'Awaiting review',
          link: { label: 'Open pull requests', href: links.pulls },
          note: 'Answer reviews on the same branch until it is merged into develop.',
        },
      ],
    },
  },

  explore: {
    title: ['More to discover', 'beyond this page'],
    intro:
      'The home page is only the start. Five more pages go deeper: the platform module by module, the ecosystem around it, the installers, what the team is building next, and the people behind MEDomics.',
    visit: 'Visit the page',
    pages: [
      {
        path: 'platform',
        title: 'Platform',
        text: 'Every module, layer by layer: data preparation, visual machine learning, evaluation, federated learning and deployment.',
        highlights: ['Design, development and deployment layers', 'Guardrails on the canvas', 'File types and built-in tools'],
        tone: 'blue',
        face: 'canvas',
      },
      {
        path: 'ecosystem',
        title: 'Ecosystem',
        text: 'The packages and plugins MEDomicsLab develops around the platform, and the open-source tools MEDomics integrates.',
        highlights: ['MEDomics packages', 'MEDomics plugins', 'External tools'],
        tone: 'yellow',
        face: 'tree',
      },
      {
        path: 'download',
        title: 'Download',
        text: 'Installers for Windows, Ubuntu and macOS, with system requirements and step-by-step installation.',
        highlights: ['Installers for your system', 'System requirements', 'Install and uninstall'],
        tone: 'green',
        face: 'download',
      },
      {
        path: 'ongoing',
        title: 'Ongoing developments',
        text: 'What the team is building next, from Remote MEDomics to the modules in progress, and the public project board.',
        highlights: ['Remote MEDomics', 'Modules in progress', 'Public project board'],
        tone: 'orange',
        face: 'build',
      },
      {
        path: 'about',
        title: 'About',
        text: 'The history of MEDomics, the team and partners who build and support it, and everyone who has contributed to it.',
        highlights: ['History', 'Team and partners', 'Contributors'],
        tone: 'red',
        face: 'team',
      },
    ],
  },

  faq: {
    title: ['Frequently asked', 'questions'],
    /** The intro carries a link on "open an issue" (links.issues). */
    intro: {
      before: 'Can’t find what you need? Ask the community on Discord or ',
      link: 'open an issue',
      after: ' on GitHub.',
    },
    categories: [
      {
        name: 'General',
        items: [
          {
            q: 'Who is MEDomics for?',
            a: 'Clinical researchers who want to build predictive models without writing code, and data scientists who want rigorous, reproducible experiments with a clean path to code. No specific background is required, although knowing machine-learning basics helps in the Learning module.',
          },
          { q: 'Is MEDomics free?', a: 'Yes. MEDomics is open-source software released under the GPL-3.0 license.' },
          {
            q: 'Do I need to know how to code?',
            a: 'No. Data preparation, exploration, model training, evaluation and prediction all work through forms and a visual canvas. When you want code, the Generate button exports any pipeline as a Jupyter notebook.',
          },
        ],
      },
      {
        name: 'Install & requirements',
        items: [
          {
            q: 'Which operating systems are supported?',
            a: 'Windows 10 and 11, Ubuntu 22.04 and 24.04, and macOS (tested on Apple silicon). On macOS, install the .pkg first (Python environment and database), then the .dmg application.',
          },
          {
            q: 'What hardware do I need?',
            a: 'At least 8 GB of RAM (12 GB or more recommended), a 4-core 2.5 GHz processor (8 cores at 3.5 GHz or more recommended) and about 8 GB of free disk space. A GPU is optional.',
          },
          {
            q: 'macOS says the app cannot be opened. What should I do?',
            a: 'The macOS build is not signed yet. Open System Settings, then Privacy & Security, and choose Open Anyway for MEDomics.',
          },
        ],
      },
      {
        name: 'Data & privacy',
        items: [
          {
            q: 'Where does my data go?',
            a: 'Nowhere you do not choose. MEDomics runs on your computer and keeps data in a workspace folder, either local or on a server you connect to over SSH with Remote MEDomics.',
          },
          {
            q: 'Can I collaborate without sharing patient data?',
            a: 'Yes. A .medmodel file contains the trained pipeline and its metadata, not the training data. The federated learning module simulates training across institutions where raw data stays at each site.',
          },
          {
            q: 'Which data formats can I use?',
            a: 'CSV files are currently the main format. Through Superset you can also query databases and export the results to your workspace, and the Extraction module turns medical images, text and time-series into tabular data embeddings.',
          },
        ],
      },
      {
        name: 'Machine learning',
        items: [
          {
            q: 'Which algorithms are available?',
            a: 'The estimators of PyCaret and scikit-learn, such as logistic regression, random forests, gradient boosting and neural networks, with tuning, ensembling, stacking, blending, probability calibration and threshold optimization.',
          },
          {
            q: 'How does MEDomics help prevent data leakage?',
            a: 'The Split node supports k-fold cross-validation, repeated subsampling and bootstrapping, with stratification by column or row tags so patients or sites never straddle train and test. Preprocessing learned on training data is frozen inside the saved model.',
          },
          {
            q: 'Can I export my work as code?',
            a: 'Yes. Generate turns a pipeline into a Jupyter notebook that you can open in the built-in Jupyter or in VS Code.',
          },
        ],
      },
    ],
  },

  social: { label: 'MEDomics on GitHub, Discord and YouTube', github: 'GitHub', discord: 'Discord', youtube: 'YouTube' },

  footer: {
    contactTitle: 'Get in touch',
    contactText: 'Questions, ideas or bugs? The team answers on Discord and GitHub.',
    location: 'McGill University · Montréal, Canada',
    lab: { before: 'Developed and maintained by ', label: 'MEDomicsLab', href: links.lab },
    columns: [
      {
        title: 'Product',
        links: [
          { label: 'Platform', href: 'platform' },
          { label: 'Ecosystem', href: 'ecosystem' },
          { label: 'Download', href: 'download' },
          { label: 'Ongoing developments', href: 'ongoing' },
          { label: 'Release notes', href: links.releases },
        ],
      },
      {
        title: 'Learn',
        links: [
          { label: 'Documentation', href: links.docs },
          { label: 'Quick start', href: links.quickStart },
          { label: 'Tutorials', href: links.youtube },
          { label: 'Proofs of concept', href: links.pocs },
        ],
      },
      {
        title: 'Community',
        links: [
          { label: 'GitHub', href: links.github },
          { label: 'Discord', href: links.discord },
          { label: 'Report an issue', href: links.issues },
          { label: 'Contribute', href: links.collaboration },
          { label: 'Project board', href: links.projectBoard },
        ],
      },
      {
        title: 'Project',
        links: [
          { label: 'About', href: 'about' },
          { label: 'Privacy', href: 'privacy' },
          { label: 'Terms', href: 'terms' },
        ],
      },
    ],
    legal: ['© MEDomics contributors', 'Software licensed under GPL-3.0'],
  },

  toast: {
    title: 'MEDomics {version} is out',
    text: 'MEDomicsLab is now MEDomics. See what is new in this release.',
    primary: 'Download',
    secondary: 'Dismiss',
  },

  platform: {
    meta: {
      title: 'Platform',
      description:
        'The MEDomics modules, layer by layer: data preparation, visual machine learning, evaluation, federated learning and deployment.',
    },
    title: ['Enhancing the working synergy', 'between clinical researchers', 'and computer scientists.'],
    intro:
      'The platform consists of an interactive front-end interface linked to a reproducible back-end code package via a code generation feature. It can be deployed on standard research laptops, keeping hardware requirements low. It is designed with three core layers and seven modules:',
    /** `number`: the core layers are numbered 01–03; the collaboration band between them is not. */
    layers: [
      {
        id: 'design',
        number: '01',
        tag: 'Design layer',
        title: 'Extraction, Input and Exploratory modules',
        text: 'No-code tools turn raw images, text, time-series and tables into model-ready learning and holdout sets. Destructive changes can be previewed, cancelled, or saved as a non-destructive view.',
        modules: [
          {
            name: 'Extraction module',
            text: 'Extract tabular data embeddings from medical images, text and time-series, ready to be merged with clinical tables.',
          },
          {
            name: 'Input module',
            text: 'Merge, clean, one-hot encode, drop duplicates, create subsets and holdout sets, tag rows and columns, and reduce features with PCA or Spearman correlation.',
          },
          {
            name: 'Exploratory module',
            text: 'SweetViz and ydata-profiling reports for one dataset or a comparison of two, plus interactive D-Tale dashboards.',
          },
          {
            name: 'Superset',
            text: 'Launch Apache Superset from the app, connect to databases, build dashboards and export SQL query results to your workspace.',
          },
        ],
        shots: ['data-table', 'exploratory'],
        doc: links.inputModule,
      },
      {
        id: 'development',
        number: '02',
        tag: 'Development layer',
        title: 'Learning, Evaluation and Federated Learning modules',
        text: 'The Learning module is a node canvas organized in Initialization, Training and Analysis boxes. A pipeline only runs when it is complete, and nodes placed in the wrong box turn red.',
        modules: [
          {
            name: 'Learning module',
            text: 'Dataset, Clean, Split, Model, Train and Combine nodes on top of PyCaret: cross-validation, subsampling or bootstrapping, tuning, ensembling, calibration and threshold optimization.',
          },
          {
            name: 'Experimental scenes',
            text: 'A quick sandbox that trains every available estimator and ranks them before you build the full pipeline.',
          },
          {
            name: 'Evaluation module',
            text: 'Test a saved model on a holdout set or an external cohort, with predictions, confidence scores and an ExplainerDashboard of SHAP explanations.',
          },
          {
            name: 'Federated Learning module (MEDfl)',
            text: 'Simulate training across hospitals on a visual canvas: networks of nodes, aggregation strategies, Optuna optimization and per-node results.',
          },
        ],
        shots: ['canvas', 'results'],
        doc: links.learningModule,
      },
      {
        id: 'collaborate',
        number: '',
        tag: 'Across the layers · Collaboration',
        title: 'Share code, models and pipelines',
        text: 'Models, notebooks and pipelines are designed to leave your machine without the patient data behind them.',
        modules: [
          {
            name: '.medmodel files',
            text: 'A self-contained package: a scikit-learn pipeline with its frozen preprocessing plus metadata on variables and target, so it behaves the same on a laptop or a hospital server.',
          },
          {
            name: 'Generated notebooks',
            text: 'Any pipeline becomes a Jupyter notebook that opens in the built-in Jupyter or in VS Code.',
          },
          {
            name: 'Exported pipelines',
            text: 'Save and export graphical ML pipelines, so that collaborators can import them back in MEDomics.',
          },
          {
            name: 'Real-world federated learning',
            text: 'Move from simulation to federated experiments across institutions, where raw patient data stays at each site.',
          },
        ],
        shots: ['notebook'],
        doc: links.federatedModule,
      },
      {
        id: 'deployment',
        number: '03',
        tag: 'Deployment layer',
        title: 'Application module',
        text: 'The Application module loads a .medmodel and asks only for the variables the model needs. Missing optional values are filled by the model’s own preprocessing.',
        modules: [
          { name: 'Single patient', text: 'A form with one field per model variable returns a predicted class and its confidence.' },
          { name: 'Batch file', text: 'Upload a CSV with the training columns to score a whole cohort at once.' },
        ],
        shots: [],
        doc: links.applicationModule,
      },
    ],
    guardrails: {
      title: 'Guardrails built into the canvas',
      text: 'A node dropped in the wrong box turns it red, pipelines must run from a dataset to the Analysis box, and column selectors are filtered by data type. Mistakes are caught before they cost you an afternoon.',
    },
    filesTitle: 'File types',
    filesIntro: 'Everything MEDomics creates is a file in your workspace, so experiments are easy to version, share and reopen.',
    files: [
      { ext: '.medml', text: 'A Learning scene: the canvas and its pipelines.' },
      { ext: '.medmlres', text: 'Saved results of a scene run, kept across restarts.' },
      { ext: '.medmodel', text: 'A finalized model: pipeline plus metadata.' },
      { ext: '.medeval', text: 'An evaluation page: predictions and dashboard.' },
      { ext: '.medflres', text: 'Federated learning results.' },
      { ext: '.ipynb', text: 'A generated notebook for the code path.' },
    ],
    toolsTitle: 'Also in the box',
    tools: [
      { name: 'Code editor', text: 'Edit Python, Markdown, JSON and text files from the workspace.' },
      { name: 'Terminal & Jupyter', text: 'An integrated terminal and an embedded Jupyter server.' },
      { name: 'Remote MEDomics', text: 'Connect over SSH and work on a workspace that lives on a server.' },
      { name: 'Viewers', text: 'Data tables, images, JSON and an output log with progress.' },
    ],
    comingBack: {
      text: 'MEDprofiles and the graphical integration of MED3pa are in progress.',
      link: 'See ongoing developments',
    },
  },

  download: {
    meta: {
      title: 'Download',
      description: 'Download MEDomics {version} for Windows, Ubuntu and macOS. System requirements and installation steps.',
    },
    title: ['Download', 'MEDomics.'],
    intro:
      'Free and open source. The installer sets up the application, a bundled Python environment and a local database in your home folder.',
    /** Under the intro; {version} and {date} come from the latest release on GitHub (releases.json). */
    latestNote: 'Latest release: MEDomics {version}, released {date}.',
    releaseNotes: 'Release notes',
    versionLabel: 'Version',
    latestTag: 'latest',
    os: {
      // {ext}: the format of the installer the button downloads (.exe, .deb, .pkg, .dmg), read from its file name
      windows: { name: 'Windows', note: 'Windows 10 and 11', button: 'Download {ext}' },
      linux: { name: 'Ubuntu', note: 'Ubuntu 22.04 and 24.04', button: 'Download {ext}' },
      mac: { name: 'macOS', note: 'Two steps: environment, then app', button: 'Step 1 · {ext}', button2: 'Step 2 · {ext}' },
    },
    unavailable: 'Not available for this version',
    detected: 'Your system',
    allReleases: 'All releases on GitHub',
    reqTitle: 'System requirements',
    reqHead: ['', 'Minimum', 'Recommended'],
    reqComponent: 'Component',
    req: [
      ['Memory', '8 GB RAM', '12 GB RAM or more'],
      ['Processor', '4 cores · 2.5 GHz', '8 cores · 3.5 GHz or more'],
      ['Disk', '5–8 GB free', '8 GB free or more'],
      ['GPU', 'Not required', 'Optional, for federated training'],
    ],
    stepsTitle: 'Install & uninstall',
    /** {file} (Windows, Ubuntu), {pkg} and {dmg} (macOS): the latest release's installer file names. */
    steps: {
      windows: {
        install: ['Download {file}.', 'Run it and follow the prompts.', 'Launch MEDomics and choose an empty folder as your workspace.'],
        uninstall: [
          'Uninstall MEDomics from Windows Settings → Apps.',
          'Delete the .medomics folder in your user folder to remove the Python environment and database.',
        ],
      },
      linux: {
        install: [
          'Download {file}.',
          'Install it with: sudo apt install ./{file}',
          'Launch MEDomics and choose an empty folder as your workspace.',
        ],
        uninstall: ['Run: sudo apt remove medomics-platform', 'Delete ~/.medomics to remove the Python environment and database.'],
      },
      mac: {
        install: [
          'Install {pkg} first: it sets up the Python environment and the database.',
          'Then open {dmg} and drag MEDomics to Applications.',
          'The app is not signed yet: if macOS blocks it, go to System Settings → Privacy & Security → Open Anyway.',
        ],
        uninstall: ['Move MEDomics from Applications to the Trash.', 'Delete ~/.medomics to remove the Python environment and database.'],
      },
    },
    installLabel: 'Install',
    uninstallLabel: 'Uninstall',
    remoteMoved: {
      text: 'Looking for Remote MEDomics? Its server and client packages are on the Ongoing developments page.',
      link: 'Go to Remote MEDomics',
    },
  },

  ongoing: {
    meta: {
      title: 'Ongoing developments',
      description:
        'What the MEDomics team is building next: Remote MEDomics, MEDprofiles, the graphical integration of MED3pa, and the public project board.',
    },
    title: ['Ongoing', 'developments.'],
    intro:
      'MEDomics is under active development. This page gathers the features that are in progress, and the project board shows what the team is working on and its planning.',
    boardCta: 'Open the project board',
    /**
     * The progress cards under the title: counts from GitHub ({…} filled in by the page). The
     * no-break spaces ( ) keep each count with its words when a narrow card wraps the line.
     */
    stats: {
      label: 'Project progress',
      source: 'From GitHub, as of {date}',
      closed: { label: 'Closed issues', sub: 'of {total} opened' },
      open: { label: 'Open issues', sub: '{enhancements} enhancements · {bugs} bugs' },
      merged: { label: 'Merged PRs', sub: '{open} still open' },
      milestones: { label: 'Milestones', sub: 'reached · {active} in progress' },
      releases: { label: 'Releases', sub: 'latest {tag}' },
    },
    remote: {
      title: 'Remote MEDomics',
      badge: 'In progress',
      text: 'Keep your data on a lab workstation or server and work from a lightweight client. The client connects over SSH, installs or updates the headless server, then lets you pick a remote folder as your workspace. Some modules are not available in remote mode yet.',
      server: 'Server package',
      client: 'Client package',
      guide: 'Connection guide',
    },
    progressTitle: 'In progress',
    progressIntro: 'Features that exist in code or as standalone packages, and are on their way into the platform.',
    progress: [
      {
        name: 'Extraction module',
        badge: 'Temporarily disabled',
        text: 'Extracts tabular data embeddings from medical images, text and time-series, ready to be merged with clinical tables. It is temporarily disabled while work continues to ensure its stability, and will be accessible again in a future release.',
        link: { label: 'Read the guide', href: links.extractionModule },
        icon: 'disk',
      },
      {
        name: 'MEDprofiles',
        badge: 'Temporarily disabled',
        text: 'Builds patient profiles from a master table of extracted data and shows them over time in the MEDprofiles Viewer, by class and date. It is disabled while it passes stability checks, and will return in a future release.',
        link: { label: 'Read the guide', href: links.medprofiles },
        icon: 'table',
      },
      {
        name: 'MED3pa graphical integration',
        badge: 'Upcoming',
        text: 'MED3pa analyses the reliability of models in deployment: confidence estimation and the identification of disadvantaged patient profiles. It is available today as a Python package; its graphical integration into MEDomics is in progress.',
        link: { label: 'MED3pa on GitHub', href: links.med3paRepo },
        icon: 'shield',
      },
    ],
    board: {
      title: 'Follow the project board',
      text: 'Issues, features and milestones are planned in public on GitHub. See what is being built now, what comes next, and where you can help.',
      contribute: 'Contribute',
    },
  },

  about: {
    meta: { title: 'About', description: 'Who builds MEDomics, who supports it, and everyone who has contributed to it.' },
    title: ['Built by researchers,', 'for researchers.'],
    intro:
      'MEDomics is developed to bring clinicians and computer scientists onto the same platform, so that heterogeneous medical data can become personalized, trustworthy predictive models.',
    historyTitle: 'From MEDomicsLab to MEDomics',
    history:
      'The platform started as MEDomicsLab, released in pre-alpha in early 2024. It has since grown into MEDomics, with a redesigned learning architecture, Superset dashboards, federated learning and a remote mode.',
    labTitle: 'Developed by MEDomicsLab',
    labText:
      'MEDomics is developed and maintained by MEDomicsLab, the research lab behind the platform. Visit the lab’s website to meet the team and explore its research.',
    labCta: 'Visit medomicslab.com',
    contactTitle: 'Contact',
    /** written out on purpose, not a mailto link */
    contact: 'medomics.info[at]gmail.com',
    leadsTitle: 'Project lead',
    leads: [{ name: 'Martin Vallières', role: 'Lead · McGill University', href: links.team.vallieres }],
    devsTitle: 'Main developers',
    devs: [
      { name: 'Simon Provost', role: 'Main developer', href: links.team.provost },
      { name: 'Mahdi Loutfi', role: 'Main developer', href: links.team.loutfi },
    ],
    /** "Special thanks to Nicolas Longchamps and Guillaume Blain who initiated…", each name linking to their team page */
    thanks: {
      before: 'Special thanks to ',
      people: [
        { name: 'Nicolas Longchamps', href: links.team.longchamps },
        { name: 'Guillaume Blain', href: links.team.blain },
      ],
      and: ' and ',
      after: ' who initiated the design of the platform in 2022.',
    },
    supportTitle: 'Support & partners',
    support: [
      { name: 'McGill University', role: 'Development', href: links.mcgill },
      { name: 'Université de Sherbrooke', role: 'Development', href: links.usherbrooke },
      { name: 'Unité de soutien SSA Québec', role: 'Funding', href: links.ssa },
      { name: 'medomics.ai', role: 'Partner', href: links.medomicsAi },
    ],
    contributorsTitle: 'Contributors',
    contributorsIntro: 'Everyone who has committed to the MEDomics repository on GitHub. Thank you.',
    /**
     * The list itself is fetched from GitHub at build time (src/content/contributors.json, most commits
     * first, each person's GitHub profile name, else their login). These overrides only adjust it:
     * `names` for people whose profile has no name or another spelling, `hidden` for logins to leave out
     * (a second account, for instance).
     */
    contributorOverrides: {
      names: { MahdiAll99: 'Mahdi Loutfi', Sari27: 'Sarah Denis' } as Record<string, string>,
      hidden: [] as string[],
    },
    contributorsLink: 'See the contributors on GitHub',
    /** The tile that closes the grid: an open slot asking who is missing, linking to the contributing guide (links.collaboration). */
    contributorsCta: { title: 'Can’t find your name?', text: 'One pull request away' },
  },

  legal: {
    privacy: {
      meta: {
        title: 'Privacy',
        description: 'Privacy notice for the MEDomics website: no cookies, no analytics, no tracking, and no personal data collected.',
      },
      title: 'Privacy',
      body: [
        'This website does not use cookies, analytics or tracking scripts, and it does not collect personal information.',
        'Links to GitHub, YouTube, Discord and the documentation lead to third-party services with their own privacy policies.',
        'The intro video is embedded from YouTube and loads only when you open it. YouTube may then set cookies under its own privacy policy.',
        'The MEDomics application runs on your own computer or on a server you control. Data you open in it stays in your workspace.',
      ],
    },
    terms: {
      meta: {
        title: 'Terms',
        description: 'Terms of use for the MEDomics website and software: GPL-3.0 licence, research use only, not a medical device.',
      },
      title: 'Terms',
      body: [
        'The MEDomics software is distributed under the GNU General Public License v3.0. See the LICENSE file in the repository for the full terms.',
        'MEDomics is research software. It is not a medical device and must not be used as the sole basis for clinical decisions.',
        'The content of this website is provided as is, without warranty of any kind.',
      ],
    },
    draftNote: 'Draft text, pending review by the MEDomics team.',
  },

  notFound: { title: ['Page not', 'found.'], text: 'The page you are looking for does not exist or has moved.', home: 'Back to home' },

  common: {
    readGuide: 'Read the guide',
    external: '(opens in a new tab)',
  },
};
