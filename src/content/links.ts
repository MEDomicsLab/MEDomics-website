/**
 * Every outbound URL lives here, so a change is one line.
 * DOCS: the address the project owner provided. The repository README uses
 * medomicslab.gitbook.io; both serve the same content (pending confirmation).
 */
const DOCS = 'https://medomicslab.gitbook.io/medomics-docs';
const GH = 'https://github.com/MEDomicsLab/MEDomics';

export const links = {
  docs: DOCS,
  quickStart: `${DOCS}/quick-start`,
  inputModule: `${DOCS}/tutorials/design/input-module`,
  exploratoryModule: `${DOCS}/tutorials/design/exploratory-module`,
  learningModule: `${DOCS}/tutorials/development/learning-module`,
  medmodel: `${DOCS}/tutorials/development/learning-module/medmodel`,
  dosDonts: `${DOCS}/tutorials/development/learning-module/dos-and-donts`,
  evaluationModule: `${DOCS}/tutorials/development/evaluation-module`,
  federatedModule: `${DOCS}/tutorials/development/federated-learning-module`,
  applicationModule: `${DOCS}/tutorials/deployment/application-module`,
  superset: `${DOCS}/tutorials/superset`,
  extractionModule: `${DOCS}/tutorials/design/extraction-modules`,
  medprofiles: `${DOCS}/tutorials/design/input-module/medprofiles`,
  remote: `${DOCS}/tutorials/remote-medomics`,
  remoteConnect: `${DOCS}/tutorials/remote-medomics/connection-tutorial`,
  pocs: `${DOCS}/proofs-of-concept`,
  pocParis: `${DOCS}/proofs-of-concept/the-paris-demo`,
  pocSynthetic: `${DOCS}/proofs-of-concept/ml-with-synthetic-data`,
  pocEndToEnd: `${DOCS}/proofs-of-concept/end-to-end-medomics-pipeline`,
  newFeatures: `${DOCS}/new-features`,
  collaboration: `${DOCS}/contributing`,
  codingStandards: `${DOCS}/contributing/our-coding-standards`,
  github: GH,
  releases: `${GH}/releases`,
  issues: `${GH}/issues`,
  pulls: `${GH}/pulls`,
  /** Filtered lists behind the Ongoing page's progress cards. */
  issuesClosed: `${GH}/issues?q=is%3Aissue%20is%3Aclosed`,
  pullsMerged: `${GH}/pulls?q=is%3Apr%20is%3Amerged`,
  milestones: `${GH}/milestones?state=closed`,
  discussions: `${GH}/discussions`,
  license: `${GH}/blob/main/LICENSE`,
  discord: 'https://discord.com/invite/ZbaGj8E6mP',
  youtube: 'https://www.youtube.com/@MEDomicsLab',
  overviewVideo: 'https://youtu.be/9vcAkIaAcxE',
  introVideoEmbed: 'https://www.youtube.com/embed/JUTxSSsKlEc?si=Mx1-OZ4AQvEGqofD',
  medfl: 'https://medfl.app',
  medflRepo: 'https://github.com/MEDomicsLab/MEDfl',
  lab: 'https://www.medomicslab.com/',
  /** The lab's contact page, where every question is answered. */
  labContact: 'https://www.medomicslab.com/community/contact',
  /** Team pages on the lab's website. */
  team: {
    vallieres: 'https://www.medomicslab.com/team/martin-vallieres',
    loutfi: 'https://www.medomicslab.com/team/mahdi-loutfi',
    provost: 'https://www.medomicslab.com/team/simon-provost',
    blain: 'https://www.medomicslab.com/team/guillaume-blain',
    longchamps: 'https://www.medomicslab.com/team/nicolas-longchamps',
  },
  contributors: `${GH}/graphs/contributors`,
  mcgill: 'https://www.mcgill.ca/',
  usherbrooke: 'https://www.usherbrooke.ca/',
  ssa: 'https://ssaquebec.ca/',
  medomicsAi: 'https://medomics.ai/',
  mediml: 'https://mediml.app',
  medimlRepo: 'https://github.com/MEDomicsLab/MEDiml-pkg',
  med3pa: 'https://www.med3pa.app/',
  med3paRepo: 'https://github.com/MEDomicsLab/MED3pa',
  /** STARHE, the first MEDomics plugin: its release bundles (repository under construction) and the paper it builds on. */
  starheRepo: 'https://github.com/MEDomicsLab/PLUGIN1-MEDomics-Releases',
  starhePaper: 'https://doi.org/10.1016/j.jhepr.2025.101510',
  projectBoard: 'https://github.com/orgs/MEDomicsLab/projects/1/views/10',
  supersetSite: 'https://superset.apache.org/',
  /** External tools integrated into MEDomics (Ecosystem page): each project's own site, else its docs or repository. */
  tools: {
    // pycaret.org did not respond when this was written; the official docs did
    pycaret: 'https://pycaret.gitbook.io/docs',
    scikitLearn: 'https://scikit-learn.org/',
    shap: 'https://shap.readthedocs.io/',
    explainerDashboard: 'https://explainerdashboard.readthedocs.io/',
    sweetviz: 'https://github.com/fbdesignpro/sweetviz',
    ydataProfiling: 'https://docs.profiling.ydata.ai/',
    dtale: 'https://github.com/man-group/dtale',
    superset: 'https://superset.apache.org/',
    flower: 'https://flower.ai/',
    optuna: 'https://optuna.org/',
    mongodb: 'https://www.mongodb.com/',
    jupyter: 'https://jupyter.org/',
    electron: 'https://www.electronjs.org/',
    react: 'https://react.dev/',
  },
} as const;
