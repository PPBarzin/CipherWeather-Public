import { ui, evidenceScale, urgencyScale, responseStages } from './ui.js';

import { components, crisisOrder, isomysContent, refinement } from './refinement.js';

const pages = ['dashboard', 'exposure', 'networks', 'applications', 'timeline', 'learn', 'evidence'];
const levels = ['public', 'advanced', 'expert'];
const unresolved = { evidence: null, severity: 'unknown', urgency: 'undetermined' };
const filterKinds = ['all', 'research', 'statement', 'warning', 'analysis', 'defense', 'experiment', 'migration'];
const explicitLanguage = new URLSearchParams(location.search).get('lang');
const selection = new Set();
const wizard = { step: 0, assets: new Set(), storage: new Set(), services: new Set() };
const lessonByLevel = { public: 0, advanced: 0, expert: 0 };
const state = { lang: explicitLanguage === 'en' ? 'en' : 'fr', level: 'public', filter: 'all', component: 'all' };
const main = document.querySelector('#main');
let data;
let entities;
let sources;

const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);
const text = key => escape((refinement[key] ?? ui[key])?.[state.lang === 'fr' ? 0 : 1] ?? key);
const stageName = key => escape(responseStages[key]?.[state.lang === 'fr' ? 0 : 1] ?? ui.stageUnknown[state.lang === 'fr' ? 0 : 1]);
const local = field => escape(field?.[state.lang] ?? '');
const name = item => typeof item.name === 'string' ? escape(item.name) : local(item.name);
const detail = item => local(item.detail[state.level]);
const languageIndex = () => state.lang === 'fr' ? 0 : 1;
const componentLabel = key => text(key === 'applications' ? 'applicationsLayer' : key);
const logoFiles = { btc: 'btc.png', eth: 'eth.png', sol: 'sol.svg', zec: 'zec.png', doge: 'doge.png' };
const networkMark = item => `<span class="network-symbol" aria-hidden="true">${escape(item.symbol)}</span>
  <img class="network-logo" src="./logos/${logoFiles[item.id]}" alt="" width="34" height="34" hidden>`;
const slug = () => location.hash.slice(1).split('/')[0];
const currentPage = () => Object.hasOwn(renderers, slug()) ? slug() : 'dashboard';
const date = value => value ? new Intl.DateTimeFormat(state.lang, {
  dateStyle: 'medium', timeZone: 'UTC'
}).format(new Date(value + 'T00:00:00Z')) : text('dateUnknown');
const time = value => value ? `<time datetime="${escape(value)}">${date(value)}</time>` : date(value);
const type = kind => text(kind === 'defense' ? 'defenseEvent' : kind);
const heading = (title, intro) => `<div class="page-heading"><h1>${text(title)}</h1><p>${text(intro)}</p></div>`;
const status = (label, variant = '') => `<span class="status ${variant}">${label}</span>`;
const idLink = (page, id, label) => `<a href="#${page}/${escape(id)}">${label}</a>`;

function sourceLinks(ids) {
  return `<ul class="source-links">${[...new Set(ids)].map(id => {
    const source = sources.get(id);
    return `<li><a href="${escape(source.url)}" target="_blank" rel="noopener noreferrer">${escape(source.publisher)} <span class="small">· ${escape(source.title)}</span></a></li>`;
  }).join('')}</ul>`;
}

const threatKeys = { ai: 'threatAi', quantum: 'threatQuantum', both: 'threatBoth',
  classical: 'threatClassical', undetermined: 'threatUndetermined' };
const coverageKeys = { undocumented: 'matrixUndocumented', notEvaluated: 'matrixNotEvaluated',
  notApplicable: 'matrixNotApplicable' };
const threat = key => text(threatKeys[key]);

function metrics(assessment, compact = false) {
  const { scenario, evidence } = assessment;
  const definition = evidence ? escape(evidenceScale[Number(evidence.slice(1))][languageIndex()]) : text('pending');
  return `<section class="proof-case" aria-label="${text('proofScenario')}" data-threat="${scenario?.threat ?? 'undetermined'}">
    <strong>${text('proof')}${scenario ? ' · ' + threat(scenario.threat) : ''}</strong>
    ${scenario ? `<p class="case-label">${local(scenario.label)}</p>` : ''}
    <p>${evidence ? status(escape(evidence), 'proof') + ' ' : ''}${definition}</p>
    ${compact ? '' : `${assessment.detail ? `<p>${detail(assessment)}</p>` : ''}
      <dl class="metrics">
        <div><dt>${text('severity')}</dt><dd>${text(assessment.severity)}</dd></div>
        <div><dt>${text('urgency')}</dt><dd>${text(assessment.urgency)}</dd></div>
      </dl>`}
  </section>`;
}

function stageBadge(stage) {
  return `<span class="status phase-chip" data-stage="${stage ?? 'unknown'}">
    ${stage ? stageName(stage) : text('matrixUnknownStages')}</span>`;
}

function changeEvidence(work) {
  const source = sources.get(work.lastChange.source);
  return `<p class="work-date">${text('workChange')} · ${time(work.lastChange.date)}
    <a href="${escape(source.url)}" target="_blank" rel="noopener noreferrer">${text('workSource')}</a></p>`;
}

function workMilestone(work) {
  const label = work.nextStatus === 'past' ? 'pastMilestone' : 'nextMilestone';
  return `<div><dt>${text(label)}</dt><dd>${local(work.next)}</dd></div>
    ${work.nextStatus === 'past' ? `<div><dt>${text('nextMilestone')}</dt><dd>${text('matrixUndocumented')}</dd></div>` : ''}`;
}

