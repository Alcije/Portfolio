/* Pure calculations for the educational tools; usable from Node tests as well. */
(function (root) {
  'use strict';
  const markets = [
    {id:'FR', name:'France', population:68720337, gdp:3370, percap:48985.7, growth:0.8, inflation:0.9},
    {id:'JP', name:'Japan', population:123366734, gdp:4435.16, percap:35951.0, growth:1.2, inflation:3.2},
    {id:'SG', name:'Singapore', population:6111175, gdp:603.87, percap:98814.0, growth:5.0, inflation:0.9}
  ];
  const themes = ['Quality','Service','Price','Availability','Delivery','Fit / size'];
  const dictionaries = {
    en:[['quality','fabric','material','durable','stitching'],['staff','service','helpful','rude'],['price','expensive','cheap','affordable','cost'],['stock','available','sold out','out of stock'],['delivery','shipping','arrived','late'],['size','fit','small','large'],['great','good','excellent','love','helpful','affordable','comfortable'],['bad','poor','rude','expensive','late','disappointed','broken']],
    fr:[['qualité','tissu','matière','couture'],['service','personnel','vendeur','accueil'],['prix','cher','chère','abordable'],['stock','disponible','rupture'],['livraison','colis','retard'],['taille','coupe','petit','grand'],['super','bien','excellent','agréable','abordable','confortable'],['mauvais','déçu','déçue','cher','chère','retard','cassé']],
    ja:[['品質','生地','素材','縫製'],['接客','店員','サービス'],['価格','値段','高い','安い'],['在庫','品切れ','売り切れ'],['配送','配達','遅い'],['サイズ','着心地','小さい','大きい'],['良い','最高','親切','快適','安い','満足'],['悪い','高い','遅い','残念','不満']],
    de:[['qualität','stoff','material','naht'],['service','personal','mitarbeiter','beratung'],['preis','teuer','günstig','kosten'],['lager','verfügbar','ausverkauft'],['lieferung','versand','verspätet'],['größe','passform','klein','groß'],['gut','super','freundlich','günstig','bequem','ausgezeichnet'],['schlecht','teuer','unfreundlich','verspätet','enttäuscht']],
    ru:[['качество','ткань','материал','швы'],['сервис','персонал','продавец','обслуживание'],['цена','дорого','дешево','дёшево'],['наличие','нет в наличии','запас'],['доставка','посылка','поздно'],['размер','посадка','маленький','большой'],['хорошо','отлично','удобно','дешево','дёшево','прекрасно'],['плохо','дорого','поздно','ужасно','разочарован']]
  };
  function matches(text, words, lang) {
    return words.filter(word => lang === 'ja' ? text.includes(word) : new RegExp('(?:^|[^\\p{L}\\p{N}])'+word.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?:$|[^\\p{L}\\p{N}])','u').test(text));
  }
  function classify(line) {
    if (typeof line !== 'string' || line.length > 500) throw new Error('Review must be text of at most 500 characters.');
    const parts = line.match(/^\s*([a-z]{2})\s*\|\s*(.*)$/i);
    const lang = parts ? parts[1].toLowerCase() : 'unknown';
    const review = parts ? parts[2].trim() : line.trim();
    const dict = Object.hasOwn(dictionaries,lang) ? dictionaries[lang] : null;
    if (!dict || !review) return {lang,review,themes:[],signal:'Unknown',hits:[]};
    const found = dict.map(words => matches(review.toLowerCase().normalize('NFC'),words,lang));
    const positive = found[6].length > 0, negative = found[7].length > 0;
    return {lang,review,themes:themes.filter((_,i)=>found[i].length),signal:positive&&negative?'Mixed':positive?'Positive':negative?'Negative':'Unknown',hits:[...new Set(found.flat())]};
  }
  const cities = [{name:'Paris',zone:'Europe/Paris'},{name:'Tokyo',zone:'Asia/Tokyo'},{name:'Singapore',zone:'Asia/Singapore'},{name:'New York',zone:'America/New_York'},{name:'London',zone:'Europe/London'},{name:'Sydney',zone:'Australia/Sydney'}];
  const formatters = new Map();
  function local(time,zone) {
    if (!formatters.has(zone)) formatters.set(zone,new Intl.DateTimeFormat('en-GB',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}));
    const p = Object.fromEntries(formatters.get(zone).formatToParts(new Date(time)).map(x=>[x.type,x.value]));
    return {date:`${p.year}-${p.month}-${p.day}`,day:p.weekday,minutes:Number(p.hour)*60+Number(p.minute),label:`${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}`};
  }
  function validDate(date) { return typeof date === 'string' && date >= '2000-01-01' && date <= '2099-12-31' && /^\d{4}-\d{2}-\d{2}$/.test(date) && Number.isFinite(Date.parse(date+'T00:00:00Z')) && new Date(date+'T00:00:00Z').toISOString().slice(0,10) === date; }
  function slots(date,selected,duration,start,end,holidays) {
    if (!validDate(date) || !Array.isArray(selected) || !selected.length || selected.length > cities.length || selected.some(c=>!c || !cities.some(k=>k.name===c.name&&k.zone===c.zone)) || new Set(selected.map(c=>c.name)).size!==selected.length || !(holidays instanceof Set) || holidays.size>200 || ![30,60,90].includes(duration) || !Number.isInteger(start) || !Number.isInteger(end) || start<0 || end>24 || start>=end) throw new Error('Choose a valid date, city and working-hour range.');
    const midnight=Date.parse(date+'T00:00:00Z'), result=[];
    for(let i=0;i<1440;i+=30){
      const time=midnight+i*60000;
      const allowed=selected.every(c=>{
        // Check each minute, including the last minute, so DST and midnight transitions are handled.
        for(let m=0;m<duration;m++){
          const l=local(time+m*60000,c.zone);
          if(['Sat','Sun'].includes(l.day)||l.minutes<start*60||l.minutes>=end*60||holidays.has(`${c.name}|${l.date}`)) return false;
        } return true;
      });
      if(allowed) result.push({utc:new Date(time).toISOString().slice(0,16).replace('T',' ')+'Z',local:selected.map(c=>local(time,c.zone).label+' – '+local(time+duration*60000,c.zone).label)});
    } return result;
  }
  function inventory(store,growth,buffer,cost) {
    if (!store || ![store.stock,store.delivery,store.demand].every(n=>Number.isInteger(n)&&n>=0&&n<=100000)||!Number.isFinite(growth)||growth< -100||growth>300||!Number.isFinite(buffer)||buffer<0||buffer>100||!Number.isFinite(cost)||cost<0||cost>10000) throw new Error('Check the input ranges.');
    const forecast=Math.round(store.demand*(1+growth/100)), available=store.stock+store.delivery;
    const unmet=Math.max(0,forecast-available),remaining=Math.max(0,available-forecast),extra=Math.max(0,forecast+Math.ceil(forecast*buffer/100)-available);
    return {...store,forecast,available,unmet,remaining,extra,holding:remaining*cost};
  }
  function csv(rows) {
    return rows.map(row=>row.map(v=>{
      let s=String(v??'');
      // Normalize only for detection; retain original text in the export.
      // Guard full-width operators, whitespace, control and format characters.
      if(typeof v==='string' && (/^[\t\r\n]/.test(s) || /^[\s\p{Cc}\p{Cf}]*[=+\-@\t\r\n]/u.test(s.normalize('NFKC')))) s="'"+s;
      return '"'+s.replace(/"/g,'""')+'"';
    }).join(',')).join('\r\n');
  }
  const api={markets,themes,classify,cities,local,validDate,slots,inventory,csv};
  if(typeof module==='object'&&module.exports) module.exports=api; else root.LabCore=api;
})(typeof window==='undefined'?globalThis:window);
