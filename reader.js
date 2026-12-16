const $=k=>document.getElementById(k),all=q=>Array.from(document.querySelectorAll(q));
let saved=new Set(),timer;
try{saved=new Set(JSON.parse(localStorage.getItem('papers-cn')||'[]'))}catch(e){}
function note(s){let n=$('toast');n.hidden=false;n.textContent=s;clearTimeout(timer);timer=setTimeout(()=>n.hidden=true,2300)}
function marks(){all('.book').forEach(el=>{let on=saved.has(el.dataset.doi);el.setAttribute('aria-pressed',on);el.setAttribute('aria-label',on?'取消收藏':'收藏论文');el.title=el.getAttribute('aria-label')})}
marks();
all('.book').forEach(el=>el.onclick=()=>{let id=el.dataset.doi;if(saved.has(id))saved.delete(id);else saved.add(id);try{localStorage.setItem('papers-cn',JSON.stringify([...saved]));note(saved.has(id)?'已收藏到当前浏览器':'已取消收藏')}catch(e){note('浏览器未允许保存，仅本次有效')}marks();if($('query'))filter()});
function filter(){
 let savedOnly=$('query').dataset.saved==='yes',q=$('query').value.toLowerCase().trim().split(/\s+/).filter(Boolean),n=0;
 all('.row').forEach(el=>{
 let match=(!savedOnly||saved.has(el.dataset.doi))&&(!$('topic').value||el.dataset.topic===$('topic').value)&&(!$('which').value||el.dataset.issue===$('which').value)&&q.every(w=>(el.textContent+' '+el.dataset.words).toLowerCase().includes(w));
 el.hidden=!match;if(match)n++});
 $('count').textContent='共 '+n+' 篇论文';$('empty').hidden=n>0;$('reset').hidden=!q.length&&!$('which').value&&!$('topic').value;
 $('empty').textContent=savedOnly&&saved.size===0?'还没有收藏。点击论文右侧的书签，就能在此重读。':'没有找到匹配的论文，请换个关键词或清除筛选。'
}
if($('query')){for(let k of ['query','topic','which'])$(k).addEventListener('input',filter);$('reset').onclick=()=>{for(let k of ['query','topic','which'])$(k).value='';filter()};filter();if(location.hash==='#query')$('query').focus()}
if($('copy')){
 $('copy').onclick=async()=>{let href=location.href.split('#')[0].split('?')[0].replace(/index\.html$/,'');try{await navigator.clipboard.writeText(href);note('已复制本期链接')}catch(e){window.prompt('复制本期链接',href)}};
 const size=on=>{document.documentElement.classList.toggle('big',on);$('size').textContent=on?'标准字号':'大字号';$('size').setAttribute('aria-pressed',on);try{localStorage.setItem('readerBig',on?'1':'0')}catch(e){}};
 try{size(localStorage.getItem('readerBig')==='1')}catch(e){}
 $('size').onclick=()=>size(!document.documentElement.classList.contains('big'));
 let menu=document.querySelector('.toc'),toggle=on=>{menu.open=true;menu.classList.toggle('show',on);document.body.classList.toggle('navopen',on);$('open').setAttribute('aria-expanded',on)};
 $('open').onclick=()=>toggle(true);menu.querySelector('summary').onclick=e=>{if(innerWidth<=900){e.preventDefault();toggle(false)}};all('.toc a').forEach(a=>a.onclick=()=>toggle(false));
 document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)});document.addEventListener('click',e=>{if(menu.classList.contains('show')&&!menu.contains(e.target)&&!$('open').contains(e.target))toggle(false)});
 const arts=all('article'),links=all('.toc a');function update(){let ix=0;arts.forEach((s,i)=>{if(s.getBoundingClientRect().top<innerHeight*.34)ix=i});let ratio=Math.max(0,Math.min(1,scrollY/(document.documentElement.scrollHeight-innerHeight)));if(ratio>.985)ix=arts.length-1;links.forEach((a,i)=>a.classList.toggle('sel',ix===i));$('progress').style.width=ratio*100+'%'}
 addEventListener('scroll',update,{passive:true});addEventListener('resize',()=>{if(innerWidth>900)toggle(false);update()});update()
}
addEventListener('pageshow',()=>{try{saved=new Set(JSON.parse(localStorage.getItem('papers-cn')||'[]'));marks();if($('query'))filter()}catch(e){}});