function shell() {
  const page = currentPage();
  document.documentElement.lang = state.lang;
  document.documentElement.dataset.level = state.level;
  document.title = (page === 'isomys' ? isomysContent[state.lang].menu : ui[page][languageIndex()]) + ' | CipherWeather';
  document.querySelector('#skip').textContent = ui.skip[state.lang === 'fr' ? 0 : 1];
  const initiative = `<a class="initiative-link" href="#isomys"${page === 'isomys' ? ' aria-current="page"' : ''}>
    <small lang="en">An Isomys Initiative</small></a>`;
  document.querySelector('#header').innerHTML = `
    <div class="wrap header-inner">
      <div class="brand"><span class="brand-mark" aria-hidden="true"><i></i><i></i><i></i></span>
      <div><a class="brand-name" href="#dashboard">CipherWeather</a>${initiative}<span class="status proof">${text('beta')}</span></div></div>
      <div class="seg language" role="group" aria-label="${text('language')}">
        <button data-lang="fr" lang="fr" aria-pressed="${state.lang === 'fr'}">FR</button>
        <button data-lang="en" lang="en" aria-pressed="${state.lang === 'en'}">EN</button>
      </div>
    </div>
    <nav class="wrap navigation" aria-label="${text('nav')}">${pages.map(p =>
      `<a href="#${p}"${page === p ? ' aria-current="page"' : ''}>${text(p)}</a>`).join('')}</nav>`;
  document.querySelector('#reading').innerHTML = `<div class="wrap tools-inner">
    <div class="level-controls"><span id="level-label">${text('level')}</span>
      <div class="seg" role="group" aria-labelledby="level-label">${levels.map(level =>
        `<button data-level="${level}" aria-pressed="${state.level === level}">${text(level)}</button>`).join('')}</div>
    </div>
    <p class="check"><span class="verified-dot" aria-hidden="true"></span>${text('checked')} ${time(data.checkedAt)}</p>
  </div>`;
  document.querySelector('#footer').innerHTML = `<div class="wrap footer-inner">
    <div><strong>CipherWeather</strong>${initiative}</div>
    <div class="footer-identity"><p lang="en">Understanding the cryptographic storm.</p><p lang="en">${text('about')}</p></div><div class="footer-links"><a href="#evidence">${text('evidence')}</a><a href="./asset-credits.html">${text('brandAssets')}</a></div>
  </div>`;
}

function watchSummary() {
  const { lastSuccessAt, staleHours, checkedSources } = data.monitoring;
  const stamp = new Intl.DateTimeFormat(state.lang, {
    dateStyle: 'medium', timeStyle: 'medium', timeZone: 'UTC'
  }).format(new Date(lastSuccessAt));
  const stale = Date.now() >= Date.parse(lastSuccessAt) + staleHours * 3600000;
  return `<p><strong>${text('beta')}</strong> · ${text('manualPublication')}</p>
    <p>${text('watchLastSuccess')} · <time datetime="${escape(lastSuccessAt)}">${escape(stamp)} UTC</time></p>
    <p>${text('watchScope')} · ${checkedSources.map(id => {
      const source = sources.get(id);
      return `<a href="${escape(source.url)}" rel="noopener noreferrer" target="_blank">${escape(source.publisher)}</a>`;
    }).join(' · ')}</p>
    <p class="${stale ? 'watch-stale' : ''}" data-freshness="${stale ? 'stale' : 'current'}"
       ${stale ? 'data-watch-stale' : ''}>${text(stale ? 'watchStale' : 'watchCurrent')} · ${staleHours} h</p>
    <p>${text('coverageLimit')}</p>`;
}


function watchFinding(event) {
  const watch = data.monitoring;
  if (!watch) return '';
  const superseded = Object.hasOwn(watch.superseded, event.id) ? watch.superseded[event.id] : null;
  const next = superseded && watch.findings[superseded];
  const entry = Object.hasOwn(watch.findings, event.id) ? watch.findings[event.id] : null;
  const notice = next ? `<p class="watch-notice">${idLink('timeline', superseded,
    text(next.operation === 'withdraw' ? 'watchWithdrawn' : 'watchCorrected'))}</p>` : '';
  if (!entry) return notice;
  const a = entry.assessment;
  const category = { ai: 'threatAi', classical: 'threatClassical', quantum: 'threatQuantum',
    implementation: 'watchImplementation', undetermined: 'watchUndetermined' };
  const strength = escape(evidenceScale[Number(a.evidence.slice(1))][languageIndex()]);
  return `${notice}<details class="watch-evidence" ${state.level === 'expert' ? 'open' : ''}>
    <summary>${text('proofScenario')} · ${text(category[a.threat])} · ${escape(a.evidence)}</summary>
    <dl><dt>${text('watchClaim')}</dt><dd>${local(a.claim)}</dd>
      <dt>${text('watchScopeLabel')}</dt><dd>${local(a.scope)}</dd>
      <dt>${text('proof')}</dt><dd>${strength} · ${local(a.evidenceBasis)}</dd>
      <dt>${text('limits')}</dt><dd>${local(a.unknowns)}</dd>
      <dt>${text('severity')}</dt><dd>${text('watchSeverity' + a.severity)}</dd>
      <dt>${text('urgency')}</dt><dd>${text(a.urgency)}</dd>
      <dt>${text('response')}</dt><dd>${stageName(a.responseStage)} · ${local(a.response)}</dd></dl>
    </details>`;
}

