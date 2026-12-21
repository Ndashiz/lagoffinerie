(() => {
  const selector = document.querySelector('.offer-switch');
  if (selector) {
    const buttons = [...selector.querySelectorAll('[data-offer]')];
    const panels = [...document.querySelectorAll('[data-panel]')];
    function show(key) {
      buttons.forEach(b => b.setAttribute('aria-pressed',String(b.dataset.offer === key)));
      panels.forEach(panel => panel.hidden = panel.dataset.panel !== key);
      const estimate = document.querySelector('.pk-foot [data-estimator]');
      if (estimate) estimate.dataset.estimatorService = key;
    }
    selector.hidden = false;
    buttons.forEach(b => b.addEventListener('click', () => show(b.dataset.offer)));
    show('sites');
  }
  const demo = document.querySelector('#demo');
  if (demo) {
    const modes = demo.querySelectorAll('[data-mode]');
    modes.forEach(b => b.addEventListener('click', () => {
      demo.classList.toggle('away',b.dataset.mode === 'night');
      modes.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      demo.querySelectorAll('[data-state]').forEach(x => x.hidden = x.dataset.state !== b.dataset.mode);
    }));
  }
})();

// Keep the native six disclosures as the no-script version.
(() => {
  const flow = document.getElementById('flowx');
  if (!flow) return;
  const steps = [...flow.querySelectorAll('details')];
  const services = [...document.querySelectorAll('[data-offer]')];
  if (steps.length !== 6 || services.length !== 3) return;
  const words = {
    fr: {
      example:'Exemple', back:'Précédent', next:'Suivant', again:'Revoir', step:'Étape',
      sites:['Un artisan veut recevoir des demandes de devis locales.','Vous validez les pages, les recherches à cibler et le budget.','Vous parcourez une maquette du site sur votre téléphone.','Vous découvrez les pages et le formulaire au fil de leur création.','Vous envoyez une demande test et vérifiez sa réception.','Votre site est en ligne. Vous savez modifier un texte et suivre les demandes.'],
      auto:['Vous voulez résumer chaque e-mail et créer une fiche dans votre CRM.','On liste les champs à transmettre, les exceptions et le coût.','Vous vérifiez le résumé proposé par l’IA avant l’enregistrement dans le CRM.','Je connecte les outils et vous montre comment repérer un échec.','Vous testez une nouvelle demande et un doublon.','Les fiches se créent automatiquement. Vous savez relancer une demande bloquée.'],
      home:['Vous voulez fermer vos volets et baisser le chauffage en partant.','On vérifie les références et on chiffre les modules et la pose à prévoir.','Vous validez le scénario et les commandes murales à conserver.','Je configure Home Assistant et les modules Zigbee compatibles.','Vous testez le mode départ depuis votre téléphone et les boutons muraux.','Vous gardez les accès et savez modifier les horaires vous-même.']
    },
    en: {
      example:'Example', back:'Previous', next:'Next', again:'Replay', step:'Step',
      sites:['A local contractor wants more quote requests.','You agree on pages, search terms and budget.','You explore a mobile prototype.','You review pages and the contact form as they take shape.','You submit a test request and check your inbox.','Your site is live. You can edit text and track enquiries.'],
      auto:['You want to summarise each email and create a CRM entry.','We list fields, exceptions and cost.','You review an AI summary before it goes into your CRM.','I connect the tools and show you how to spot failures.','You test a new enquiry and a duplicate.','Records are created automatically. You know how to retry a failed request.'],
      home:['You want to close shutters and lower the heat when you leave.','We check models and price modules and installation.','You approve the routine and which wall controls to keep.','I set up Home Assistant and compatible Zigbee modules.','You test away mode from your phone and try the wall switches.','You keep access and can change schedules yourself.']
    },
    nl: {
      example:'Voorbeeld', back:'Vorige', next:'Volgende', again:'Opnieuw', step:'Stap',
      sites:['Een vakman wil lokale offerteaanvragen ontvangen.','Je keurt de pagina’s, zoektermen en het budget goed.','Je bekijkt het ontwerp op je smartphone.','Je volgt de bouw van de pagina’s en het formulier.','Je verstuurt een testaanvraag en controleert je inbox.','Je site staat online. Je kunt teksten aanpassen en aanvragen opvolgen.'],
      auto:['Je wilt e-mails samenvatten en in je CRM bewaren.','We bepalen velden, uitzonderingen en kosten.','Je controleert de AI-samenvatting voordat die in je CRM komt.','Ik koppel de tools en toon hoe je fouten herkent.','Je test een nieuwe aanvraag en een duplicaat.','Fiches worden automatisch aangemaakt. Je kunt een mislukte aanvraag opnieuw starten.'],
      home:['Je wilt de rolluiken sluiten en de verwarming lager zetten bij vertrek.','We controleren de modellen en ramen de kosten van modules en plaatsing.','Je kiest de routine en de schakelaars die je wilt behouden.','Ik configureer Home Assistant en geschikte Zigbee-modules.','Je test de vertrekmodus op je smartphone en de muurschakelaars.','Je behoudt de toegang en past zelf de tijdschema’s aan.']
    }
  };
  const t = words[document.documentElement.lang] || words.fr;
  const heading = flow.firstElementChild;
  const art = document.createElement('div');
  art.className = 'stage-art';
  heading.append(art);
  const label = document.createElement('label');
  label.className = 'project-choice';
  label.textContent = t.example;
  const select = document.createElement('select');
  services.forEach(btn => select.add(new Option(btn.textContent.trim(),btn.dataset.offer)));
  label.append(select);
  heading.append(label);
  const pictures = steps.map(step => step.querySelector('svg'));
  const examples = steps.map(step => {
    const example = document.createElement('p');
    example.className = 'stage-example';
    example.setAttribute('aria-live','polite');
    step.querySelector('.step-detail').append(example);
    return example;
  });
  const updateExamples = () => examples.forEach((p,i)=>p.textContent=t[select.value][i]);
  select.addEventListener('change',updateExamples);
  updateExamples();
  let current=0;
  function show(i){
    current=i;
    art.replaceChildren(pictures[i]);
    steps.forEach((step,j)=>{if(j!==i) step.open=false;});
  }
  steps.forEach((step,i)=>{
    step.addEventListener('toggle',()=>{if(step.open) show(i);});
    step.querySelector('summary').addEventListener('keydown',event=>{
      const target={ArrowUp:Math.max(i-1,0),ArrowDown:Math.min(i+1,5),Home:0,End:5}[event.key];
      if(target===undefined) return;
      event.preventDefault();
      steps[target].open=true;
      steps[target].querySelector('summary').focus();
    });
  });
  let start;
  art.addEventListener('pointerdown',e=>{start=e.clientX;art.setPointerCapture(e.pointerId);});
  art.addEventListener('pointercancel',()=>start=undefined);
  art.addEventListener('pointerup',e=>{
    if(Math.abs(e.clientX-start)>45) steps[Math.min(5,Math.max(0,current+(e.clientX<start?1:-1)))].open=true;
    start=undefined;
  });
  pictures.forEach(svg=>svg.remove());
  flow.classList.add('interactive');
  show(Math.max(0,steps.findIndex(s=>s.open)));
})();
