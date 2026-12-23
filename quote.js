(function(){
const initial={
  socketSwap:45,
  socketNew:95,
  socketExternal:145,
  lightSwap:55,
  spotSwap:55,
  spotNew:80,
  securitySwap:85,
  switchSwap:35,
  eicrSmall:150,
  eicrMedium:195,
  minimum:80
};
const services=[
 {id:'socketSwap',label:'Replace existing double socket',desc:'Like for like, same position'},
 {id:'socketNew',label:'Add a new internal double socket',desc:'Standard access and suitable existing circuit'},
 {id:'socketExternal',label:'Add a new external socket',desc:'Weatherproof double socket; suitable existing circuit and straightforward cable route'},
 {id:'lightSwap',label:'Replace existing light fitting',desc:'Same position; standard fitting'},
 {id:'spotSwap',label:'Replace existing spotlight',desc:'Using existing suitable wiring'},
 {id:'spotNew',label:'Install a new spotlight',desc:'New downlight point; suitable circuit and accessible ceiling'},
 {id:'securitySwap',label:'Replace existing security light',desc:'Like for like, same position and suitable access'},
 {id:'switchSwap',label:'Replace existing light switch',desc:'Like for like, same position'}
];
const rates=Object.freeze({...initial}),qty=Object.fromEntries(services.map(s=>[s.id,0]));
const el=id=>document.getElementById(id);
const money=new Intl.NumberFormat('en-GB',{style:'currency',currency:'GBP'});
const withVAT = pence => Math.round(pence * 1.2);
function calc(){
 const items=[];let labour=0;
 for(const s of services){const n=qty[s.id],amount=Math.round(rates[s.id]*100)*n;if(n>0){items.push({label:n+' × '+s.label,amount});labour+=amount}}
 if(labour>0 && labour<Math.round(rates.minimum*100))items.push({label:'Minimum job charge adjustment',amount:Math.round(rates.minimum*100)-labour});
 if(el('eicr').value==='small')items.push({label:'EICR: up to 6 circuits',amount:Math.round(rates.eicrSmall*100)});
 if(el('eicr').value==='medium')items.push({label:'EICR: 7–10 circuits',amount:Math.round(rates.eicrMedium*100)});
 const reviews=[];
 if(el('eicr').value==='review')reviews.push('EICR: 11+ circuits / circuit count to confirm');
 if(el('consumer').checked)reviews.push('Consumer unit replacement');
 if(el('rewire').checked)reviews.push('Rewire or major installation');
 if(el('complex').checked)reviews.push('Access / wiring to confirm');
 return {items,reviews,amount:items.reduce((acc,x)=>acc+x.amount,0)};
}
function render(){
 for(const s of services){el('qty-'+s.id).textContent=qty[s.id];el('rate-'+s.id).textContent=money.format(withVAT(rates[s.id]*100)/100)+' each incl. VAT ('+money.format(rates[s.id])+' + VAT)'}
 const result=calc();
 el('total').textContent=result.items.length?money.format(withVAT(result.amount)/100):result.reviews.length?'Survey required':'£0.00';
 el('vatBreakdown').textContent=result.items.length?'Net: '+money.format(result.amount/100)+' · VAT (20%): '+money.format((withVAT(result.amount)-result.amount)/100):'';
 const ul=el('lines');ul.replaceChildren();
 if(!result.items.length){const li=document.createElement('li');li.textContent=result.reviews.length?'Unpriced work selected.':'Choose your work to get started.';ul.append(li)}
 for(const x of result.items){const li=document.createElement('li'),name=document.createElement('span'),amt=document.createElement('strong');name.textContent=x.label;amt.textContent=money.format(withVAT(x.amount)/100);li.append(name,amt);ul.append(li)}
 const review=el('review');
 review.hidden=!result.reviews.length;
 review.textContent=result.reviews.length?'Needs a quote: '+result.reviews.join('; ')+'. '+(result.items.length?'The subtotal above excludes unpriced work.':'No instant price available.'):'';
 const postcode=el('postcode').value.trim().toUpperCase(),notes=el('notes').value.trim();
 const validPostcode=/^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i.test(postcode);
 const active=(result.items.length>0||result.reviews.length>0)&&validPostcode;
 const parts=['Build Your Quote enquiry (not a booking)','Postcode: '+postcode];
 if(result.items.length){parts.push(...result.items.map(x=>x.label+': '+money.format(withVAT(x.amount)/100)+' incl. VAT'));parts.push('Net subtotal: '+money.format(result.amount/100),'VAT (20%): '+money.format((withVAT(result.amount)-result.amount)/100),'Guide total (incl. VAT): '+money.format(withVAT(result.amount)/100))}
 if(result.reviews.length)parts.push('Requires individual quote: '+result.reviews.join('; '));
 if(notes)parts.push('Notes: '+notes);
 parts.push('Please confirm scope and final cost.');
 const text=parts.join('\n');
 el('whatsapp').setAttribute('aria-disabled',String(!active));el('copy').disabled=!active;
 el('whatsapp').href=active?'https://wa.me/447388343961?text='+encodeURIComponent(text):'#';
 el('status').textContent=(result.items.length||result.reviews.length)&&!validPostcode?'Enter a valid UK postcode to prepare the enquiry.':'';
 return text;
}
for(const s of services){
 const row=document.createElement('div');row.className='service-row';
 row.innerHTML='<div><span class="service-name">'+s.label+'</span><span class="service-details">'+s.desc+'</span><span class="unit-price" id="rate-'+s.id+'"></span></div><div class="counter"><button type="button" aria-label="Remove one '+s.label+'" data-dec="'+s.id+'">−</button><output id="qty-'+s.id+'">0</output><button type="button" aria-label="Add one '+s.label+'" data-inc="'+s.id+'">+</button></div>';
 el('service-list').append(row);
}
el('service-list').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const id=b.dataset.inc||b.dataset.dec;if(!Object.prototype.hasOwnProperty.call(qty,id))return;qty[id]=Math.max(0,Math.min(100,qty[id]+(b.dataset.inc?1:-1)));render()});
for(const id of ['eicr','consumer','rewire','complex','postcode','notes'])el(id).addEventListener('input',render);
el('whatsapp').addEventListener('click',e=>{if(el('whatsapp').getAttribute('aria-disabled')==='true')e.preventDefault()});
el('copy').onclick=async()=>{try{await navigator.clipboard.writeText(render());el('status').textContent='Enquiry copied.'}catch{el('status').textContent='Clipboard unavailable. Use the WhatsApp enquiry instead.'}};
render();
})();