function dashboard() {
  const { headline, fronts, relation, action, assessments, limits, highlights, significantEvents } = data.dashboard;
  const significant = significantEvents.map(id => data.events.find(event => event.id === id));
  const latest = significant[0];
  return `<div class="page briefing-page">
    <section class="briefing-top">
      <div class="wrap briefing-inner">
        <p class="briefing-label">${text('forecast')}</p>
        <h1>${local(headline)}</h1>
        <div class="snapshot-status">
          <p>${text('significant')} · ${time(latest?.eventAt ?? latest?.publishedAt)}</p>
          ${watchSummary()}
        </div>
        <section class="fronts" aria-label="${text('compare')}">
          ${fronts.map((front, index) => `<article class="front front-${escape(front.id)}">
            <div class="front-symbol" aria-hidden="true"><i></i><i></i><i></i></div>
            <div><h2>${local(front.label)}</h2><p class="front-status">${local(front.signal)}</p>
              <p>${local(front.summary)}</p>
              ${metrics(assessments[index], true)}
              <div class="front-response"><strong>${text('response')}</strong>
                <ul>${(state.level === 'public' ? front.responseWorkstreams.slice(0, 2) : front.responseWorkstreams).map(id => {
                  const network = data.networks.find(item => item.responses.some(work => work.id === id));
                  const work = network.responses.find(response => response.id === id);
                  return `<li>${workLink(network,work,name(network))} ${stageBadge(work.stage)}</li>`;
                }).join('')}</ul></div>
            </div>
          </article>`).join('')}
        </section>
        <p class="front-relation"><strong>${text('relation')}</strong> ${local(relation)}</p>
        <section class="brief-action" aria-labelledby="holding">
          <div><h2 id="holding">${text('holding')}</h2><p>${local(action)}</p></div>
          <a class="button" href="#exposure">${text('seeExposure')}</a>
        </section>
      </div>
    </section>
    <div class="wrap dashboard-body">
      <section aria-labelledby="outlook">
        <h2 class="section-title" id="outlook">${text('localForecast')}</h2>
        ${state.level === 'public' ? `<div class="outlook-grid">${data.networks.map(networkOutlook).join('')}</div>
          <details class="card comparison-fold"><summary>${text('compareNetworks')}</summary>${comparison()}</details>` : comparison()}
        ${state.level === 'expert' ? expertFiles() : ''}
      </section>
      <div class="dashboard-bottom">
        <section aria-labelledby="developments"><h2 class="section-title" id="developments">${text('highlights')}</h2>
          <div class="brief-events">${highlights.map(id => data.events.find(event => event.id === id)).map(event => `
            <div><span class="event-label kind-${escape(event.kind)}">${type(event.kind)}</span>
            ${idLink('timeline', event.id, local(event.title))}
            ${time(event.publishedAt ?? event.eventAt)}</div>`).join('')}</div>
          <a class="text-link" href="#timeline">${text('allTimeline')}</a>
        </section>
        <aside class="card info-panel" aria-labelledby="limits-head"><h2 id="limits-head">${text('limits')}</h2><p>${local(limits)}</p>
          <details${state.level === 'public' ? '' : ' open'}><summary>${text('current')}</summary>
          ${assessments.map(item => `${metrics(item)}${sourceLinks(item.sources)}`).join('')}</details>
          <a href="#evidence">${text('evidence')}</a>
        </aside>
      </div>
    </div>
  </div>`;
}

function workLink(network, work, label) {
  return `<a href="#networks/${network.id}/${work.id}">${label}</a>`;
}

function networkOutlook(item) {
  const work = item.responses.find(response => response.id === item.brief.workstream);
  const next = item.responses.find(response => response.id === item.brief.nextWorkstream);
  return `<article class="outlook-card tone-${item.id}">
    <div class="outlook-header">${networkMark(item)}<h3>${name(item)}</h3></div>
    <dl class="outlook-facts">
      <div><dt>${text('situationNow')}</dt><dd>${local(item.brief.lead)}</dd></div>
      <div><dt>${text('observed')}</dt><dd>${local(item.story.attack)}</dd></div>
      <div><dt>${text('response')}</dt><dd>${workLink(item,work,local(work.title))}</dd></div>
      <div><dt>${text('protectionStage')}</dt><dd>${stageBadge(work.stage)}</dd></div>
      <div><dt>${text('nextMilestone')}</dt><dd>${workLink(item,next,local(item.brief.target))}</dd></div>
      <div><dt>${text('userAction')}</dt><dd>${local(item.story.action)}</dd></div>
    </dl>${idLink('networks',item.id,text('networkReport') + ' <span class="sr-only">' + name(item) + '</span>')}
  </article>`;
}

function matrixWork(network, work, simplified = false) {
  return `<div class="matrix-work" data-workstream="${work.id}">
    ${simplified ? `<small>${work.components.map(componentLabel).join(' · ')}</small>` : ''}
    ${workLink(network,work,local(work.title))}
    <div class="work-badges">${stageBadge(work.stage)}${status(threat(work.threat), 'neutral')}</div>
    ${changeEvidence(work)}
    <dl class="milestones">${workMilestone(work)}</dl>
    ${state.level === 'expert' ? `${work.primitives.length ? `<p class="work-primitives">${text('primitive')} · ${work.primitives.map(escape).join(', ')}</p>` : ''}
      <p>${detail(work)}</p><details><summary>${text('sources')}</summary>${sourceLinks(work.sources)}</details>` : ''}
  </div>`;
}

function comparison() {
  const simplified = state.level === 'public';
  const shown = state.component === 'all' ? components : [state.component];
  return `<section class="comparison" aria-labelledby="comparison-title">
    <h3 id="comparison-title">${text('compareNetworks')}</h3>
    <p>${text('matrixNote')}</p>
    ${simplified ? `<div class="comparison-cards">${data.networks.map(item =>
      `<article class="card tone-${item.id}"><h4 class="table-network">${networkMark(item)}${idLink('networks',item.id,name(item))}</h4>
        ${item.responses.map(work => matrixWork(item,work,true)).join('')}</article>`).join('')}</div>` :
    `<label class="comparison-filter">${text('layer')}
      <select id="component-filter"><option value="all">${text('allScopes')}</option>${components.map(key =>
        `<option value="${key}" ${key === state.component ? 'selected' : ''}>${componentLabel(key)}</option>`).join('')}</select></label>
    <div class="table-scroll" tabindex="0" role="region" aria-labelledby="comparison-title">
      <table><thead><tr><th scope="col">${text('networks')}</th>${shown.map(key => `<th scope="col">${componentLabel(key)}</th>`).join('')}</tr></thead>
      <tbody>${data.networks.map(item => `<tr class="tone-${item.id}"><th scope="row"><span class="table-network">${networkMark(item)}${idLink('networks',item.id,name(item))}</span></th>
        ${shown.map(key => {
          const workstreams = item.responses.filter(work => work.components.includes(key));
          const coverage = item.componentCoverage[key] ?? 'undocumented';
          return `<td>${workstreams.length ? workstreams.map(work => matrixWork(item,work)).join('') :
            `<span class="matrix-empty" data-coverage="${coverage}">${text(coverageKeys[coverage])}</span>`}</td>`;
        }).join('')}</tr>`).join('')}</tbody></table>
    </div>
    <details class="coverage-legend"><summary>${text('scopeCoverage')}</summary><p>${text('coverageLegend')}</p></details>
    <div class="comparison-network-list">${data.networks.map(item =>
      `<details class="card"><summary>${name(item)} · ${text('situationNow')}</summary>${networkOutlook(item)}</details>`).join('')}</div>`}
  </section>`;
}

