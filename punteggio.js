// Punteggio «Quanto conviene contattarlo», da 0 a 100, per il motore Audiovisual SI.
// Regole dichiarate, senza dati storici di vendita: e' una stima per decidere da chi partire.
// Tarato il 19/12/2026 con regole di buon senso, NON su clienti veri: da verificare con chi vende (Audiovisual SI).
// Ogni indicatore vale da 0 a 100. Se il sito non e' stato letto, lo spazio (A) prende la stima del suo tipo.
(function(){
  // tipi in ordine di priorita'; bisogno = quanto quel posto ha di solito sale, locali o impianti dove audio, video
  // e automazione servono (stima nostra); uso = il servizio del sito da proporre, con le parole del sito.
  // partner = non cliente finale: chi progetta, costruisce o installa negli ambienti dei suoi clienti (proposta di collaborazione)
  // TARATURA 19/12/2026 (Opus, senza clienti veri: regole di buon senso, misurate sulla distribuzione dei 9 comuni).
  // bisogno = quanto quel tipo ha di solito ambienti dove audio, video e automazione servono e quanto vale il lavoro;
  // spazio = stima di partenza dell'indicatore A (sale, pubblico) quando il sito non e' stato letto: prima la A
  // mancante non contava, e quasi meta' delle attivita' finiva in «Alta priorita'» solo per tipo e WhatsApp.
  const TIPI = {
    uffici:      {label:'Uffici, studi e aziende', rango:1, bisogno:62, spazio:40, uso:'sale riunioni con display interattivi, videoconferenza e audio professionale; negli uffici smart anche luci, clima e accessi'},
    hotel:       {label:'Hotel, B&B e sale ricevimenti', rango:2, bisogno:60, spazio:55, uso:'audio multizona per aree comuni e ristorante, sale meeting, Mirror TV negli ambienti di design'},
    scuole:      {label:'Scuole, università e corsi', rango:3, bisogno:66, spazio:62, uso:'audio-video per aule e auditorium: proiettori, display interattivi, diffusione sonora'},
    palestre:    {label:'Palestre e sale corsi', rango:4, bisogno:62, spazio:58, uso:'audio professionale per sale fitness e corsi, con controllo multizona; per le h24 progetto chiavi in mano'},
    progettisti: {label:'Progettisti e impiantisti (partner)', rango:5, bisogno:60, spazio:48, partner:true, uso:'collaborazione: audio-video, luci, clima e sicurezza integrati per i loro clienti, con progettazione, installazione e programmazione'},
    ristorazione:{label:'Bar, ristoranti e locali', rango:6, bisogno:52, spazio:45, uso:'audio multizona, display per menu digitali e luci scenografiche'},
    negozi:      {label:'Negozi e showroom', rango:7, bisogno:44, spazio:36, uso:'musica di sottofondo e display promozionali'},
    estetica:    {label:'Centri estetici e benessere', rango:8, bisogno:42, spazio:32, uso:'musica di sottofondo e display; Mirror TV negli ambienti di design'},
    nautica:     {label:'Nautica e porti', rango:9, bisogno:60, spazio:50, uso:'sistemi audio-video e di controllo bordo per imbarcazioni da diporto e yacht'},
    culto:       {label:'Luoghi di culto', rango:10, bisogno:56, spazio:55, uso:'impianti audio e video discreti, con diffusione sonora uniforme'}
  };
  // ritocchi per categoria dei dati (scelte nostre): sommati alla base del tipo. Le categorie grandi sono tutte qui
  // (conteggi in categorie_viste.txt): piccoli studi e sportelli giu', sedi d'azienda, locali con musica, showroom su.
  const CAT_ADJ = {
    // uffici
    'corporate or business office':10, 'coworking space':14, 'industrial company':10, 'information technology company':6, 'software development':4,
    'business consulting':4, 'advertising agency':2, 'marketing agency':2, 'financial advising':0, 'attorney or law firm':-2, 'notary public':2,
    'accountant':-4, 'insurance agency':-6, 'real estate agent':-8, 'real estate service':-8, 'employment agency':-2,
    // hotel
    'hotel':10, 'resort':16, 'beach resort':16, 'event venue':18, 'bed and breakfast':-16, 'lodging':-4, 'service apartment':-14, 'hostel':-8,
    // scuole
    'college university':14, 'high school':4, 'school':2, 'vocational and technical school':4, 'music school':2, 'preschool':-14,
    'language school':-4, 'education':-4, 'cosmetology school':-6,
    // palestre
    'gym':4, 'sport or fitness facility':4, 'dance studio':2, 'swimming pool':-4, 'yoga studio':-6, 'pilates studio':-6, 'fitness trainer':-16,
    'martial arts club':-4, 'sport or recreation club':-6,
    // progettisti
    'home automation':20, 'automation service':16, 'interior design':10, 'electrician':8, 'architect':6, 'architectural designer':6,
    'engineering service':-2, 'building contractor':-2, 'building or construction service':-6, 'contractor':-8,
    // ristorazione
    'music venue':16, 'dance club':16, 'nightlife venue':14, 'lounge':10, 'cocktail bar':8, 'sports bar':8, 'pub':6, 'gastropub':6, 'wine bar':4,
    'brewery':4, 'seafood restaurant':2, 'bar':-6, 'cafe':-8, 'coffee shop':-8, 'pizza restaurant':-4, 'fast food restaurant':-16, 'cafeteria':-8,
    // negozi
    'lighting store':12, 'auto dealer':12, 'furniture store':10, 'electronics store':6, 'home goods store':4, 'appliance store':4, 'fashion boutique':2,
    'used auto dealer':-2, 'jewelry store':-4, 'clothing store':-8, 'womens clothing store':-8, 'mens clothing store':-8,
    'audio visual equipment store':-30,
    // estetica
    'day spa':10, 'spa':6, 'health spa':10, 'medical spa':8, 'beauty salon':0, 'hair salon':-10, 'nail salon':-8, 'tanning salon':-8,
    // nautica
    'marina':12, 'boat dealer':12, 'boat service':6
  };
  // nome che fa pensare a un concorrente (non per i progettisti, che sono partner)
  const RE_CONCORRENTE = /\b(av|a\.v\.)\b|audio ?-? ?video|audiovisual|domotic|home automation|hi-?fi|multimedia|\bimpianti\b|sistemi integrati/i;
  const NOMI = {A:'Quanto spazio e pubblico ha (sale, aule, eventi, ospiti)', B:'Quanto servono audio, video e automazione nel suo settore', E:'Come contattarlo'};
  const PESI = {A:.35, B:.50, E:.15};   // taratura: il canale di contatto pesa meno, il tipo di cliente di piu'

  function scala(n, soglie){ for(const [s,v] of soglie) if(n>=s) return v; return soglie[soglie.length-1][1]; }

  // quello che arriva dal sito letto resta salvato nel browser: se un dato vecchio o rovinato non ha la forma giusta, lo sistemo
  function pulisci(li){
    if(!li || typeof li!=='object') return null;
    const o={...li};
    o.concorrenti = Array.isArray(li.concorrenti) ? li.concorrenti.filter(x=>typeof x==='string').slice(0,10) : [];
    for(const k of ['dipendenti','sedi']){ const n=+li[k]; o[k] = Number.isFinite(n)&&n>0 ? Math.min(n,5000) : null; }
    const mi = (li.misure && typeof li.misure==='object') ? li.misure : {};
    o.misure = {}; for(const k of ['camere','posti','mq','sale','aule','iscritti']){ const n=+mi[k]; if(Number.isFinite(n)&&n>0) o.misure[k]=Math.min(n,100000); }
    o.marchi = Array.isArray(li.marchi) ? li.marchi.filter(x=>typeof x==='string').slice(0,8) : [];
    for(const k of ['accoglienza','appuntamenti','sala','videoconf','eventi','musica','schermi','domotica','ristruttura','corsi','camere','showroom','team','lavoro','online']){ const n=+li[k]; o[k] = Number.isFinite(n)&&n>0 ? n : 0; }
    return o;
  }

  function calcola(l, ctx){
    l = {...l, li:pulisci(l.li)}; ctx = ctx || {};
    const li = (l.li && l.li.vivo) ? l.li : null;
    const ind = {}, perche = [], manca = [], crit = [];
    const t = TIPI[l.type] || {bisogno:50};
    let cat = String(l.cat||'').toLowerCase();
    // un B&B o una casa vacanze registrato come «hotel»: lo tratto da B&B (il nome lo dice)
    if(l.type==='hotel' && /\bb ?& ?b\b|\bbnb\b|bed (?:and|&) breakfast|case? vacanz|affittacamer|guest ?house|apartments?\b|appartament/i.test(l.nome||'')) cat='bed and breakfast';
    const eventiVeri = !!(l.li && l.li.eventi>=2 && !/bed and breakfast|service apartment|lodging|hostel/.test(cat) && ['hotel','ristorazione','nautica','culto','scuole','uffici'].includes(l.type));

    // A · quanto spazio e pubblico ha: solo da quello che dice il suo sito
    let A = null;
    if(li){
      const v = [];
      if(li.dipendenti) v.push(scala(li.dipendenti, [[50,100],[20,85],[8,65],[0,40]]));
      if(li.sala>0) v.push(['negozi','estetica','ristorazione'].includes(l.type) ? 70 : 88);   // in un salone o un negozio «sala corsi» conta meno
      if(eventiVeri) v.push(80);
      if(li.corsi>0 && ['scuole','palestre'].includes(l.type)) v.push(78);
      if(li.camere>0 && l.type==='hotel') v.push(76);
      if(li.accoglienza>0) v.push(66);
      if(li.showroom>0) v.push(66);
      if(li.appuntamenti>0) v.push(60);
      if(li.team>0) v.push(52);
      // misure vere scritte sul sito: contano piu' delle parole
      const m = t.partner ? {} : (li.misure||{});   // per i progettisti le misure sul sito sono dei loro progetti, non loro
      if(m.sale) v.push(scala(m.sale, [[4,96],[2,88],[0,70]]));
      if(m.camere && l.type==='hotel') v.push(scala(m.camere, [[60,96],[25,86],[10,72],[0,55]]));
      if(m.posti) v.push(scala(m.posti, [[300,96],[120,86],[50,74],[0,58]]));
      if(m.mq) v.push(scala(m.mq, [[2000,94],[600,84],[200,70],[0,52]]));
      if(m.aule && ['scuole','palestre'].includes(l.type)) v.push(scala(m.aule, [[15,95],[6,85],[0,70]]));
      if(m.iscritti && ['scuole','palestre','culto'].includes(l.type)) v.push(scala(m.iscritti, [[800,95],[250,85],[80,72],[0,58]]));
      const dette = [m.sale&&m.sale+' sale', m.camere&&l.type==='hotel'&&m.camere+' camere', m.posti&&m.posti+' posti o persone', m.mq&&m.mq.toLocaleString('it-IT')+' m²',
                     m.aule&&m.aule+' aule', m.iscritti&&m.iscritti+' iscritti o allievi'].filter(Boolean);
      if(dette.length) perche.push('Il suo sito dice: '+dette.join(', ')+'.');
      if(v.length) A = Math.max(...v);
      if(li.dipendenti) perche.push('Sul sito parla di circa '+li.dipendenti+' persone: più persone, più ambienti da attrezzare.');
      if(li.sala>0) perche.push('Parla di sale riunioni, conferenze o aule: è il tipo di ambiente che attrezziamo.');
      if(eventiVeri) perche.push('Parla di eventi, cerimonie o convegni: audio, video e luci contano.');
      if(li.showroom>0) perche.push('Ha uno showroom o uno spazio aperto al pubblico.');
    }
    const Astima = A==null;
    if(A==null){ A = t.spazio!=null ? t.spazio : null; manca.push('Quanto spazio e pubblico ha (sale, aule, ospiti): non lo dice nessun dato aperto, uso la stima del suo tipo.'); }
    ind.A = A;

    // B · quanto servono audio e video: la base del tipo, il ritocco della categoria e quello che dice il sito
    let B = t.bisogno + (CAT_ADJ[cat]||0);
    if(li){
      if(li.sala>0){ B += 8; }
      if(eventiVeri) B += 5;
      if(li.musica>0 && ['ristorazione','hotel','palestre','estetica','negozi'].includes(l.type)){ B += 6; perche.push('Parla di musica o intrattenimento: serve un impianto audio buono.'); }
      if(li.schermi>0){ B += 5; perche.push('Parla di schermi, proiezioni o display: ha già un uso per il video.'); }
      if(li.videoconf>0 && l.type==='uffici'){ B += 4; perche.push('Parla di riunioni a distanza o videoconferenza.'); }
      if(li.ristruttura>0 && !t.partner){ B += 10; perche.push('Parla di nuova apertura, nuova sede o nuovi spazi: è il momento in cui si sceglie l\'impianto.'); }
      if(li.marchi && li.marchi.length){
        if(t.partner){ B += 8; perche.push('Nomina marchi del settore ('+li.marchi.join(', ')+'): ci lavora già.'); }
        else crit.push('Nomina marchi audio-video o domotica ('+li.marchi.join(', ')+'): ha già un impianto, si propone aggiornamento o assistenza.');
      }
      if(li.domotica>0){
        if(t.partner){ B += 10; perche.push('Parla già di domotica o impianti: può essere un partner con cui lavorare.'); }
        else { B -= 6; crit.push('Sul sito parla già di impianti audio-video o domotica: forse ha già un fornitore.'); }
      }
      if(li.online>0 && !li.sala && !li.accoglienza && !li.appuntamenti && l.type==='uffici'){ B -= 10; crit.push('Sul sito sembra lavorare soprattutto da remoto: meno sale e meno ospiti in sede.'); }
    }
    if((CAT_ADJ[cat]||0)<=-30 || (!t.partner && RE_CONCORRENTE.test(l.nome||''))){ B -= 25; crit.push('Dal nome o dalla categoria sembra già del mestiere (audio-video, domotica, impianti): è più un concorrente che un cliente.'); }
    ind.B = Math.max(0, Math.min(100, B));
    if(!li) manca.push('Se ha sale, aule o impianti da rifare: il sito non è stato letto, e lo dice comunque solo una chiacchierata.');

    // E · come contattarlo
    ind.E = l.canale===0?100 : l.canale===1?75 : l.canale===2?55 : 0;
    if(l.canale===2) crit.push('Solo telefono: niente WhatsApp né email.');

    let s = 0, w = 0;
    for(const k of Object.keys(PESI)) if(ind[k]!=null){ s += ind[k]*PESI[k]; w += PESI[k]; }
    let lead = w ? Math.round(s/w) : 0;

    const catena = (l.sedi||1)>=2 || (li && li.sedi>=2);
    if(catena){ lead = Math.min(100, lead+5); perche.push('Ha più sedi: una trattativa, più impianti.'); }
    if(li && li.lavoro>0) perche.push('Cerca personale: sta crescendo.');

    const conf = Math.round(100*w);
    // soglie tarate sulla distribuzione dei 9 comuni prima di leggere i siti: circa 10% alta, 30% buona, 40% da valutare, 20% bassa
    const classe = lead>=65?'hi' : lead>=56?'mid' : lead>=47?'val' : 'low';
    return {lead, classe, ind, pesi:PESI, nomi:NOMI, perche, manca, crit, gia:false, catena, conf, stagione:false, reparti:t.uso||'', partner:!!t.partner, Astima};
  }

  window.MD_PUNTEGGIO = {TIPI, NOMI, PESI, calcola};
})();
