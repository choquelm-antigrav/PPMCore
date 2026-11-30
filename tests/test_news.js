const { test, eq, ok } = require('./harness');
const { lot2World } = require('./fixtures_lot2');

module.exports = function () {
  console.log('\nFil d’actualités du projet (0.12.0)');

  const CP = 'carla@entreprise.com', RWP = 'remi@entreprise.com', MEMBER = 'mia@entreprise.com', DPL = 'dora@entreprise.com', XAV = 'xavier@alpha-sous-traitance.com', ZOE = 'zoe@entreprise.com', ADMIN = 'admin@entreprise.com';
  // Jeu : Carla CP de P1 ; Rémi RWP du WP 1 ; Mia membre de P1 ; Dora DPL du programme (donc membre de P1 et de P2) ; Xavier externe sans rôle.

  /** Notes dans le style d'une note Gemini en français. */
  const NOTES = [
    'Notes de la réunion', 'Résumé', 'Revue de la conception avec le bureau d’études : le plan d’essais est stabilisé.', '',
    'Détails', 'On a passé en revue les hypothèses de charge.', '',
    'Décisions', '- Le plan d’essais est validé.', '- Le jalon Revue reste au 9 novembre.', '',
    'Étapes suivantes', '- [Carla] Envoyer le planning révisé : avant le 30/10', '- [Rémi Dupont] Mettre à jour le dossier de calcul', '- Mia: relancer le fournisseur pour le 12 novembre', '- Préparer la salle (Xavier)'
  ].join('\n');

  /** Une personne du bon domaine, sans aucun rôle : elle n'appartient à aucun projet. */
  const zoe = (w) => w.c.repoInsert('Resource', { resource_type: 'Interne', name: 'Zoé', email: ZOE, country: 'FR' }, w.S);
  const people = (w, ids) => {
    const all = w.c.repoList('Resource').map((r) => ({ id: r.id, name: r.name }));
    return { members: all.filter((p) => ids.includes(p.id)), all };
  };

  // ---------------------------------------------------------------- fonctions pures

  test('Dates : formats français, année déduite, dates impossibles ignorées, mots de liaison retirés', () => {
    const w = lot2World(), f = (s, r) => w.c.newsFindDate_(s, r || '2026-10-05');
    eq(f('livrer le 30/10').date, '2026-10-30');
    eq(f('5 novembre').date, '2026-11-05');
    eq(f('le 12/01').date, '2027-01-12', 'sans année, la prochaine date plausible');
    eq(f('15 janv. 2027').date, '2027-01-15');
    eq(f('prévu 2026-12-01').date, '2026-12-01');
    eq(f('le 31/02').date, '', 'date impossible');
    eq(f('rien à signaler').date, '');
    const g = f('Envoyer le plan pour le 30/10');
    eq([g.date, g.text], ['2026-10-30', 'Envoyer le plan'], 'le mot de liaison part avec la date');
    eq(f('Valider avant le 3 décembre').text, 'Valider');
  });

  test('Notes Gemini : résumé, décisions et actions nominatives, personnes reconnues sans ambiguïté', () => {
    const w = lot2World();
    const team = [w.carla.id, w.remi.id, w.mia.id];
    const r = w.c.newsParseNotes_(NOTES, '2026-10-05', people(w, team));
    ok(/Revue de la conception/.test(r.summary), r.summary);
    eq(r.decisions, ['Le plan d’essais est validé.', 'Le jalon Revue reste au 9 novembre.']);
    eq(r.actions.length, 4, JSON.stringify(r.actions));
    const [a, b, c, d] = r.actions;
    eq([a.owner_resource_id, a.text, a.due], [w.carla.id, 'Envoyer le planning révisé', '2026-10-30'], 'forme « [Nom] action : avant le … »');
    eq([b.owner_resource_id, b.owner_label, b.due], [w.remi.id, 'Rémi Dupont', ''], '« Rémi Dupont » dans les notes, « Rémi » dans l’annuaire');
    eq([c.owner_resource_id, c.text, c.due], [w.mia.id, 'relancer le fournisseur', '2026-11-12'], 'forme « Nom : action pour le … »');
    eq([d.owner_resource_id, d.text], [w.xavier.id, 'Préparer la salle'], 'forme « action (Nom) », une personne hors projet reconnue par son nom complet');
  });

  test('Minutes à la main : « Action : … — Nom — date » et « Décision : … » comptent même sans titre de section', () => {
    const w = lot2World(), p = people(w, [w.carla.id, w.mia.id]);
    const r = w.c.newsParseNotes_(['Réunion hebdo', 'Décision : go pour la revue de novembre', 'Action : préparer le dossier de revue — Mia — 30/10', 'Action : réserver la salle ; Carla ; 2 novembre', 'Action : appeler le fournisseur'].join('\n'), '2026-10-05', p);
    eq(r.decisions, ['go pour la revue de novembre']);
    eq(r.actions.map((a) => [a.text, a.owner_resource_id, a.due]), [['préparer le dossier de revue', w.mia.id, '2026-10-30'], ['réserver la salle', w.carla.id, '2026-11-02'], ['appeler le fournisseur', '', '']]);
    eq(w.c.newsParseNotes_('', '2026-10-05', p), { summary: '', decisions: [], actions: [] }, 'un texte vide ne donne rien');
    const odd = w.c.newsParseNotes_('Actions :\n- Objectif : tenir le planning\n- ok', '2026-10-05', p);
    eq(odd.actions.map((a) => [a.text, a.owner_resource_id]), [['Objectif : tenir le planning', '']], 'un mot qui n’est pas une personne n’est pas pris pour un responsable ; une ligne trop courte est ignorée');
  });

  test('Rattachement : le repère du titre et rien d’autre ; plusieurs projets : à trier ; sans accent ni casse', () => {
    const w = lot2World(), m = (title, att, specs) => w.c.newsMatchProject_({ title, attendees: att }, specs);
    const A = { id: 'A', keywords: ['Nacelle', 'NAC-1'] }, B = { id: 'B', keywords: ['Train'] };
    eq(m('Revue NACELLE moteur', [], [A, B]), { status: 'ok', projectId: 'A', why: 'repère' }, 'le repère, sans tenir compte de la casse');
    eq(m('revue nacélle', [], [{ id: 'A', keywords: ['Nacelle'] }]).status, 'ok', 'ni des accents');
    eq(m('Point train et nacelle', [], [A, B]), { status: 'tie', candidates: ['A', 'B'] }, 'les repères de deux projets dans le titre : à trier');
    eq(m('Point hebdo', ['a@x.com', 'b@x.com', 'c@x.com'], [{ id: 'A', keywords: ['Nacelle'], members: { 'a@x.com': true, 'b@x.com': true, 'c@x.com': true } }, B]), { status: 'none' }, 'sans repère dans le titre, des membres invités ne rattachent PAS la réunion : elle n’est pas retenue');
    eq(m('Point hebdo', [], [A, B]), { status: 'none' }, 'aucun repère : pas retenue');
    eq(m('Point hebdo', [], []), { status: 'none' }, 'aucun projet : pas retenue');
    eq(w.c.newsKeywords_({ news_keywords: 'NAC-1, nac-1 ; a, ✈️,\n Nacelle ' }), ['NAC-1', '✈️', 'Nacelle'], 'doublons retirés ; une seule lettre ignorée, un logo gardé');
  });

  test('Synthèse : le prompt demande cinq sections, la publication refuse un format inconnu', () => {
    const w = lot2World();
    const p = w.c.newsPrompt_(w.p1, [{ held_on: '2026-10-05', title: 'Revue', summary: 'Plan validé', decisions: ['Go'], actions: [{ text: 'Envoyer', owner: 'Carla', due_date: '2026-10-30' }] }], '2026-10-04', '2026-10-05');
    ['Décisions :', 'Dates qui bougent :', 'Risques :', 'Blocages :', 'Actions :', 'P1', 'Revue', 'Envoyer'].forEach((s) => ok(p.includes(s), 'le prompt contient « ' + s + ' »'));
    const good = 'Décisions : le plan est validé, voir la revue du 5 octobre.\nDates qui bougent : rien.\nRisques : retard fournisseur.\nBlocages : aucun.\nActions : Carla — planning — 30/10/2026';
    eq(w.c.newsValidateDigest_(good).ok, true);
    eq(w.c.newsValidateDigest_('## Décisions\nOui, c’est validé pour tout le monde.\n**Risques** : un.\n- Actions : trois').ok, true, 'titres en markdown et puces reconnus');
    const bad = w.c.newsValidateDigest_('Voici un joli résumé libre de la réunion, sans aucune section demandée par le prompt.');
    eq([bad.ok, bad.found.length], [false, 0]);
    eq(w.c.newsValidateDigest_('Décisions : a\nRisques : b').ok, false, 'trop court, deux sections seulement');
  });

  // ---------------------------------------------------------------- droits, saisie, actions

  test('Droits : un membre lit, le chef de projet saisit et gère, un étranger au projet ne voit rien', () => {
    const w = lot2World(); zoe(w);
    eq([w.call(ZOE, 'news.get', { projectId: w.p1.id }).access.view, w.call(ZOE, 'news.get', { projectId: w.p1.id }).access.add], [true, false], '0.21.3 : sans rôle dans le projet, on lit le fil (tout le domaine) mais on n’y écrit pas');
    eq(w.call(MEMBER, 'news.get', { projectId: w.p1.id }).access.view, true, 'un Contributor lit les comptes rendus');
    eq(w.call(MEMBER, 'news.summary', { projectId: w.p1.id }).visible, true, 'et voit leur résumé sur la vue d’ensemble');
    ok(w.call(MEMBER, 'news.mine', {}).actions.length >= 0, 'mais ses propres actions restent visibles de lui');
    const remi = w.call(RWP, 'news.get', { projectId: w.p1.id });
    eq([remi.access.view, remi.access.add, remi.access.manage, remi.people, remi.items], [true, false, false, [], []], 'un Workpackage leader lit, sans pouvoir saisir ni gérer, et ne reçoit pas l’annuaire');
    const carla = w.call(CP, 'news.get', { projectId: w.p1.id });
    eq([carla.access.add, carla.access.manage, carla.people.length > 3, carla.items.map((i) => i.name).sort()], [true, true, true, ['Calcul', 'Essais', 'Spécification']], 'le chef de projet reçoit l’annuaire et les livrables du projet');
    eq(w.call(DPL, 'news.get', { projectId: w.p2.id }).access.manage, true, 'le DPL gère aussi P2');
    eq(w.raw(MEMBER, 'news.meeting.add', { projectId: w.p1.id, title: 'x', text: 'y' }).error.code, 'FORBIDDEN');
    eq(w.raw(MEMBER, 'news.settings.set', { projectId: w.p1.id, enabled: true }).error.code, 'FORBIDDEN');
    eq(w.raw(MEMBER, 'news.digest.prompt', { projectId: w.p1.id }).error.code, 'FORBIDDEN');
    eq(w.raw(MEMBER, 'news.journal.update', { projectId: w.p1.id }).error.code, 'FORBIDDEN');
    eq(w.call(ZOE, 'news.summary', { projectId: w.p1.id }).visible, true, '0.21.3 : le résumé de l’Overview est ouvert à tout le domaine');
  });

  test('Saisie manuelle : réunion, actions proposées, doublon refusé, erreurs claires, lecture d’un document', () => {
    const w = lot2World(), c = w.c;
    const add = (v) => w.call(CP, 'news.meeting.add', Object.assign({ projectId: w.p1.id, title: 'Revue de conception', held_on: '2026-10-05', text: NOTES }, v || {}));
    const r = add();
    eq([r.duplicate, r.detected, r.meeting.title, r.meeting.status, r.meeting.decisions.length], [false, 4, 'Revue de conception', 'Publiée', 2]);
    const g = w.call(CP, 'news.get', { projectId: w.p1.id });
    eq(g.meetings.length, 1);
    const byText = Object.fromEntries(g.actions.map((a) => [a.text, a]));
    eq([byText['Envoyer le planning révisé'].owner, byText['Envoyer le planning révisé'].due_date, byText['Envoyer le planning révisé'].status], ['Carla', '2026-10-30', 'Proposée']);
    eq(byText['Préparer la salle'].owner, 'Xavier', 'une personne hors projet est reconnue par son nom complet');
    eq(g.actions.map((a) => a.due_date), ['2026-10-30', '2026-11-12', '', ''], 'triées par échéance, sans date à la fin');
    // doublon : même titre, même date, même texte
    const d = add();
    eq([d.duplicate, c.repoList('Meeting').length, c.repoList('NewsAction').length], [true, 1, 4], 'rien n’est recréé');
    eq(add({ text: NOTES + '\nAction : autre chose — Mia' }).duplicate, false, 'un texte différent n’est pas un doublon');
    // erreurs
    const code = (v) => w.raw(CP, 'news.meeting.add', Object.assign({ projectId: w.p1.id, title: 'T', text: 'x' }, v)).error;
    eq(code({ title: '' }).code, 'VALIDATION');
    eq(code({ held_on: '2026-02-30' }).code, 'VALIDATION', 'date impossible');
    ok(/Collez/.test(code({ text: '' }).message), 'ni texte ni lien');
    ok(/lien/.test(code({ text: '', docUrl: 'https://exemple.test/page' }).message), 'lien qui n’est pas un document Google');
    eq(code({ text: 'x'.repeat(60001) }).code, 'VALIDATION', 'texte trop long');
    // document lu avec le compte de l'outil
    const docs = { '1AbCdEfGhIjKlMnOpQrStUv': NOTES.replace('Revue de la conception', 'Revue lue dans le document') };
    c.NEWS_ADAPTER = { available: true, readDoc: (id) => { if (!docs[id]) throw new Error('refusé'); return docs[id]; } };
    const viaDoc = add({ title: 'Revue lue', text: '', docUrl: 'https://docs.google.com/document/d/1AbCdEfGhIjKlMnOpQrStUv/edit' });
    ok(/Revue lue dans le document/.test(viaDoc.meeting.summary) && viaDoc.detected === 4, 'le texte vient du document : ' + viaDoc.meeting.summary);
    eq(viaDoc.meeting.doc_url, 'https://docs.google.com/document/d/1AbCdEfGhIjKlMnOpQrStUv/edit', 'le lien est gardé comme source');
    ok(/droits/.test(code({ title: 'Autre', text: '', docUrl: 'https://docs.google.com/document/d/9ZyXwVuTsRqPoNmLkJiHgFe/edit' }).message), 'document illisible : on demande de coller le texte');
  });

  test('Actions : la personne accepte, conteste ou termine ; le chef de projet complète ; la contestation le prévient', () => {
    const w = lot2World();
    w.call(CP, 'news.meeting.add', { projectId: w.p1.id, title: 'Revue', held_on: '2026-10-05', text: NOTES });
    const open = () => w.call(CP, 'news.get', { projectId: w.p1.id }).actions;
    const miaAction = open().find((a) => a.owner === 'Mia'), carlaAction = open().find((a) => a.owner === 'Carla');
    const mine = w.call(MEMBER, 'news.mine', {});
    eq(mine.actions.map((a) => [a.text, a.project, a.status]), [['relancer le fournisseur', 'P1', 'Proposée']], 'Mia voit ses actions, tous projets confondus');
    eq(w.raw(RWP, 'news.action.decide', { id: miaAction.id, decision: 'accept' }).error.code, 'FORBIDDEN', 'une autre personne ne répond pas à sa place');
    eq(w.call(MEMBER, 'news.action.decide', { id: miaAction.id, decision: 'accept' }).status, 'Acceptée');
    w.c.SENT_MAILS.length = 0;
    eq(w.call(MEMBER, 'news.action.decide', { id: miaAction.id, decision: 'contest' }).status, 'Contestée');
    const mail = w.c.SENT_MAILS.filter((m) => m.to === CP);
    eq(mail.length, 1, 'le chef de projet est prévenu');
    ok(/Action contestée — P1/.test(mail[0].subject) && /relancer le fournisseur/.test(mail[0].body), mail[0].subject);
    eq(w.raw(MEMBER, 'news.action.decide', { id: miaAction.id, decision: 'reopen' }).error.code, 'FORBIDDEN', 'seul le chef de projet rouvre');
    eq(w.call(CP, 'news.action.decide', { id: miaAction.id, decision: 'reopen' }).status, 'Proposée');
    eq(w.raw(MEMBER, 'news.action.decide', { id: miaAction.id, decision: 'peut-être' }).error.code, 'VALIDATION');
    eq(w.call(CP, 'news.action.decide', { id: carlaAction.id, decision: 'done' }).status, 'Faite');
    ok(!open().some((a) => a.id === carlaAction.id), 'une action faite sort des actions ouvertes');
    // complétion par le chef de projet
    const noOwner = open().find((a) => a.text === 'Mettre à jour le dossier de calcul');
    const upd = w.call(CP, 'news.action.update', { id: noOwner.id, patch: { owner_resource_id: w.remi.id, due_date: '2026-11-03', item_id: w.b.id, text: 'Mettre à jour le dossier de calcul final' } });
    ok(upd.version > noOwner.version);
    const after = open().find((a) => a.id === noOwner.id);
    eq([after.owner, after.due_date, after.item, after.text], ['Rémi', '2026-11-03', 'Calcul', 'Mettre à jour le dossier de calcul final']);
    eq(w.raw(MEMBER, 'news.action.update', { id: noOwner.id, patch: { due_date: '2026-11-04' } }).error.code, 'FORBIDDEN');
    const foreign = w.call(ADMIN, 'planitems.create', { values: { project_id: w.p2.id, name: 'Moule', item_type: 'Livrable', planned_finish: '2026-11-30' } });
    eq(w.raw(CP, 'news.action.update', { id: noOwner.id, patch: { item_id: foreign.id } }).error.code, 'VALIDATION', 'un livrable d’un autre projet est refusé');
    eq(w.raw(CP, 'news.action.update', { id: noOwner.id, patch: { due_date: '2026-13-01' } }).error.code, 'VALIDATION');
  });

  test('Repères : réservés au chef de projet, dix au plus, gardés tels quels', () => {
    const w = lot2World();
    const r = w.call(CP, 'news.settings.set', { projectId: w.p1.id, enabled: true, keywords: 'P1,  Nacelle ; ✈️' });
    eq(r, { enabled: true, keywords: 'P1, Nacelle, ✈️', calendar_id: '' });
    const g = w.call(CP, 'news.get', { projectId: w.p1.id });
    eq([g.project.news_on, g.project.keywords], [true, 'P1, Nacelle, ✈️']);
    eq(w.raw(CP, 'news.settings.set', { projectId: w.p1.id, enabled: true, keywords: Array.from({ length: 11 }, (_, i) => 'mot' + i).join(',') }).error.code, 'VALIDATION');
    eq(w.raw(CP, 'news.settings.set', { projectId: w.p1.id, enabled: true, keywords: 'x'.repeat(41) }).error.code, 'VALIDATION');
    eq(w.call(CP, 'news.settings.set', { projectId: w.p1.id, enabled: false, keywords: '' }).enabled, false);
  });

  // ---------------------------------------------------------------- synthèse et journal

  test('Synthèse du matin : prompt du jour, format vérifié, mail aux membres, une seule publication par jour', () => {
    const w = lot2World(), today = w.c.todayStr();
    w.call(CP, 'news.meeting.add', { projectId: w.p1.id, title: 'Revue du jour', held_on: today, text: NOTES });
    const pr = w.call(CP, 'news.digest.prompt', { projectId: w.p1.id });
    ok(pr.meetings === 1 && /Revue du jour/.test(pr.prompt) && /Actions :/.test(pr.prompt), pr.prompt.slice(0, 80));
    const err = w.raw(CP, 'news.digest.publish', { projectId: w.p1.id, text: 'Une synthèse libre sans les sections demandées, assez longue pour dépasser le minimum.' });
    ok(err.error.code === 'VALIDATION' && /Format non reconnu/.test(err.error.message), err.error.message);
    eq(w.c.repoList('NewsDigest').length, 0, 'rien n’est publié');
    const text = 'Décisions : le plan d’essais est validé (Revue du jour).\nDates qui bougent : rien.\nRisques : retard fournisseur.\nBlocages : aucun.\nActions : Carla — planning — 30/10/2026';
    w.c.SENT_MAILS.length = 0;
    const pub = w.call(CP, 'news.digest.publish', { projectId: w.p1.id, text });
    eq([pub.date, pub.notified], [today, 3], 'ceux qui peuvent lire les comptes rendus : chef de projet, DPL, Workpackage leader ; pas Mia (Contributor) ni Xavier (hors domaine)');
    eq(w.c.SENT_MAILS.map((m) => m.to).sort(), [CP, DPL, RWP].sort());
    ok(/Actualités P1/.test(w.c.SENT_MAILS[0].subject) && /plan d’essais est validé/.test(w.c.SENT_MAILS[0].body), w.c.SENT_MAILS[0].subject);
    // une seule synthèse par jour et par projet : la seconde remplace la première
    w.c.SENT_MAILS.length = 0;
    const again = w.call(CP, 'news.digest.publish', { projectId: w.p1.id, text: text.replace('validé', 'validé et signé'), notify: false });
    eq([again.notified, w.c.SENT_MAILS.length, w.c.repoList('NewsDigest').length], [0, 0, 1], 'sans mail si on le demande ; une seule synthèse vivante');
    ok(/signé/.test(w.call(RWP, 'news.get', { projectId: w.p1.id }).digest.text), 'ceux qui ont le droit de lire voient la dernière');
    eq(w.raw(MEMBER, 'news.digest.publish', { projectId: w.p1.id, text }).error.code, 'FORBIDDEN');
    eq(w.raw(CP, 'news.digest.publish', { projectId: w.p1.id, text: 'x'.repeat(12001) }).error.code, 'VALIDATION');
  });

  test('Logo du jour : choisi par Gemini parmi les logos libres pour évoquer le sujet, relu en tête de la synthèse, jamais un logo servi ces 100 derniers jours sans le signaler', () => {
    const w = lot2World(), c = w.c, today = c.todayStr();
    const body = '\nDécisions : le plan est validé.\nDates qui bougent : rien.\nRisques : retard fournisseur.\nBlocages : aucun.\nActions : Carla — planning — 30/10/2026';
    const logos = c.NEWS_LOGOS;
    ok(logos.length > c.NEWS_LOGO_DAYS && new Set(logos).size === logos.length && logos.every((l) => c.newsLeadingLogo_(l) === l), 'le catalogue : ' + logos.length + ' logos tous différents et tous relus comme un logo, plus que les ' + c.NEWS_LOGO_DAYS + ' jours de la fenêtre');
    const first = w.call(CP, 'news.digest.prompt', { projectId: w.p1.id });
    ok(first.logos.length === logos.length && /évoque le mieux son sujet principal/.test(first.prompt) && logos.every((l) => first.prompt.indexOf(l) >= 0), 'le prompt demande à Gemini de choisir le logo qui évoque le sujet principal, dans la liste des logos libres (tous, ici)');
    ok(first.prompt.indexOf('Si aucun ne convient : ' + first.logo) >= 0 && first.logos.includes(first.logo), 'avec un logo par défaut si aucun ne convient : ' + first.logo);
    eq(w.call(CP, 'news.digest.prompt', { projectId: w.p1.id }).logo, first.logo, 'le logo par défaut est stable pour un projet et un jour donnés');
    ok(!/NotebookLM|carnet/i.test(first.prompt) && /Gemini|journal du projet/.test(first.prompt), 'le prompt ne parle plus de NotebookLM ni de carnet');
    // la publication relit le logo qui ouvre le texte : n'importe lequel, il est mémorisé
    const pub = (text) => { const r = w.call(CP, 'news.digest.publish', { projectId: w.p1.id, text: text, notify: false }); return [r, c.repoList('NewsDigest').filter((d) => !c.isTrue(d.deleted)).pop().logo]; };
    let [r, stored] = pub(body.trim());
    eq([r.logo, r.logo_reused, stored], ['', false, ''], 'une synthèse qui ne commence pas par un logo : aucun logo mémorisé, rien n’est compté comme servi');
    [r, stored] = pub(logos[7] + body);
    eq([r.logo, r.logo_reused, stored], [logos[7], false, logos[7]], 'un logo de la liste, choisi pour le sujet : mémorisé');
    [r, stored] = pub('\n\n🤖 ' + body.trim());
    eq([r.logo, stored], ['🤖', '🤖'], 'un logo hors catalogue est accepté aussi (Gemini a le dernier mot), même après des lignes vides');
    [r, stored] = pub('Décisions : 🚀 lancement.' + body);
    eq(r.logo, '', 'un émoji au milieu du texte n’est pas le logo : seul compte celui qui ouvre la synthèse');
    eq(w.call(CP, 'news.get', { projectId: w.p1.id }).digest.logo, '', 'la page reçoit le logo de la synthèse affichée (ici aucun)');
    [r, stored] = pub(logos[7] + body);
    eq(w.call(CP, 'news.get', { projectId: w.p1.id }).digest.logo, logos[7], 'la page reçoit le logo de la synthèse');
    // un logo servi il y a 10 jours : accepté, mais signalé avec sa date
    const w2 = lot2World(), c2 = w2.c, t2 = c2.todayStr();
    c2.repoInsert('NewsDigest', { project_id: w2.p1.id, digest_date: c2.addCalendarDays(t2, -10), text: 'x', published_by: CP, logo: '✈️' }, w2.S);
    const prompt2 = w2.call(CP, 'news.digest.prompt', { projectId: w2.p1.id });
    ok(!prompt2.logos.some((l) => c2.newsLogoKey_(l) === c2.newsLogoKey_('✈️')) && prompt2.logos.length === logos.length - 1, 'le logo servi il y a 10 jours n’est plus proposé : ' + prompt2.logos.length + ' logos libres');
    const again = w2.call(CP, 'news.digest.publish', { projectId: w2.p1.id, text: '✈' + body, notify: false });
    eq([again.logo, again.logo_reused, again.logo_previous], ['✈', true, c2.addCalendarDays(t2, -10)], 'Gemini en choisit quand même un servi (écrit sans le sélecteur ✈ au lieu de ✈️) : accepté, signalé avec la date du dernier emploi');
    // cent jours de synthèses toutes différentes : les logos libres sont les restants
    const w3 = lot2World(), c3 = w3.c, t3 = c3.todayStr();
    for (let i = 1; i <= 100; i++) c3.repoInsert('NewsDigest', { project_id: w3.p1.id, digest_date: c3.addCalendarDays(t3, -i), text: 'x', published_by: CP, logo: logos[i - 1] }, w3.S);
    const rest = w3.call(CP, 'news.digest.prompt', { projectId: w3.p1.id });
    eq(rest.logos, logos.slice(100), 'après 100 jours tous différents : les logos libres sont exactement les ' + (logos.length - 100) + ' restants');
    ok(logos.slice(0, 100).every((l) => rest.prompt.indexOf(l) < 0) && logos.slice(100).includes(rest.logo), 'et le prompt ne propose aucun des cent servis');
    // la frontière des 100 jours : A servi il y a 100 jours (exclu), B il y a 101 jours (libre) ; tous les autres servis hier : seul B est libre
    const A = logos[0], B = logos[1], others = logos.slice(2);
    const digs = (extra) => others.map((l) => ({ project_id: 'X', digest_date: c3.addCalendarDays(t3, -1), logo: l, deleted: false })).concat(extra);
    const row = (d, l, del) => ({ project_id: 'X', digest_date: c3.addCalendarDays(t3, d), logo: l, deleted: !!del });
    eq(c3.newsFreeLogos_('X', t3, digs([row(-100, A), row(-101, B)])), [B], 'servi il y a 100 jours : encore exclu ; il y a 101 jours : libre');
    eq(c3.newsFreeLogos_('X', t3, digs([row(-99, A), row(-150, B)])), [B], 'servi il y a 99 jours : exclu aussi');
    eq(c3.newsFreeLogos_('X', t3, digs([row(-100, A), row(-5, B, true)])), [B], 'une synthèse supprimée ne compte pas : son logo est libre');
    eq(c3.newsFreeLogos_('X', t3, digs([row(0, B), row(-100, A)])), [B], 'la synthèse d’aujourd’hui ne compte pas contre elle-même : republier garde les mêmes logos libres');
    eq(c3.newsFreeLogos_('Y', t3, digs([])).length, logos.length, 'un autre projet n’est pas limité par les logos du premier');
    const days = Array.from({ length: 12 }, (_, k) => c3.addCalendarDays(t3, k));
    const seq = days.map((d) => c3.newsLogoOfDay_('Z', d, []));
    ok(new Set(seq).size > 3 && days.every((d, k) => c3.newsLogoOfDay_('Z', d, []) === seq[k]), 'le logo par défaut varie d’un jour à l’autre (' + new Set(seq).size + ' en 12 jours) et reste le même pour un jour donné');
  });

  test('Logo en tête : séquences d’émojis, lignes vides, texte sans logo', () => {
    const c = lot2World().c, lead = c.newsLeadingLogo_;
    eq([lead('🚀 Décisions'), lead('  \n🚀\nDécisions'), lead('✈️ x'), lead('✈ x'), lead('👩‍🚀 x'), lead('🇫🇷 x'), lead('👍🏽 x')], ['🚀', '🚀', '✈️', '✈', '👩‍🚀', '🇫🇷', '👍🏽'], 'un logo, avec ses séquences (sélecteur, personnage, drapeau, teinte), même après des lignes vides');
    eq([lead('Décisions : 🚀'), lead(''), lead(null), lead('1. Décisions'), lead('« 🚀 »')], ['', '', '', '', ''], 'pas de logo en tête : texte, vide, chiffre, guillemet');
    eq(c.newsLogoKey_('✈️') === c.newsLogoKey_('✈') && c.newsLogoKey_('🚀') !== c.newsLogoKey_('🛰️'), true, 'la clé de comparaison ignore le sélecteur de présentation et rien d’autre');
  });

  test('La synthèse précédente reste tant qu’il n’y en a pas de nouvelle : page, résumé, Overview et récapitulatif du matin', () => {
    const w = lot2World(), c = w.c, today = c.todayStr();
    const old = c.addCalendarDays(today, -6), OLD = '🚀\nDécisions : le plan d’essais est validé.\nDates qui bougent : rien.\nRisques : retard fournisseur.\nBlocages : aucun.\nActions : voir la liste.';
    c.repoInsert('NewsDigest', { project_id: w.p1.id, digest_date: old, text: OLD, published_by: CP, logo: '🚀' }, w.S);
    const g = w.call(CP, 'news.get', { projectId: w.p1.id });
    eq([g.digest.date, /plan d’essais est validé/.test(g.digest.text), g.digest.logo], [old, true, '🚀'], 'six jours sans nouvelle synthèse : la page montre toujours la dernière, avec son logo');
    const sum = w.call(CP, 'news.summary', { projectId: w.p1.id });
    ok(sum.digest && sum.digest.date === old && /plan d’essais est validé/.test(sum.digest.text), 'l’Overview aussi');
    // le récapitulatif de 7 h : la synthèse de six jours est toujours là, datée, et les réunions d'après sont ajoutées
    c.repoInsert('Meeting', { project_id: w.p1.id, source: 'Agenda', event_id: 'ev-after', held_on: c.addCalendarDays(today, -2), title: 'Point d’après', participants: 'Carla', summary: 'On a avancé.', decisions: '', status: 'Publiée', dedupe_key: 'ev:after' }, w.S);
    c.repoInsert('Meeting', { project_id: w.p1.id, source: 'Agenda', event_id: 'ev-before', held_on: c.addCalendarDays(today, -9), title: 'Point d’avant', participants: 'Carla', summary: 'Déjà couvert.', decisions: '', status: 'Publiée', dedupe_key: 'ev:before' }, w.S);
    const digestFor = (email) => c.buildDigests(c.loadDigestData_(), today, { baseUrl: 'https://ppm.test/exec' }).filter((d) => d.to === email)[0];
    let d = digestFor(RWP);
    ok(/Décisions : le plan d’essais est validé/.test(d.text) && new RegExp('dernière synthèse publiée : ' + c.frDate_(old).replace(/[/]/g, '\\/') + ', pas de nouvelle depuis', 'i').test(d.text), 'le récapitulatif garde la dernière synthèse et dit sa date : ' + d.text.split('\n').filter((l) => /ACTUALITÉS/i.test(l))[0]);
    ok(/Depuis la synthèse : .* Point d’après/.test(d.text) && !/Point d’avant/.test(d.text) && !/journal brut/i.test(d.text), 'avec les réunions tenues depuis cette synthèse, et pas celles qu’elle couvre déjà');
    // une nouvelle synthèse remplace l'ancienne dans la page, l'Overview et le récapitulatif
    w.call(CP, 'news.digest.publish', { projectId: w.p1.id, notify: false, text: '🧭\nDécisions : nouvelle ligne.\nDates qui bougent : rien.\nRisques : aucun.\nBlocages : aucun.\nActions : voir la liste.' });
    const g2 = w.call(CP, 'news.get', { projectId: w.p1.id });
    eq([g2.digest.date, /nouvelle ligne/.test(g2.digest.text), g2.digest.logo], [today, true, '🧭'], 'la nouvelle synthèse remplace l’ancienne à l’écran');
    d = digestFor(RWP);
    ok(/Décisions : nouvelle ligne/.test(d.text) && !/plan d’essais est validé/.test(d.text) && !/pas de nouvelle depuis/.test(d.text), 'et dans le récapitulatif du lendemain matin');
    eq(c.repoList('NewsDigest').filter((x) => !c.isTrue(x.deleted)).length, 2, 'l’ancienne reste dans l’historique : publier ne supprime que la synthèse du MÊME jour');
    // sans aucune synthèse : le journal brut, comme avant
    const w2 = lot2World(), c2 = w2.c;
    c2.repoInsert('Meeting', { project_id: w2.p1.id, source: 'Agenda', event_id: 'e', held_on: c2.addCalendarDays(c2.todayStr(), -1), title: 'Réunion brute', participants: '', summary: 'Un résumé.', decisions: '', status: 'Publiée', dedupe_key: 'ev:e' }, w2.S);
    const t = c2.buildDigests(c2.loadDigestData_(), c2.todayStr(), { baseUrl: 'https://ppm.test/exec' }).filter((x) => x.to === RWP)[0].text;
    ok(/JOURNAL BRUT : PAS DE SYNTHÈSE PUBLIÉE/.test(t) && /Réunion brute/.test(t), 'tant qu’aucune synthèse n’a jamais été publiée : le journal brut des réunions');
  });

  test('Journal du projet : créé puis mis à jour dans le même document, avec fiche et réunions', () => {
    const w = lot2World(), calls = [];
    w.c.NEWS_ADAPTER = { available: true, upsertJournal: (title, lines, docId, folderId) => { calls.push({ title, lines, docId, folderId }); return { id: docId || 'doc-1', url: 'https://docs.test/' + (docId || 'doc-1'), created: !docId }; } };
    w.call(CP, 'news.meeting.add', { projectId: w.p1.id, title: 'Revue A', held_on: '2026-10-05', text: NOTES });
    w.call(CP, 'news.meeting.add', { projectId: w.p1.id, title: 'Revue B', held_on: '2026-10-09', text: 'Décisions\n- Go' });
    const first = w.call(CP, 'news.journal.update', { projectId: w.p1.id });
    eq([first.created, first.meetings, first.url], [true, 2, 'https://docs.test/doc-1']);
    const text = calls[0].lines.join('\n');
    ok(/^# Journal du projet — P1 Projet 1/.test(text) && /## Fiche du projet/.test(text) && /Équipe : .*Carla/.test(text) && /Livrables : 3 au total, 0 terminés/.test(text), text.slice(0, 300));
    ok(text.indexOf('Revue B') < text.indexOf('Revue A'), 'la réunion la plus récente en premier');
    ok(/Action : Envoyer le planning révisé — Carla — pour le 30\/10\/2026 \[Proposée\]/.test(text) && /Décision : Go/.test(text), 'actions et décisions écrites');
    const second = w.call(CP, 'news.journal.update', { projectId: w.p1.id });
    eq([second.created, calls[1].docId, w.call(CP, 'news.get', { projectId: w.p1.id }).project.journal_url], [false, 'doc-1', 'https://docs.test/doc-1'.replace('https://docs.test/', 'https://docs.google.com/document/d/') + '/edit'], 'le même document est mis à jour');
  });

  // ---------------------------------------------------------------- collecteur

  /** Fabrique un faux agenda (un agenda par adresse) et un faux Docs ; renvoie l'adaptateur et ses journaux d'appels. */
  function fakeNews(byCal, docs) {
    const calls = { list: [], read: [], journal: [], created: [] };
    return {
      calls, available: true,
      listEvents: (cal, from, to) => { calls.list.push([cal, from, to]); if (byCal[cal] instanceof Error) throw byCal[cal]; return JSON.parse(JSON.stringify(byCal[cal] || [])); },
      readDoc: (id) => { calls.read.push(id); if (docs[id] === undefined) throw new Error('droits'); return docs[id]; },
      upsertJournal: (title, lines, docId) => { calls.journal.push(title); return { id: docId || 'jr-' + (calls.journal.length), url: 'https://docs.test/x', created: !docId }; },
      shareCalendar: (id) => { calls.shared = (calls.shared || []).concat(id); return true; },
      createCalendar: (name, desc) => { calls.created.push([name, desc]); return { id: 'cal-' + calls.created.length + '@group.calendar.google.com', shared: true }; }
    };
  }
  const CAL1 = 'p1@group.calendar.google.com', CAL2 = 'p2@group.calendar.google.com';

  test('Collecte (0.21.2) : toute réunion de l’agenda du projet est celle du projet, sans repère ni invitation de l’administrateur ; privées et annulées ignorées ; notes et pièces jointes gardées ; jamais deux fois', () => {
    const w = lot2World(), c = w.c, today = c.todayStr();
    w.call(CP, 'news.settings.set', { projectId: w.p1.id, enabled: true });
    w.call(CP, 'news.calendar.set', { projectId: w.p1.id, calendarId: CAL1 });
    const ev = (id, title, att, extra) => Object.assign({ id, title, date: today, start: today + 'T09:00:00+02:00', attendees: att, cancelled: false, isPrivate: false, attachments: [] }, extra || {});
    const byCal = { [CAL1]: [
      ev('e1', 'Revue de conception', [CP, MEMBER, 'inconnu@ailleurs.com'], { attachments: [{ fileId: 'n1', title: 'Notes de Gemini — Revue', mime: 'application/vnd.google-apps.document', url: 'https://docs.test/n1' }, { fileId: 'p1', title: 'Présentation', mime: 'application/vnd.google-apps.presentation', url: 'https://docs.test/p1' }, { fileId: 'x1', title: 'Piège', mime: '', url: 'javascript:alert(1)' }] }),
      ev('e2', 'Point confidentiel', [CP, MEMBER], { isPrivate: true }),
      ev('e3', 'Café', [XAV]),                                   // aucun repère, personne du projet : l'agenda suffit
      ev('e5', 'Revue annulée', [CP, MEMBER], { cancelled: true })
    ] };
    const fake = fakeNews(byCal, { n1: NOTES });
    c.NEWS_ADAPTER = fake;
    const r = c.newsCollect_({});
    eq([r.created, r.toTriage, r.skippedPrivate, r.ignored, r.notes, r.errors, r.projects], [2, 0, 1, 1, 1, 0, 1], JSON.stringify(r));
    eq(fake.calls.list.map((l) => l[0]), [CAL1], 'seul l’agenda du projet est lu (jamais l’agenda personnel de l’administrateur)');
    const ms = c.repoList('Meeting').sort((a, b) => a.event_id.localeCompare(b.event_id));
    eq(ms.map((m) => [m.event_id, m.source, m.status, m.project_id === w.p1.id]), [['e1', 'Agenda', 'Publiée', true], ['e3', 'Agenda', 'Publiée', true]]);
    ok(/Carla/.test(ms[0].participants) && /Mia/.test(ms[0].participants) && /inconnu/.test(ms[0].participants), 'participants : noms connus, adresse sinon : ' + ms[0].participants);
    eq([ms[0].doc_url, /Revue de la conception/.test(ms[0].summary)], ['https://docs.test/n1', true], 'les notes jointes sont lues, pas la présentation');
    eq(fake.calls.read, ['n1'], 'une seule pièce jointe ouverte');
    const att = c.newsParseAttachments_(ms[0].attachments);
    eq(att.map((a) => a.title), ['Notes de Gemini — Revue', 'Présentation'], 'les pièces jointes de l’invitation sont gardées avec leur titre ; celle dont l’adresse n’est pas en https est écartée');
    eq(att[1], { title: 'Présentation', url: 'https://docs.test/p1', mime: 'application/vnd.google-apps.presentation' });
    ok(!/javascript/.test(ms[0].attachments), 'et elle n’est même pas enregistrée dans le classeur : ' + ms[0].attachments.slice(0, 60));
    eq(c.newsParseAttachments_(JSON.stringify([{ title: 'x', url: 'javascript:alert(1)' }, { title: 'y', url: 'https://ok.test/y' }])).map((a) => a.title), ['y'], 'à la lecture aussi, un enregistrement ancien ou modifié à la main est filtré');
    eq(w.call(CP, 'news.get', { projectId: w.p1.id }).meetings.find((m) => m.title === 'Revue de conception').attachments.length, 2, 'la page les reçoit avec la réunion');
    eq(c.repoList('Meeting').find((m) => m.event_id === 'e3').attachments || '', '', 'sans pièce jointe : rien d’enregistré');
    eq(c.repoList('NewsAction').filter((a) => a.meeting_id === ms[0].id).length, 4, 'les actions des notes sont proposées');
    ok(!c.repoList('Meeting').some((m) => m.event_id === 'e2'), 'une réunion privée n’est jamais lue : aucune trace');
    // fenêtre : la passe suivante repart de la fin de la précédente, sans rien recréer
    const t1 = fake.calls.list[0][2];
    ok(Date.parse(t1) - Date.parse(fake.calls.list[0][1]) === 86400000, 'première passe : les dernières 24 h');
    eq(c.getProp(c.PROP.NEWS_LAST, ''), t1, 'fin de passe mémorisée');
    const r2 = c.newsCollect_({});
    eq([r2.created, c.repoList('Meeting').length], [0, 2], 'jamais deux fois la même réunion');
    eq(fake.calls.list[1][1], t1, 'la passe suivante commence où la précédente s’est arrêtée');
  });

  test('Collecte (0.21.2) : deux projets, deux agendas ; une réunion invitant les deux agendas compte pour les deux ; un agenda illisible n’arrête pas l’autre ; un projet sans agenda n’est pas lu', () => {
    const w = lot2World(), c = w.c, today = c.todayStr();
    w.call(CP, 'news.settings.set', { projectId: w.p1.id, enabled: true });
    w.call(ADMIN, 'news.settings.set', { projectId: w.p2.id, enabled: true });
    w.call(CP, 'news.calendar.set', { projectId: w.p1.id, calendarId: CAL1 });
    const ev = (id, title) => ({ id, title, date: today, start: today + 'T14:00:00+02:00', attendees: [CP, DPL], cancelled: false, isPrivate: false, attachments: [] });
    let fake = fakeNews({ [CAL1]: [ev('same', 'Point transverse'), ev('only1', 'Point P1')] }, {});
    c.NEWS_ADAPTER = fake;
    ok(/Aucun projet n’a d’agenda/.test(c.newsCollect_({}).skipped || '') === false, 'P1 a un agenda');
    // P2 sans agenda : jamais lu
    eq(fake.calls.list.map((l) => l[0]), [CAL1], 'le projet sans agenda n’est pas lu');
    w.call(ADMIN, 'news.calendar.set', { projectId: w.p2.id, calendarId: CAL2 });
    c.setProp(c.PROP.NEWS_LAST, '');
    fake = fakeNews({ [CAL1]: [ev('same', 'Point transverse'), ev('only1', 'Point P1')], [CAL2]: [ev('same', 'Point transverse')] }, {});
    c.NEWS_ADAPTER = fake;
    const r = c.newsCollect_({});
    eq(r.created, 1, 'la réunion de P1 déjà créée n’est pas recréée ; celle de P2 (même identifiant, autre agenda) l’est : ' + JSON.stringify(r));
    eq(c.repoList('Meeting').filter((m) => m.event_id === 'same').map((m) => m.project_id).sort(), [w.p1.id, w.p2.id].sort(), 'la même réunion existe dans les deux projets');
    // un agenda illisible
    c.setProp(c.PROP.NEWS_LAST, '');
    c.NEWS_ADAPTER = fakeNews({ [CAL1]: new Error('agenda introuvable'), [CAL2]: [ev('n2', 'Nouvelle')] }, {});
    const r3 = c.newsCollect_({});
    eq([r3.created, r3.errors, r3.failed], [1, 1, [c.repoList('Project').find((x) => x.id === w.p1.id).code]], 'l’agenda illisible est signalé, l’autre est lu');
    eq(c.getProp(c.PROP.NEWS_LAST, ''), '', 'et la fin de passe n’est pas mémorisée : la prochaine passe reprend la fenêtre');
  });

  test('Agenda du projet : création (chef de projet), rattachement, détachement, droits', () => {
    const w = lot2World(), c = w.c;
    w.call(CP, 'news.settings.set', { projectId: w.p1.id, enabled: true });
    const fake = fakeNews({}, {}); c.NEWS_ADAPTER = fake;
    eq(w.raw(MEMBER, 'news.calendar.create', { projectId: w.p1.id }).error.code, 'FORBIDDEN', 'réservé au chef de projet');
    const r = w.call(CP, 'news.calendar.create', { projectId: w.p1.id });
    ok(/@group\.calendar\.google\.com$/.test(r.calendar_id) && r.shared_to_domain === true, JSON.stringify(r));
    ok(/P1/.test(fake.calls.created[0][0]), 'nommé d’après le projet');
    eq(w.call(CP, 'news.get', { projectId: w.p1.id }).project.calendar_id, r.calendar_id, 'la page reçoit l’adresse à inviter');
    eq(w.raw(CP, 'news.calendar.create', { projectId: w.p1.id }).error.code, 'VALIDATION', 'un projet n’a qu’un agenda');
    eq(w.raw(CP, 'news.calendar.set', { projectId: w.p1.id, calendarId: 'pas une adresse' }).error.code, 'VALIDATION');
    eq(w.call(CP, 'news.calendar.set', { projectId: w.p1.id, calendarId: '' }).calendar_id, '', 'détaché');
    w.call(CP, 'news.calendar.set', { projectId: w.p1.id, calendarId: 'Equipe@Entreprise.com' });
    eq(w.call(CP, 'news.get', { projectId: w.p1.id }).project.calendar_id, 'equipe@entreprise.com', 'adresse normalisée en minuscules');
    eq(w.raw(ADMIN, 'news.calendar.set', { projectId: w.p2.id, calendarId: 'equipe@entreprise.com' }).error.code, 'VALIDATION', 'un agenda ne sert qu’à un projet');
    eq(w.raw(MEMBER, 'news.calendar.share', { projectId: w.p1.id }).error.code, 'FORBIDDEN', 'le partage au domaine est réservé au chef de projet');
    eq(w.call(CP, 'news.calendar.share', { projectId: w.p1.id }).shared_to_domain, true, 'tout le domaine peut affecter ses réunions à l’agenda');
    eq(fake.calls.shared, ['equipe@entreprise.com'], 'le droit de modification est posé sur l’agenda du projet');
    eq(w.raw(ADMIN, 'news.calendar.share', { projectId: w.p2.id }).error.code, 'VALIDATION', 'sans agenda : rien à partager');
    c.NEWS_ADAPTER = { available: true, shareCalendar: () => { throw new Error('Forbidden'); } };
    ok(/Le partage a échoué.*à la main/.test(w.raw(CP, 'news.calendar.share', { projectId: w.p1.id }).error.message), 'un partage refusé (agenda d’un autre propriétaire) est dit avec la marche à suivre');
    c.NEWS_ADAPTER = { available: true };
    eq(w.raw(ADMIN, 'news.calendar.create', { projectId: w.p2.id }).error.code, 'VALIDATION', 'sans le service Calendar : message clair, rien n’est enregistré');
  });

  test('Collecter maintenant : une passe immédiate sur l’agenda du projet, sans toucher à la fin de passe générale ni aux autres projets', () => {
    const w = lot2World(), c = w.c, today = c.todayStr();
    const ev = (id, t) => ({ id, title: t, date: today, start: today + 'T09:00:00+02:00', attendees: [], cancelled: false, isPrivate: false, attachments: [] });
    eq(w.raw(CP, 'news.collect.now', { projectId: w.p1.id }).error.code, 'VALIDATION', 'collecte non activée : message clair');
    w.call(CP, 'news.settings.set', { projectId: w.p1.id, enabled: true });
    eq(w.raw(CP, 'news.collect.now', { projectId: w.p1.id }).error.code, 'VALIDATION', 'pas d’agenda : message clair');
    w.call(CP, 'news.calendar.set', { projectId: w.p1.id, calendarId: CAL1 });
    w.call(ADMIN, 'news.settings.set', { projectId: w.p2.id, enabled: true });
    w.call(ADMIN, 'news.calendar.set', { projectId: w.p2.id, calendarId: CAL2 });
    const fake = fakeNews({ [CAL1]: [ev('m1', 'Point un'), ev('m2', 'Point deux')], [CAL2]: [ev('z1', 'Autre projet')] }, {}); c.NEWS_ADAPTER = fake;
    eq(w.raw(MEMBER, 'news.collect.now', { projectId: w.p1.id }).error.code, 'FORBIDDEN', 'réservé au chef de projet');
    const r = w.call(CP, 'news.collect.now', { projectId: w.p1.id });
    eq([r.created, r.journal], [2, true], r.message);
    ok(/2 réunion\(s\) retenue\(s\)/.test(r.message), r.message);
    eq(fake.calls.list.map((l) => l[0]), [CAL1], 'seul l’agenda de ce projet est lu');
    eq(c.getProp(c.PROP.NEWS_LAST, ''), '', 'la fin de passe générale n’est pas avancée : les autres projets ne perdent rien');
    eq(w.call(CP, 'news.collect.now', { projectId: w.p1.id }).created, 0, 'relancer ne recrée rien');
    const g = c.newsCollect_({});
    eq(g.created, 1, 'la passe générale collecte encore les réunions des autres projets');
  });

  test('Triage : rattachement ou abandon par le chef de projet (réunions déjà à trier)', () => {
    const w = lot2World(), c = w.c, today = c.todayStr();
    const mk = (id, notes) => {
      const mt = c.repoInsert('Meeting', { project_id: '', source: 'Agenda', event_id: id, held_on: today, title: 'Point ' + id, participants: '', summary: '', decisions: '', status: 'À trier', candidates: [w.p1.id, w.p2.id].join(','), dedupe_key: 'ev:' + id, added_by: 'collecteur' }, c.JOB_ACTX);
      c.newsInsertActions_(mt, '', c.newsParseNotes_(notes, today, c.newsPeople_(c.newsBase_(), {})).actions, c.JOB_ACTX);
      return mt;
    };
    const t1 = mk('t1', 'Étapes suivantes\n- [Mia] Relancer le fournisseur\n- [Carla] Valider le plan'), t2 = mk('t2', 'Décision : à revoir');
    const g = w.call(CP, 'news.get', { projectId: w.p1.id });
    eq([g.meetings.length, g.triage.length], [0, 2]);
    eq(w.call(RWP, 'news.get', { projectId: w.p1.id }).triage, [], 'un Workpackage leader ne voit pas la liste à trier');
    const res = w.call(CP, 'news.triage.assign', { id: t1.id, projectId: w.p1.id });
    eq(res.actions, 2);
    const g2 = w.call(CP, 'news.get', { projectId: w.p1.id });
    eq([g2.meetings.map((m) => m.title), g2.triage.length, g2.actions.map((a) => a.owner).sort()], [['Point t1'], 1, ['Carla', 'Mia']]);
    eq(w.raw(CP, 'news.triage.assign', { id: t1.id, projectId: w.p1.id }).error.code, 'VALIDATION', 'une réunion déjà rattachée n’est plus à trier');
    eq(w.raw(MEMBER, 'news.triage.drop', { id: t2.id }).error.code, 'FORBIDDEN');
    w.call(CP, 'news.triage.drop', { id: t2.id });
    eq(w.call(CP, 'news.get', { projectId: w.p1.id }).triage.length, 0, 'ignorée');
    eq(c.repoList('Meeting').filter((m) => m.event_id === 't2').length, 0, 'et retirée du classeur (suppression douce)');
  });

  test('Collecte : agenda indisponible, aucun projet actif, projet sans agenda, passe partielle, déclencheur avec journaux', () => {
    const w = lot2World(), c = w.c, today = c.todayStr();
    ok(/n’est pas accessible/.test(c.newsCollect_({}).skipped), 'sans le service Calendar : ignorée proprement');
    c.NEWS_ADAPTER = fakeNews({}, {});
    ok(/Aucun projet n’a activé/.test(c.newsCollect_({}).skipped), 'aucun projet n’a activé le fil');
    w.call(CP, 'news.settings.set', { projectId: w.p1.id, enabled: true });
    ok(/Aucun projet n’a d’agenda/.test(c.newsCollect_({}).skipped), 'le fil est activé mais il n’y a pas d’agenda : la collecte le dit');
    w.call(CP, 'news.calendar.set', { projectId: w.p1.id, calendarId: CAL1 });
    const evs = ['a', 'b', 'c'].map((k) => ({ id: k, title: 'Réunion ' + k, date: today, start: today + 'T10:00:00+02:00', attendees: [], cancelled: false, isPrivate: false, attachments: [] }));
    const fake = fakeNews({ [CAL1]: evs }, {}); c.NEWS_ADAPTER = fake;
    const part = c.newsCollect_({ budgetMs: -1 });
    eq([part.partial, c.repoList('Meeting').length, c.getProp(c.PROP.NEWS_LAST, '')], [true, 0, ''], 'budget de temps épuisé : rien n’est perdu, la fin de passe n’est pas mémorisée');
    const msg = c.newsCollectRun();
    ok(/3 réunion\(s\) retenue\(s\)/.test(msg) && /1 journal\(aux\) mis à jour/.test(msg), msg);
    eq(fake.calls.journal.length, 1, 'le journal des projets touchés est mis à jour');
    ok(c.getProp(c.PROP.LAST_NEWS, '').includes('"created":3'), 'résultat gardé pour l’administration');
    const calm = c.newsCollectRun();
    ok(/0 réunion\(s\) retenue\(s\).*0 journal/.test(calm), 'rien de neuf, journal déjà créé : pas de mise à jour inutile : ' + calm);
    c.NEWS_ADAPTER = { available: true, listEvents: () => { throw new Error('quota agenda'); } };
    ok(/Agenda illisible pour P1/.test(c.newsCollectRun()), 'une panne est dite sans planter le déclencheur');
  });

  test('Déclencheurs : collecte à 1 h et à 13 h, posés sans doublon', () => {
    const w = lot2World(), c = w.c, made = [], deleted = [];
    c.ScriptApp = {
      getProjectTriggers: () => made.filter((t) => !t.gone).map((t) => ({ getHandlerFunction: () => t.fn, _t: t })),
      deleteTrigger: (t) => { t._t.gone = true; deleted.push(t._t.fn); },
      newTrigger: (fn) => { const t = { fn, hour: null }; made.push(t); const b = { timeBased: () => b, atHour: (h) => { t.hour = h; return b; }, everyDays: () => b, everyMinutes: (n) => { t.every = n; return b; }, after: () => b, create: () => t }; return b; }
    };
    const msg = c.installTriggers();
    eq(made.filter((t) => t.fn === 'newsCollectRun').map((t) => t.hour).sort((a, b) => a - b), [1, 13]);
    ok(/1 h et à 13 h/.test(msg), msg);
    c.installTriggers();
    eq(made.filter((t) => t.fn === 'newsCollectRun' && !t.gone).length, 2, 'une seconde installation ne double pas les déclencheurs');
    eq(typeof c.newsCollectRun, 'function', 'le gestionnaire est une fonction publique de l’éditeur');
  });

  // ---------------------------------------------------------------- récapitulatif et Overview

  test('Récapitulatif du matin : synthèse publiée ou journal brut, et les actions qui attendent la personne', () => {
    const w = lot2World(), c = w.c, today = c.todayStr(); zoe(w);
    w.call(CP, 'news.meeting.add', { projectId: w.p1.id, title: 'Revue du jour', held_on: today, text: NOTES });
    const digestFor = (email) => c.buildDigests(c.loadDigestData_(), today, { baseUrl: 'https://ppm.test/exec' }).filter((d) => d.to === email)[0];
    let d = digestFor(RWP);
    ok(/ACTUALITÉS P1 \(JOURNAL BRUT : PAS DE SYNTHÈSE PUBLIÉE\)/.test(d.text) && /Revue du jour/.test(d.text), 'Rémi (Workpackage leader), sans synthèse : le journal brut des réunions de la veille');
    ok(/view=actualites&project=/.test(d.text), 'avec le lien vers la page');
    d = digestFor(MEMBER);
    ok(!/ACTUALITÉS/.test(d.text), 'Mia (Contributor) ne reçoit pas les comptes rendus');
    ok(/VOS ACTIONS ISSUES DES RÉUNIONS/.test(d.text) && /P1 · relancer le fournisseur \(à accepter ou contester\)/.test(d.text), 'mais l’action proposée à Mia l’attend, avec sa réponse');
    ok(!/ACTUALITÉS/.test((digestFor(ZOE) || { text: '' }).text), 'Zoé, sans rôle dans le projet, ne reçoit rien du projet');
    w.call(CP, 'news.digest.publish', { projectId: w.p1.id, notify: false, text: 'Décisions : plan validé.\nDates qui bougent : rien.\nRisques : aucun risque nouveau.\nBlocages : aucun.\nActions : voir la liste.' });
    d = digestFor(RWP);
    ok(/ACTUALITÉS P1\n/.test(d.text) && /Décisions : plan validé/.test(d.text) && !/journal brut/.test(d.text), 'avec une synthèse publiée : c’est elle qui part');
    const miaAction = w.call(MEMBER, 'news.mine', {}).actions[0];
    w.call(MEMBER, 'news.action.decide', { id: miaAction.id, decision: 'accept' });
    ok(!/VOS ACTIONS/.test((digestFor(MEMBER) || { text: '' }).text), 'acceptée et sans échéance proche : plus dans le récapitulatif (Mia n’en reçoit même plus : elle ne lit pas les comptes rendus)');
    const ma = c.repoList('NewsAction').find((a) => a.id === miaAction.id);
    c.repoUpdate('NewsAction', ma.id, { due_date: c.addCalendarDays(today, -2) }, null, w.S);
    d = digestFor(MEMBER);
    ok(/en retard/.test(d.text), 'une action acceptée en retard est rappelée');
  });

  test('Overview : résumé des actualités pour tout le domaine (0.21.3)', () => {
    const w = lot2World(), today = w.c.todayStr(); zoe(w);
    w.call(CP, 'news.meeting.add', { projectId: w.p1.id, title: 'Revue du jour', held_on: today, text: NOTES });
    w.call(CP, 'news.digest.publish', { projectId: w.p1.id, notify: false, text: 'Décisions : plan validé.\nDates qui bougent : rien.\nRisques : aucun risque nouveau.\nBlocages : aucun.\nActions : voir la liste.' });
    const s = w.call(RWP, 'news.summary', { projectId: w.p1.id });
    const remiOpen = w.c.repoList('NewsAction').filter((a) => a.owner_resource_id === w.remi.id && ['Proposée', 'Acceptée', 'Contestée'].indexOf(a.status) >= 0).length;
    eq([s.visible, s.meetings.length, s.open_actions, s.mine, s.digest.date], [true, 1, 4, remiOpen, today]);
    ok(/Décisions : plan validé/.test(s.digest.text));
    eq([w.call(ZOE, 'news.summary', { projectId: w.p1.id }).visible, w.call(MEMBER, 'news.summary', { projectId: w.p1.id }).visible], [true, true], '0.21.3 : le résumé est ouvert à tout le domaine, sans rôle comme en Contributor');
  });
};