function expertFiles() {
  return `<section class="expert-files" aria-labelledby="expert-title"><h3 id="expert-title">${text('expertReferences')}</h3>
    ${data.networks.map(item => `<details class="card"><summary>${name(item)}</summary>
      ${metrics(item.assessment)}
      <h4>${text('primitive')}</h4><ul class="pills">${item.primitives.map(p => `<li>${escape(p)}</li>`).join('')}</ul>
      <h4>${text('technicalLimits')}</h4>
      ${item.responses.map(work => `<div class="expert-work"><strong>${workLink(item,work,local(work.title))}</strong>
      <p>${detail(work)}</p><p>${local(work.obstacle)}</p>${sourceLinks(work.sources)}</div>`).join('')}
      ${sourceLinks(item.assessment.sources)}
    </details>`).join('')}
  </section>`;
}

function dependencyMap(dependencies, origin = '') {
  if (!dependencies.length) return '';
  return `${origin ? `<div class="map-root"><span>${text('from')}</span><strong>${origin}</strong></div>` : ''}<ul class="dependency-map">${dependencies.map(({target, label, indirect = false}) => {
    const dependency = entities.get(target);
    const page = data.networks.includes(dependency) ? 'networks' : data.applications.includes(dependency) ? 'applications' : null;
    const labelText = page ? idLink(page, target, name(dependency)) : name(dependency);
    return `<li><div><strong>${labelText}</strong><span>${local(label)}</span></div>
      ${status(text(indirect ? 'indirect' : 'direct'), 'neutral')}</li>`;
  }).join('')}</ul>`;
}

function group(key, choices) {
  return `<fieldset><legend>${text(key)}</legend><div class="options">${choices.map(item => {
    const host = item.network ? entities.get(item.network) : null;
    return `<label class="option"><input type="checkbox" name="exposure" value="${escape(item.id)}" ${selection.has(item.id) ? 'checked' : ''}>
      <span><strong>${item.kind === 'issued' ? escape(item.symbol) : name(item)}</strong>
      <small>${text(item.kind)}${host ? ' · ' + name(host) : ''}</small></span></label>`;
  }).join('')}</div></fieldset>`;
}

function exposure() {
  if (state.level === 'public') return wizardExposure();
  return `<div class="wrap page">
    ${heading('selectTitle', 'selectIntro')}
    <div class="exposure-layout"><form class="card select-panel" id="exposure-form">
      <div class="selection-top"><span id="selection-count" role="status"></span><button type="button" class="plain" id="clear">${text('clear')}</button><button type="button" class="plain mobile-results" id="view-results">${text('jumpResults')}</button></div>
      ${group('nativePick', data.assets.filter(item => item.kind === 'native'))}
      ${group('tokenPick', data.assets.filter(item => item.kind !== 'native'))}
      ${group('appPick', data.applications)}
    </form>
    <section class="exposure-output" aria-labelledby="result-title"><h2 class="section-title" id="result-title" tabindex="-1">${text('results')}</h2>
      <p>${text('cover')}</p><div id="results"></div>
    </section></div>
  </div>`;
}

function wizardOptions(group, options) {
  return `<div class="wizard-options">${options.map(([id,label]) => `<label class="option">
    <input type="checkbox" name="wizard-${group}" value="${escape(id)}" ${wizard[group].has(id) ? 'checked' : ''}>
    <strong>${label}</strong></label>`).join('')}</div>`;
}

const wizardQuestions = ['assetQuestion','storageQuestion','serviceQuestion','wizardResult'];
const wizardGroups = ['assets','storage','services'];
function wizardExposure() {
  const active = wizard.step;
  const bySymbol = new Map(data.assets.filter(item => !item.illustrative && item.kind !== 'unknown').map(item =>
    [item.symbol, item.kind === 'native' ? name(item) : escape(item.symbol)]));
  const options = [
    [...bySymbol, ['unsure',text('unsure')]],
    ['ownWallet','custodian','hardware','unsure'].map(key => [key,text(key)]),
    [...data.applications.filter(item => !['wallet','stablecoin'].includes(item.kind)).map(item => [item.id,name(item)]),
      ...['noneUsed','otherService','unsure'].map(key => [key,text(key)])]
  ];
  return `<div class="wrap page wizard-page">${heading('wizardTitle','wizardIntro')}
     <ol class="wizard-progress">${wizardQuestions.map((key,index) => `<li ${index === active ? 'aria-current="step"' : ''}>
       <span>${index + 1}</span><span>${text(key)}</span></li>`).join('')}</ol>
     <section class="card wizard-panel" aria-labelledby="wizard-title">
       <h2 tabindex="-1" id="wizard-title">${text(wizardQuestions[active])}</h2>
       ${active < 3 ? `<p>${text(['pickAsset','pickStorage','pickService'][active])}</p>
         ${wizardOptions(wizardGroups[active],options[active])}` : wizardResults()}
       <div class="wizard-actions">
         ${active > 0 ? `<button class="plain" data-wizard="back">${text('back')}</button>` : ''}
         ${active < 3 ? `<button class="button" data-wizard="next" ${wizard[wizardGroups[active]].size ? '' : 'disabled'}>${text('next')}</button>` :
           `<button class="plain" data-wizard="restart">${text('restart')}</button>
            <button class="plain" data-level="advanced" data-refine>${text('refineDirect')}</button>`}
       </div>
     </section></div>`;
}

