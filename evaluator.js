/* Local heuristic, not a PoE damage simulator. */
(function(root){
'use strict';
const norm=s=>String(s||'').toLowerCase().replace(/ä/g,'a').replace(/ö/g,'o').replace(/ü/g,'u').replace(/ß/g,'ss').replace(/[–—−]/g,'-').replace(/(\d),(\d)/g,'$1.$2');
const types={physical:/physisch|physical/,fire:/feuer|fire/,cold:/kalte|cold/,lightning:/blitz|lightning/,chaos:/chaos/};
const names={physical:'Physisch',fire:'Feuer',cold:'Kälte',lightning:'Blitz',chaos:'Chaos',life:'Maximales Leben',mana:'Maximales Mana',armour:'Rüstung',evasion:'Ausweichen',es:'Energieschild',fireRes:'Feuerwiderstand',coldRes:'Kältewiderstand',lightningRes:'Blitzwiderstand',chaosRes:'Chaoswiderstand',move:'Bewegungsgeschwindigkeit',spell:'Zauberschaden',attack:'Angriffsschaden',minion:'Dienerschaden',cast:'Zaubergeschwindigkeit',skill:'Passende Fertigkeitsstufen',crit:'Globale kritische Trefferchance',elemental:'Elementarschaden',focus:'Passender Schadensbonus',weapon:'Gewichteter Waffenschaden pro Sekunde',aps:'Angriffe pro Sekunde',baseCrit:'Waffen-Kritchance',accuracy:'Treffsicherheit'};
function parse(text,build={},slot='main'){
 const raw=String(text||'').split(/\n/).map(x=>x.trim()).filter(Boolean), v={}, lines=[], unknown=[], base={}, res={}, local=[], mode=build.mode||'', focus=Object.keys(types).find(k=>types[k].test(norm(build.focus))), martial=slot==='main'&&mode==='attack';let req=0,unique=false,conditional=false,aps=0,weaponType='';
 const kinds={bow:/\b(bogen|bow|longbow|shortbow)\b/,crossbow:/armbrust|crossbow/,wand:/zauberstab|\bwand\b/,staff:/kampfstab|quarterstaff|\bstaff\b|\bstab\b/,mace:/streitkolben|mace|keule/,spear:/speer|spear/,sword:/schwert|sword/,axe:/\baxt\b|\baxe\b/,sceptre:/zepter|sceptre|scepter/};
 const add=(k,n)=>{v[k]=(v[k]||0)+n;};
 for(const original of raw){const s=norm(original), nums=s.match(/\d+(?:\.\d+)?/g)?.map(Number)||[], n=nums[0]; const signed=/[-]\s*\d/.test(s)?-n:n;let hit=false;
 if(/\b(unique|einzigartig)\b/.test(s))unique=true;
 if(!nums.length){for(const [k,r] of Object.entries(kinds))if(r.test(s))weaponType=k;continue;}
 if(/requires|erfordert|benotigt|voraussetzung/.test(s)){const m=s.match(/(?:level|stufe)\s*[: ]?\s*(\d+)/)||s.match(/(\d+)\s*(?:level|stufe)/);if(m)req=Number(m[1]);lines.push(original);if(/str|dex|int|starke|geschick|intelligenz/.test(s))lines.push('Attributanforderungen separat prüfen.');continue;}
 if(/(?:item level|gegenstandsstufe|qualitat|quality|rarity|seltenheit|socket|sockel)/.test(s))continue;
 if(/(?:while|if you|when|recently|against|on kill|wahrend|wenn|falls|beim|gegen|pro )/.test(s)&&!/per second|pro sekunde/.test(s)){unknown.push(original);conditional=true;continue;}
 const typ=Object.keys(types).find(k=>types[k].test(s));
 if(martial&&typ&&/^(?:physischer? schaden|physical damage|elemental damage|elementarschaden|feuerschaden|fire damage|kalteschaden|cold damage|blitzschaden|lightning damage|chaosschaden|chaos damage)\s*:/.test(s)&&nums.length>=2){base[typ]=(nums[0]+nums[1])/2;hit=true;}
 else if(martial&&/attacks per second|angriffe pro sekunde/.test(s)&&!s.includes('%')){aps=n;hit=true;}
 else if(martial&&/^(?:critical hit chance|critical strike chance|kritische trefferchance)\s*:/.test(s)){add('baseCrit',n);hit=true;}
 else if(mode==='attack'&&/accuracy rating|treffsicherheit|genauigkeit/.test(s)&&!s.includes('%')){add('accuracy',signed);hit=true;}
 else if(/widerstand|resistance/.test(s)&&s.includes('%')){if(/all.*element|alle.*element|allen.*element|all elemental/.test(s)){for(const t of ['fire','cold','lightning'])res[t]=(res[t]||0)+signed;hit=true;}else if(typ&&typ!=='physical'){res[typ]=(res[typ]||0)+signed;hit=true;}}
 else if(/maximal.*leben|maximum life/.test(s)&&!s.includes('%')){add('life',signed);hit=true;}
 else if(/maximal.*mana|maximum mana/.test(s)&&!s.includes('%')){add('mana',signed);hit=true;}
 else if(/^(?:rustung|armour|ausweichwert|ausweichen|evasion(?: rating)?|energieschild|energy shield)\s*:/.test(s)&&!s.includes('%')){add(/rustung|armour/.test(s)?'armour':/ausweich|evasion/.test(s)?'evasion':'es',n);hit=true;}
 else if(/bewegungsgeschwindigkeit|movement speed/.test(s)&&s.includes('%')){add('move',signed);hit=true;}
 else if(/(?:level|stufe).*?(?:skill|fertigkeit|gem|gemme)|(?:skill|fertigkeit|gem|gemme).*?(?:level|stufe)/.test(s)&&/\+/.test(s)){if(/all skills|all skill gems|allen? fertigkeiten|aller fertigkeiten/.test(s)||mode==='spell'&&/spell|zauber/.test(s)||mode==='minion'&&/minion|diener/.test(s)||mode==='attack'&&/attack|angriff/.test(s)||focus&&typ===focus){add('skill',signed);hit=true;}}
 else if(/minion.*damage|diener.*schaden|schaden.*diener/.test(s)&&s.includes('%')){if(mode==='minion'){add('minion',signed);hit=true;}}
 else if(/spell damage|zauberschaden/.test(s)&&s.includes('%')){if(mode==='spell'){add('spell',signed);hit=true;}}
 else if(/cast speed|zaubergeschwindigkeit|wirkgeschwindigkeit/.test(s)&&s.includes('%')){if(mode==='spell'){add('cast',signed);hit=true;}}
 else if(/attack damage|angriffsschaden/.test(s)&&s.includes('%')){if(mode==='attack'){add('attack',signed);hit=true;}}
 else if(/global.*critical|global.*kritisch/.test(s)&&s.includes('%')){if(mode!=='minion'){add('crit',signed);hit=true;}}
 else if(/elemental damage|elementarschaden/.test(s)&&s.includes('%')&&['fire','cold','lightning'].includes(focus)&&mode!=='minion'){add('elemental',signed);hit=true;}
 else if(typ&&typ===focus&&/damage|schaden/.test(s)&&s.includes('%')&&mode!=='minion'&&!martial){add('focus',signed);hit=true;}
 else if(martial&&/damage|schaden|attack speed|angriffsgeschwindigkeit/.test(s)){local.push(original);continue;}
 if(hit)lines.push(original);else if(!/^(?:rarity|seltenheit)/.test(s))unknown.push(original);
 }
 for(const [k,n] of Object.entries(res))v[k+'Res']=n;
 if(martial&&aps>0&&Object.keys(base).length){let d=0;for(const [k,n] of Object.entries(base))d+=n*(k===focus?1.25:k==='physical'?1:0.8);v.weapon=d*aps;}else unknown.push(...local);
 return {v,lines,unknown,req,unique,conditional,weaponType,raw,base,aps};
}
function evaluate(candidate,current,build,slot){
 const a=parse(candidate,build,slot),b=current?parse(current,build,slot):null,pros=[],cons=[],weights={life:.12,mana:.025,armour:.018,evasion:.018,es:.025,fireRes:.28,coldRes:.28,lightningRes:.28,chaosRes:.35,move:.7,spell:.4,attack:.4,minion:.45,cast:.5,skill:8,crit:.12,elemental:.35,focus:.4,weapon:.6,baseCrit:.6,accuracy:.018};
 const d=norm(build.defense);if(/energieschild|energy shield/.test(d))weights.es=.10;if(/ausweich|evasion/.test(d))weights.evasion=.04;if(/rustung|armour/.test(d))weights.armour=.04;
 const result={item_name:'Neuer Gegenstand',recognized_stats:a.raw,pros,cons,score:null,verdict:'uncertain',summary:'Noch keine sichere Empfehlung möglich.',uncertainty:'Lokale Faustregeln; nicht erkannte oder besondere Effekte, Attributanforderungen, Widerstandsgrenzen und passive Fertigkeiten können das Ergebnis ändern.'};
 if(a.req&&!build.level){result.summary='Bitte dein Charakterlevel hinterlegen, um die Levelanforderung zu prüfen.';return result;}
 if(a.req&&build.level&&a.req>Number(build.level)){result.verdict='downgrade';result.summary='Noch nicht tragbar: benötigt Level '+a.req+'.';cons.push('Levelanforderung nicht erfüllt.');return result;}
 if(!build.mode){result.summary='Wähle im Build zuerst Angriff, Zauber oder Diener.';return result;}
 if(a.unique||b?.unique||a.conditional||b?.conditional){result.summary='Besondere Effekte oder Anforderungen erkannt. Bitte im Spiel prüfen.';}
 if(a.weaponType&&b?.weaponType&&a.weaponType!==b.weaponType){result.summary='Andere Waffenart: prüfe, ob deine Hauptfähigkeit damit funktioniert.';return result;}
 if(!Object.keys(a.v).length||b&&!Object.keys(b.v).length){result.summary='Zu wenige auswertbare Werte. Prüfe den erkannten Text oder ergänze die Vergleichsausrüstung.';return result;}
 if(!b){result.verdict='fit';result.summary='Passende Werte erkannt; ohne bisherige Ausrüstung ist kein Upgrade-Vergleich möglich.';for(const [k,n] of Object.entries(a.v))if(n>0)pros.push((names[k]||k)+': '+Math.round(n*10)/10);if(a.unique||a.conditional||a.unknown.length)result.verdict='uncertain';return result;}
 let delta=0,base=0;for(const k of new Set([...Object.keys(a.v),...Object.keys(b.v)])){const x=a.v[k]||0,y=b.v[k]||0,w=weights[k]||0;if(!w)continue;delta+=(x-y)*w;base+=Math.abs(y)*w;if(Math.abs(x-y)>.01)(x>y?pros:cons).push(`${names[k]||k}: ${Math.round(y*10)/10} → ${Math.round(x*10)/10}`);}
 result.score=Math.round(Math.max(0,Math.min(100,50+40*delta/Math.max(base,10))));
 if(a.unique||b.unique||a.conditional||b.conditional||a.unknown.length||b.unknown.length||(slot==='main'&&build.mode==='attack'&&(!a.v.weapon||!b.v.weapon))){result.score=null;result.summary='Bekannte Werte verglichen, aber unvollständige oder besondere Angaben verhindern eine sichere Empfehlung.';if(a.unknown.length)result.uncertainty+=' Nicht bewertet: '+a.unknown.slice(0,5).join(' · ');return result;}
 if(cons.length&&pros.length){result.verdict='sidegrade';result.summary='Abwägen: Der Gegenstand verbessert manche Werte, verschlechtert aber andere.';}
 else if(delta>0.01){result.verdict='upgrade';result.summary='Die erkannten, gewichteten Werte sind besser als bisher.';}
 else if(delta<-.01){result.verdict='downgrade';result.summary='Die erkannten, gewichteten Werte sind schlechter als bisher.';}
 else{result.verdict='sidegrade';result.summary='Die erkannten Werte sind ungefähr gleich.';}return result;
}
root.ExileEvaluator={parse,evaluate};
})(globalThis);