function wizardResults() {
  const symbols = [...wizard.assets].filter(id => id !== 'unsure');
  const services = data.applications.filter(item => wizard.services.has(item.id));
  const potential = symbols.map(symbol => ({
    symbol, asset: data.assets.find(item => item.symbol === symbol && item.kind === 'native')
  })).map(({symbol, asset}) => ({symbol, network: asset ? entities.get(asset.network) : null}));
  const gaps = new Set();
  if (wizard.assets.has('unsure')) gaps.add('missingAsset');
  if (symbols.length) gaps.add('missingRoute');
  if (wizard.storage.has('custodian') || wizard.storage.has('unsure')) gaps.add('missingCustody');
  if (wizard.services.has('unsure') || wizard.services.has('otherService')) gaps.add('missingService');
  return `<div class="wizard-result">
    <section aria-labelledby="wizard-relevant">
      <h3 id="wizard-relevant">${text('appliesToYou')}</h3>
      ${symbols.length ? `<ul class="pills">${symbols.map(symbol => `<li>${escape(symbol)}</li>`).join('')}</ul>` : ''}
      ${!symbols.length && !services.length ? `<p>${text('noIdentified')}</p>` : ''}
      ${services.map(item => `<article class="card result-summary"><h4>${name(item)}</h4><p>${text('knownService')} · ${text(item.crisis.relation)}</p>
        <p>${item.crisis.relation === 'unassessed' ? text('appUnassessedCopy') : local(item.coverage)}</p>
        ${idLink('applications',item.id,text('networkReport'))}</article>`).join('')}
    </section>
    ${gaps.size ? `<section aria-labelledby="wizard-unknown">
      <h3 id="wizard-unknown">${text('remainsUnknown')}</h3>
      ${symbols.length ? `<p>${text('unknownRouteTitle')}</p>` : ''}
      ${potential.map(({symbol, network}) => !network ? `<article class="card result-summary">
        <h4>${escape(symbol)}</h4><p>${text('identificationOnly')}</p></article>` : `<article class="card result-summary">
        <h4>${name(network)}</h4><p><strong>${text('conditionalNative')}</strong></p><p>${local(network.story.attack)}</p>
        ${idLink('networks',network.id,text('networkReport'))}</article>`).join('')}
      <aside class="note"><h4>${text('missing')}</h4><ul>${[...gaps].map(key => `<li>${text(key)}</li>`).join('')}</ul></aside>
    </section>` : ''}
    <section class="impact" aria-labelledby="wizard-actions-title"><h3 id="wizard-actions-title">${text('potentialAction')}</h3>
      ${symbols.length ? `<p>${text('conditionalSteps')}</p>` : ''}
      ${wizard.storage.has('custodian') ? `<p>${text('watchCustody')}</p>` : ''}
      ${potential.some(entry => entry.network) || services.length ? `<ul>
        ${potential.filter(entry => entry.network).map(({network}) => `<li><strong>${name(network)}</strong> · ${local(network.story.action)}</li>`).join('')}
        ${services.map(item => `<li><strong>${name(item)}</strong> · ${item.crisis.relation === 'unassessed' ? text('appUnassessedAction') : local(item.action)}</li>`).join('')}
      </ul>` : ''}
      ${!services.length && !potential.some(entry => entry.network) && !wizard.storage.has('custodian') ? `<p>${text('missing')}</p>` : ''}
    </section>
  </div>`;
}

const edge = (target, key, indirect = false) => ({ target, label: { fr: ui[key][0], en: ui[key][1] }, indirect });
const linkedAssessment = network => `<div class="linked-assessment"><strong>${idLink('networks', network.id, name(network))}</strong>
  <p>${local(network.brief.answer)}</p>
  ${state.level === 'public' ? '' : metrics(network.assessment)}</div>`;

function exposureCard(item) {
  const app = data.applications.includes(item);
  const assessment = item.assessment ?? unresolved;
  const host = entities.get(item.network);
  const origin = entities.get(item.origin);
  const issuer = entities.get(item.issuer);
  const bridge = entities.get(item.bridge);
  const custody = issuer?.dependencies.filter(link => link.target === 'custody') ?? [];
  const scoped = app ? item.dependencies : [
    ...(!app && host && item.kind !== 'native' ? [edge('keys', 'routeKeys')] : []),
    ...(host ? [edge(host.id, 'routeHost', item.kind !== 'native')] : []),
    ...(origin ? [edge(origin.id, 'routeOrigin', true)] : []),
    ...(issuer ? [edge(issuer.id, 'routeIssuer')] : []),
    ...(bridge ? [edge(bridge.id, 'routeBridge')] : []),
    ...custody
  ];
  const networkIds = app ? scoped.map(link => link.target) : [host?.id, origin?.id];
  const linked = data.networks.filter(network => networkIds.includes(network.id));
  const unknown = item.kind === 'unknown';
  const displayName = (item.symbol && item.kind !== 'native' && !item.illustrative && !unknown && host) ?
    `${escape(item.symbol)} · ${name(host)}` : name(item);
  const serviceCoverage = service => service.crisis.relation === 'unassessed' ? text('appUnassessedCopy') : local(service.coverage);
  const serviceAction = service => service.crisis.relation === 'unassessed' ? text('appUnassessedAction') : local(service.action);
  const primary = app ? serviceCoverage(item) : unknown ? text('unknownRoute') :
    item.kind === 'native' ? local(host.story.attack) : issuer ? serviceCoverage(issuer) : '';
  const measures = app ? serviceAction(item) : unknown ? '' : item.kind === 'native' ?
    local(host.story.action) : [...new Set([issuer, bridge].filter(Boolean).map(serviceAction))].join(' ');
  const refs = app ? item.sources : [host, origin, issuer, bridge].filter(Boolean).flatMap(subject => subject.sources);
  return `<article class="card exposure-card">
    <div class="item-header"><h3>${displayName}</h3>${status(text(item.illustrative ? 'example' : item.kind), item.illustrative ? 'proof' : 'neutral')}</div>
    <h4>${text(unknown ? 'remainsUnknown' : 'appliesToYou')}</h4>
    <p>${primary}</p>${app ? `<p class="small">${text(item.crisis.relation)}</p>` : ''}
    ${unknown || (app && ['conditional','undetermined','unassessed'].includes(item.crisis.relation)) ?
      `<h4>${text('missing')}</h4><p>${text(unknown ? 'unknownRouteTitle' : 'missingService')}</p>` : ''}
    ${state.level === 'public' ? '' : metrics(item.kind === 'native' ? host.assessment : assessment)}
    ${scoped.length ? `<h4>${text('known')}</h4>${dependencyMap(scoped, displayName)}` : ''}
    ${app && ['bridge', 'wallet'].includes(item.kind) ? `<p class="small">${text('hostContext')}</p>` : ''}
    ${app ? `<p class="small">${text('scopeAppCopy')}</p>` : ''}
    ${linked.length && item.kind !== 'native' ? linked.map(linkedAssessment).join('') : ''}
    ${measures ? `<div class="impact"><h4>${text('potentialAction')}</h4><p>${measures}</p></div>` : ''}
    ${refs.length ? `<details><summary>${text('sources')}</summary>${sourceLinks(refs)}</details>` : ''}
  </article>`;
}

function refreshExposure() {
  document.querySelector('#selection-count').textContent = `${selection.size} ${ui.chosen[state.lang === 'fr' ? 0 : 1]}`;
  document.querySelector('#clear').disabled = selection.size === 0;
  document.querySelector('#view-results').disabled = selection.size === 0;
  document.querySelector('#results').innerHTML = selection.size ?
    [...selection].map(id => exposureCard(entities.get(id))).join('') : `<div class="empty">${text('empty')}</div>`;
}

function stageTrack(current) {
  if (!current) return '';
  return `<ol class="stage-track" aria-label="${text('response')}">${Object.keys(responseStages).map(key =>
    `<li${key === current ? ' aria-current="step"' : ''}><span aria-hidden="true"></span>${stageName(key)}</li>`
  ).join('')}</ol>`;
}

function networks() {
  return `<div class="wrap page">${heading('networks','networkIntro')}
    <div class="chips directory">${data.networks.map(item => idLink('networks',item.id, name(item))).join('')}</div>
    <div class="network-stories">${data.networks.map(item => `<article id="item-${item.id}" class="card network-story tone-${item.id}" tabindex="-1">
      <header class="network-story-header"><div class="outlook-header">${networkMark(item)}<h2>${name(item)}</h2></div>
        <p>${local(item.story.situation)}</p></header>
      <div class="network-story-main">
        <div class="network-observations">
          <h3>${text('observed')}</h3><p>${local(item.story.attack)}</p>
          <h3>${text('whatAffected')}</h3><p>${local(item.story.protection)}</p>
          <div class="impact"><h3>${text('userAction')}</h3><p>${local(item.story.action)}</p></div>
        </div>
        <section class="response-panel"><h3>${text('response')}</h3>
          ${item.responses.map(work => `<article class="workstream" id="item-${work.id}" tabindex="-1">
            <div class="workstream-head"><h4>${local(work.title)}</h4>${stageBadge(work.stage)}</div>
            <p>${detail(work)}</p>
            <p class="work-layer">${work.components.map(componentLabel).join(' · ')} · ${threat(work.threat)}</p>
            ${changeEvidence(work)}
            ${state.level === 'public' ? '' : stageTrack(work.stage)}
            <dl class="milestones">${workMilestone(work)}
              <div><dt>${text('obstacles')}</dt><dd>${local(work.obstacle)}</dd></div></dl>
            ${state.level === 'expert' ? sourceLinks(work.sources) : `<details><summary>${text('sources')}</summary>${sourceLinks(work.sources)}</details>`}
          </article>`).join('')}
          <p class="small">${text('scopeLimited')}</p>
        </section>
      </div>
      <details class="network-technical"${state.level === 'public' ? '' : ' open'}><summary>${text('technical')}</summary>
        <p>${detail(item)}</p>${metrics(item.assessment)}
        ${state.level === 'advanced' ? '' : `<h3>${text('primitive')}</h3><ul class="pills">${item.primitives.map(primitive => `<li>${escape(primitive)}</li>`).join('')}</ul>`}
        <h3>${text('dependencies')}</h3>${dependencyMap(item.dependencies, name(item))}
      </details>
      <details class="network-sources"><summary>${text('sources')}</summary>${sourceLinks([...item.story.sources, ...item.responses.flatMap(work => work.sources), ...item.assessment.sources])}</details>
    </article>`).join('')}</div>
  </div>`;
}

function crisisCard(item) {
  const { relation, response, refs } = item.crisis;
  const unassessed = relation === 'unassessed';
  return `<article id="item-${item.id}" class="card catalog-card" tabindex="-1">
    <div class="item-header"><h3>${name(item)}</h3>${status(text(relation), 'neutral')}</div>
    <p>${unassessed ? text('appUnassessedCopy') : local(item.coverage)}</p>
    ${unassessed ? '' : `<h4>${text('appMechanism')}</h4><p>${relation === 'undetermined' ? text('appLinkUnknown') : detail(item)}</p>`}
    <h4>${text('appResponse')}</h4><p>${response ? local(response) : text(unassessed ? 'appUnassessedResponse' : 'appResponseUnknown')}</p>
    <div class="impact"><h4>${text('userAction')}</h4><p>${unassessed ? text('appUnassessedAction') : local(item.action)}</p></div>
    ${state.level === 'public' || unassessed ? '' : `<h4>${text('dependencies')}</h4>${dependencyMap(item.dependencies,name(item))}
      ${state.level === 'expert' ? metrics(item.assessment) : ''}`}
    <details ${state.level === 'expert' && !unassessed ? 'open' : ''}>
      <summary>${text(unassessed ? 'appSources' : 'sources')}</summary>${sourceLinks(refs.length ? refs : item.sources)}
    </details>
  </article>`;
}

function applications() {
  const reviewed = data.applications.filter(item => item.crisis.relation !== 'unassessed')
    .sort((a,b) => crisisOrder.indexOf(a.crisis.relation) - crisisOrder.indexOf(b.crisis.relation));
  const unassessed = data.applications.filter(item => item.crisis.relation === 'unassessed');
  const deepLink = location.hash.split('/')[1];
  return `<div class="wrap page">${heading('applications','appCrisis')}
    <section aria-labelledby="app-review"><h2 class="section-title" id="app-review">${text('appReview')}</h2>
      <div class="catalog">${reviewed.map(crisisCard).join('')}</div></section>
    <details class="card unassessed-apps" ${unassessed.some(item => item.id === deepLink) ? 'open' : ''}>
      <summary>${text('appPending')} · ${unassessed.length}</summary>
      <div class="catalog">${unassessed.map(crisisCard).join('')}</div>
    </details>
  </div>`;
}

function timelineRows() {
  return data.events.filter(event => state.filter === 'all' || event.kind === state.filter).sort((a,b) =>
    (b.publishedAt ?? b.eventAt).localeCompare(a.publishedAt ?? a.eventAt)
  ).map(event => `<li id="item-${event.id}" class="card event kind-${escape(event.kind)} ${event.importance === 'lead' ? 'event-lead' : ''}" tabindex="-1">
    <div class="event-date"><strong class="axis-date">${time(event.publishedAt ?? event.eventAt)}</strong><span>${text('eventDate')}</span>${time(event.eventAt)}<span>${text('publicationDate')}</span>${time(event.publishedAt)}</div>
    <div>${status(type(event.kind), 'event-label kind-' + event.kind)}${event.importance === 'lead' ? `<span class="key-event">${text('keyEvent')}</span>` : ''}<h2>${local(event.title)}</h2><p>${local(event.body)}</p>${watchFinding(event)}
    <details><summary>${text('sources')}</summary>${sourceLinks(event.sources)}</details></div>
  </li>`).join('');
}

function timeline() {
  return `<div class="wrap page">${heading('timeline', 'timelineIntro')}
    <div class="filters" role="group" aria-label="${text('timeline')}">${filterKinds.map(kind =>
      `<button data-filter="${kind}" aria-pressed="${state.filter === kind}">${type(kind)}</button>`).join('')}</div>
    <ol class="timeline" id="timeline-rows">${timelineRows()}</ol>
  </div>`;
}

function learn() {
  const lessons = data.readingPaths[state.level];
  const index = lessonByLevel[state.level];
  const lesson = data.lessons.find(record => record.id === lessons[index]);
  const intro = { public:'publicLearning', advanced:'advancedLearning', expert:'expertLearning' };
  const path = data.learningPaths.find(path => path.lessons.includes(lesson.id));
  return `<div class="wrap page learning-page">${heading('learn',intro[state.level])}
    <div class="learning-layout">
      <nav class="card learning-outline" aria-label="${text('lessonOrder')}">
        <h2>${text('lessonOrder')}</h2><ol>${lessons.map((id,i) => {
          const entry = data.lessons.find(record => record.id === id);
          return `<li><button class="lesson-link" data-lesson-index="${i}" ${index === i ? 'aria-current="step"' : ''}>${local(entry.title)}</button></li>`;
        }).join('')}</ol>
      </nav>
      <section class="card active-lesson" aria-labelledby="lesson-title">
        <p class="lesson-context">${local(path.title)} · ${index + 1}/${lessons.length}</p>
        <h2 id="lesson-title" tabindex="-1">${local(lesson.title)}</h2>
        <div class="lesson-body"><div>
          ${state.level === 'expert' ? `<h3>${text('technical')}</h3><p>${detail(lesson)}</p>` :
            `<h3>${text('analogy')}</h3><p>${local(lesson.teaching.analogy)}</p>`}
          <h3>${text('exampleUse')}</h3><p>${local(lesson.teaching.example)}</p>
          ${state.level === 'advanced' ? `<h3>${text('technical')}</h3><p>${detail(lesson)}</p>` : ''}
          ${state.level === 'expert' ? sourceLinks(lesson.sources) : `<details><summary>${text('sources')}</summary>${sourceLinks(lesson.sources)}</details>`}
        </div><aside><ol class="diagram">${lesson.teaching.diagram.map(node => `<li>${local(node)}</li>`).join('')}</ol>
          <div class="impact"><h3>${text('takeaway')}</h3><p>${local(lesson.teaching.takeaway)}</p></div>
        </aside></div>
        <div class="wizard-actions">${index ? `<button class="plain" data-lesson-index="${index - 1}">${text('previousLesson')}</button>` : ''}
          ${index + 1 < lessons.length ? `<button class="button" data-lesson-index="${index + 1}">${text('nextLesson')}</button>` :
            `<a class="button" href="#dashboard">${text('finishLesson')}</a>`}
        </div>
      </section>
    </div>
  </div>`;
}

function evidence() {
  return `<div class="wrap page">${heading('evidence', 'methodIntro')}
    <div class="catalog method">
      <section class="card catalog-card"><h2>${text('proof')}</h2><p>${text('sourceNote')}</p><dl class="scale">
        ${evidenceScale.map((definition,i) => `<div><dt>E${i}</dt><dd>${escape(definition[state.lang === 'fr' ? 0 : 1])}</dd></div>`).join('')}
      </dl></section>
      <section class="card catalog-card"><h2>${text('severity')}</h2><p>${text('severityNote')}</p>
        <h2>${text('urgency')}</h2><p>${text('urgencyNote')}</p><ul class="status-list">${urgencyScale.map(key => `<li>${text(key)}</li>`).join('')}</ul></section>
    </div>
    <section class="card catalog-card stages-method"><h2>${text('response')}</h2><p>${text('stagesScope')}</p>
      <ul class="pills">${Object.keys(responseStages).map(key => `<li>${stageName(key)}</li>`).join('')}</ul></section>
    <section class="source-register" aria-labelledby="source-header"><h2 class="section-title" id="source-header">${text('sources')}</h2>
      <ul class="source-index">${data.sources.map(source => `<li class="card"><a href="${escape(source.url)}" target="_blank" rel="noopener noreferrer">${escape(source.title)}</a>
        <p>${escape(source.publisher)} · ${text(source.kind === 'roadmap' ? 'roadmap' : source.kind)}${source.publishedAt ? ' · ' + time(source.publishedAt) : ''}</p>
        <p class="small">${text('checked')} ${time(source.checkedAt)}</p></li>`).join('')}</ul>
    </section>
    <section aria-labelledby="history-header"><h2 class="section-title" id="history-header">${text('review')}</h2>
      <div class="catalog">${data.history.map(entry => `<article class="card catalog-card"><h3>${text(entry.kind)}</h3>
        <p class="small">${time(entry.at)} · ${text('rev')} ${entry.revision}</p><p>${local(entry.text)}</p>
        ${sourceLinks(entry.refs)}</article>`).join('')}</div>
    </section>
  </div>`;
}

function isomys() {
  const copy = isomysContent[state.lang];
  const paragraphs = items => items.map(item => `<p>${escape(item)}</p>`).join('');
  return `<div class="wrap page">
    <article class="isomys-page" aria-labelledby="isomys-title">
      <header class="page-heading"><h1 id="isomys-title">${escape(copy.title)}</h1></header>
      ${paragraphs(copy.intro)}
      <h2>${escape(copy.why)}</h2>
      ${paragraphs(copy.mission)}
      <p><strong>${escape(copy.belief)}</strong></p>
      <p class="isomys-signature" lang="en">Facts before fear. Evidence before action.</p>
      <p lang="en"><em>An Isomys Initiative.</em></p>
    </article>
  </div>`;
}

const renderers = { dashboard, exposure, networks, applications, timeline, learn, evidence, isomys };

function render() {
  shell();
  const page = currentPage();
  main.innerHTML = renderers[page]();
  if (page === 'exposure' && state.level !== 'public') refreshExposure();
}

function navigate() {
  if (location.hash === '#main') {
    main.focus();
    return;
  }
  if (currentPage() === 'timeline' && location.hash.includes('/')) state.filter = 'all';
  render();
  const anchor = location.hash.split('/').at(-1);
  const item = anchor ? document.getElementById('item-' + anchor) : null;
  (item ?? main).focus({preventScroll: true});
  if (item) item.scrollIntoView();
  else window.scrollTo(0, 0);
}

document.querySelector('#skip').addEventListener('click', event => {
  event.preventDefault();
  main.focus();
});

document.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button || !data) return;
  const { lang, level, filter } = button.dataset;
  if (lang || level) {
    if (lang) {
      state.lang = lang;
      const url = new URL(location.href);
      url.searchParams.set('lang', lang);
      history.replaceState(null, '', url);
    } else {
      state.level = level;
      state.component = 'all';
      if (button.hasAttribute('data-refine')) {
        wizard.services.forEach(id => { if (data.applications.some(app => app.id === id)) selection.add(id); });
      }
    }
    render();
    const attribute = lang ? 'lang' : 'level';
    document.querySelector(`button[data-${attribute}="${lang || level}"]`).focus({preventScroll: true});
  }
  if (button.dataset.wizard) {
    const action = button.dataset.wizard;
    if (action === 'restart') {
      wizardGroups.forEach(group => wizard[group].clear());
      wizard.step = 0;
    } else if (action === 'back') wizard.step--;
    else if (wizard[wizardGroups[wizard.step]].size) wizard.step++;
    render();
    document.querySelector('#wizard-title').focus();
  }
  if (button.dataset.lessonIndex !== undefined) {
    lessonByLevel[state.level] = Number(button.dataset.lessonIndex);
    render();
    document.querySelector('#lesson-title').focus();
  }
  if (filter) {
    state.filter = filter;
    document.querySelectorAll('button[data-filter]').forEach(control =>
      control.setAttribute('aria-pressed', String(control === button)));
    document.querySelector('#timeline-rows').innerHTML = timelineRows();
  }
  if (button.id === 'view-results') {
    const title = document.querySelector('#result-title');
    title.focus({preventScroll: true});
    title.scrollIntoView();
  }
  if (button.id === 'clear') {
    selection.clear();
    document.querySelectorAll('#exposure-form input:checked').forEach(input => { input.checked = false; });
    refreshExposure();
    document.querySelector('#exposure-form input').focus();
  }
});

document.addEventListener('change', event => {
  const input = event.target;
  if (input.id === 'component-filter') {
    state.component = input.value;
    render();
    document.querySelector('#component-filter').focus({preventScroll: true});
    return;
  }
  if (input.name?.startsWith('wizard-')) {
    const selected = wizard[input.name.slice(7)];
    if (input.checked) {
      if (input.value === 'noneUsed') selected.clear();
      else selected.delete('noneUsed');
      selected.add(input.value);
    } else selected.delete(input.value);
    main.querySelectorAll(`input[name="${input.name}"]`).forEach(control => {
      control.checked = selected.has(control.value);
    });
    main.querySelector('[data-wizard="next"]').disabled = !selected.size;
    return;
  }
  if (input.name !== 'exposure') return;
  if (input.checked) selection.add(input.value);
  else selection.delete(input.value);
  refreshExposure();
});

document.addEventListener('load', event => {
  const logo = event.target;
  if (!logo.matches?.('.network-logo')) return;
  logo.hidden = false;
  logo.previousElementSibling.hidden = true;
}, true);

window.addEventListener('hashchange', () => { if (data) navigate(); });

try {
  const response = await fetch(new URL('./data/cipherweather.json', import.meta.url));
  if (!response.ok) throw new Error('Data response failed');
  data = await response.json();
  entities = new Map([...data.layers, ...data.networks, ...data.applications, ...data.assets].map(item => [item.id, item]));
  sources = new Map(data.sources.map(source => [source.id, source]));
  if (location.hash.includes('/')) navigate();
  else render();
} catch (error) {
  console.error(error);
  document.documentElement.lang = state.lang;
  main.innerHTML = `<p class="wrap loading" role="alert">${text('dataUnavailable')}</p>`;
}
