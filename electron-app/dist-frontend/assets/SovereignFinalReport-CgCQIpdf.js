import{p as w,s as g,q as e,F as ee,k as P,d as F,T as H}from"./index-Ci-JfSyi.js";import{C as G}from"./check-6Q3XHpzj.js";import{C as se}from"./copy-CrvU-egr.js";import{I as te}from"./info-BZIHLq9-.js";import{S as ae}from"./shield-check-DBPq2PZK.js";/**
 * @license lucide-react v0.546.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const re=[["path",{d:"m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526",key:"1yiouv"}],["circle",{cx:"12",cy:"8",r:"6",key:"1vp47v"}]],ne=w("award",re);/**
 * @license lucide-react v0.546.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const de=[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z",key:"1rqfz7"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4",key:"tnqrlb"}],["path",{d:"M10 12a1 1 0 0 0-1 1v1a1 1 0 0 1-1 1 1 1 0 0 1 1 1v1a1 1 0 0 0 1 1",key:"1oajmo"}],["path",{d:"M14 18a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1 1 1 0 0 1-1-1v-1a1 1 0 0 0-1-1",key:"mpwhp6"}]],le=w("file-json",de);/**
 * @license lucide-react v0.546.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ie=[["path",{d:"M15.707 21.293a1 1 0 0 1-1.414 0l-1.586-1.586a1 1 0 0 1 0-1.414l5.586-5.586a1 1 0 0 1 1.414 0l1.586 1.586a1 1 0 0 1 0 1.414z",key:"nt11vn"}],["path",{d:"m18 13-1.375-6.874a1 1 0 0 0-.746-.776L3.235 2.028a1 1 0 0 0-1.207 1.207L5.35 15.879a1 1 0 0 0 .776.746L13 18",key:"15qc1e"}],["path",{d:"m2.3 2.3 7.286 7.286",key:"1wuzzi"}],["circle",{cx:"11",cy:"11",r:"2",key:"xmgehs"}]],oe=w("pen-tool",ie);/**
 * @license lucide-react v0.546.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ce=[["path",{d:"M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2",key:"143wyd"}],["path",{d:"M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6",key:"1itne7"}],["rect",{x:"6",y:"14",width:"12",height:"8",rx:"1",key:"1ue0tg"}]],xe=w("printer",ce),fe=({intent:f,systemType:h,locale:t,answers:I,questions:T,decisions:j,constitution:d,blueprint:l,forecast:r,comparison:p,ratifierName:C})=>{const[u,Y]=g.useState("summary"),[k,D]=g.useState(!1),[v,V]=g.useState([]),[N,O]=g.useState(""),[o,E]=g.useState(null),[S,L]=g.useState(!1),[$,R]=g.useState(""),z=async()=>{try{const a=await(await fetch("/api/ai/export-markdown",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({intent:{rawIntent:f,projectName:h},constitution:d,blueprint:l,forecast:r,decisions:j})})).text(),c=new Blob([a],{type:"text/markdown; charset=utf-8"}),i=URL.createObjectURL(c),x=document.createElement("a"),b=new Date().toISOString().slice(0,10);x.href=i,x.download=`CAEOS-Constitution-${b}.md`,x.click(),URL.revokeObjectURL(i)}catch{alert("Markdown export failed")}},B=async()=>{if(d)try{const s=await fetch("/api/ai/export-schema",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({constitution:d,projectName:h,systemType:h})}),{schema:a,filename:c}=await s.json(),i=new Blob([JSON.stringify(a,null,2)],{type:"application/json"}),x=URL.createObjectURL(i),b=document.createElement("a");b.href=x,b.download=c||"constitution.schema.json",b.click(),URL.revokeObjectURL(x)}catch{alert("Export failed")}},_=async()=>{if(N.trim()){L(!0),R(""),E(null);try{const a=await(await fetch("/api/ai/amend",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({intent:f,systemType:h,amendmentRequest:N,constitution:d,blueprint:l,decisions:j})})).json();E(a)}catch(s){console.error("[SovereignFinalReport] Amendment API error:",s),E(null);const a=s instanceof Error?s.message:String(s);alert(t==="ar"?`⚠️ فشل الاتصال بمحرك التدقيق: ${a}
تحقق من اتصالك بالإنترنت وأعد المحاولة.`:`⚠️ Amendment audit engine unreachable: ${a}
Please check your connection and try again.`)}finally{L(!1)}}},J=()=>{if(!o)return;const s={request:N,...o};V(a=>[...a,s]),O(""),E(null),R(t==="ar"?"✅ تم الاعتماد السيادي للمقترح الجديد، وجرى فحص سلامته وتصنيفه، وإدراجه فوراً في مصفوفة طبقات الكود والأقسام بنجاح!":"✅ Sovereign ratification completed. The custom amendment has been successfully merged into the technical blueprint specification list."),setTimeout(()=>R(""),5e3)},K=()=>{let s="";s+=`
      <div class="slide active-slide" id="slide-1">
        <div class="flex flex-col items-center justify-center h-full text-center px-6">
          <span class="text-xs uppercase tracking-[0.4em] text-emerald-400 font-bold mb-4 font-mono">OFFICIAL DECOUPLED SYSTEMS PRESENTATION DECK</span>
          <h1 class="text-4xl md:text-5xl font-black text-white leading-tight uppercase mb-6 font-sans">
            ${t==="ar"?"مشروع ميثاق الحوكمة وسلامة النظم":"Sovereign Framework System Integration Conformance Deck"}
          </h1>
          <p class="text-sm text-gray-400 max-w-2xl mb-12 leading-relaxed">
            ${t==="ar"?`تحليل البنية ومواصفات الكود المعمارية المعدة خصيصاً لطلبك: "${f}"`:`Comprehensive design directives, system blueprint, and ratified laws generated for project: "${f}"`}
          </p>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-left font-mono text-xs text-gray-300 w-full max-w-xl p-6 bg-black/40 border border-emerald-500/20 rounded-xl">
            <div><span class="text-gray-500">DIGNITARY RATIFIER:</span> <strong class="text-white">${C||"SYSTEM STANDARD"}</strong></div>
            <div><span class="text-gray-500">SYSTEM ARCHITECTURE:</span> <strong class="text-emerald-400 uppercase">${h}</strong></div>
            <div><span class="text-gray-500">COMPLIANCE STATS:</span> <strong class="text-emerald-400 font-bold">100% RATIFIED (CAEOS 2026)</strong></div>
            <div><span class="text-gray-500">CONSTITUTION SIGNATURE:</span> <strong class="text-zinc-400 font-bold truncate block">${(d==null?void 0:d.hash)||"CAEOS-PENDING"}</strong></div>
          </div>
        </div>
      </div>
    `;const a=(T||[]).map(n=>{const m=I[n.id],A=(n.options||[]).find(Z=>Z.value===m);return`
        <div class="p-4 rounded-lg bg-black/30 border border-emerald-950/40 space-y-2 text-left">
          <div class="text-[10px] font-mono text-emerald-400 uppercase">Question: ${n.titleEn||"Interrogatory Question"}</div>
          <div class="text-xs font-bold text-white">Selection: ${A?A.textEn:m||"Default Conformance"}</div>
          <p class="text-[10.5px] text-gray-400 font-sans mt-1">Impact: ${A?A.rationaleEn:"N/A"}</p>
        </div>
      `}).join("");s+=`
      <div class="slide" id="slide-2">
        <div class="flex flex-col justify-center h-full px-8 md:px-16 py-8">
          <div class="mb-4">
            <span class="text-xs uppercase tracking-widest text-emerald-400 font-bold font-mono">[STAGE 1: GENERATIVE DEVIATIONS & SELECTIONS]</span>
            <h2 class="text-2xl font-black text-white mt-1">${t==="ar"?"خيارات دراسة استجواب البنية التفاعلية":"Genesis Choices & Architectural Decisions Matrix"}</h2>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[60vh] overflow-y-auto pr-2">
            ${a}
          </div>
        </div>
      </div>
    `;const c=((d==null?void 0:d.laws)||[]).map((n,m)=>`
        <div class="p-4 rounded-lg bg-[#060a14] border border-emerald-500/10 space-y-2 text-left">
          <div class="flex justify-between items-center">
            <span class="text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-400 px-2 py-0.5 rounded uppercase">${n.category}</span>
            <span class="text-xs text-gray-500 font-mono">#0${m+1}</span>
          </div>
          <h4 class="text-xs font-bold text-white font-mono">${n.id}: ${n.titleEn}</h4>
          <p class="text-[11px] text-gray-300 font-sans leading-relaxed mt-1">${n.descriptionEn}</p>
          <p class="text-[10px] text-gray-400 italic">Relevance: ${n.relevanceEn}</p>
        </div>
      `).join("");s+=`
      <div class="slide" id="slide-3">
        <div class="flex flex-col justify-center h-full px-8 md:px-16 py-8">
          <div class="mb-4">
            <span class="text-xs uppercase tracking-widest text-emerald-400 font-bold font-mono">[STAGE 2: THE SIGNED DIGITAL CONSTITUTION]</span>
            <h2 class="text-2xl font-black text-white mt-1">${t==="ar"?"قوانين الدستور المبرم ومواد الحماية الأربعة":"Ratified Legislative Directives & Critical Rules"}</h2>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[60vh] overflow-y-auto pr-2">
            ${c}
          </div>
        </div>
      </div>
    `;const i=((l==null?void 0:l.folders)||[]).map(n=>`
      <div class="flex items-center gap-2 text-gray-300 font-mono text-xs">
        <span class="text-emerald-500">📂</span>
        <span class="font-semibold">${n}</span>
      </div>
    `).join(""),x=[...(l==null?void 0:l.files)||[],...v.flatMap(n=>n.proposedFilesUpdates||[])].map(n=>`
      <div class="p-3 rounded-lg bg-black/40 border border-zinc-800 space-y-1 text-left text-xs font-mono">
        <div class="text-emerald-400 font-bold">${n.path}</div>
        <p class="text-[10px] text-gray-400 font-sans">${t==="ar"?n.purposeAr:n.purposeEn}</p>
      </div>
    `).join("");s+=`
      <div class="slide" id="slide-4">
        <div class="flex flex-col justify-center h-full px-8 md:px-16 py-8">
          <div class="mb-4">
            <span class="text-xs uppercase tracking-widest text-emerald-400 font-bold font-mono">[STAGE 3: THE 11-MODULE BLUEPRINT AND INDEXES]</span>
            <h2 class="text-2xl font-black text-white mt-1">${t==="ar"?"الهيكل المعتمد وقائمة المحتويات وتدفق البيانات":"Canonical Directives File list & Conforming Tree"}</h2>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-12 gap-6 max-h-[60vh] overflow-y-auto pr-2">
            <div class="md:col-span-4 space-y-3">
              <h4 class="text-xs uppercase font-mono text-emerald-400 font-bold border-b border-emerald-950/20 pb-1.5">[Directory Structure]</h4>
              <div class="space-y-2 max-h-[50vh] overflow-y-auto">
                ${i}
              </div>
            </div>
            <div class="md:col-span-8 space-y-3">
              <h4 class="text-xs uppercase font-mono text-emerald-400 font-bold border-b border-emerald-950/20 pb-1.5">[Conformed Source Files INDEX]</h4>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[50vh] overflow-y-auto pr-1">
                ${x}
              </div>
            </div>
          </div>
        </div>
      </div>
    `;let b="";r&&(b=[{name:"System Health Score",val:r.healthScore},{name:"Technical Debt",val:r.technicalDebt},{name:"Raw Security Risk",val:r.securityRisk},{name:"Downstream Stability",val:r.agentStability},{name:"Maintainability index",val:r.maintainabilityIndex}].map(m=>`
        <div class="p-4 rounded-xl border border-emerald-950/30 bg-[#060a14] space-y-2 text-left">
          <div class="flex justify-between items-center">
            <span class="text-xs font-bold text-white font-mono">${m.name}</span>
            <span class="text-xs font-mono font-bold text-emerald-400">${m.val.score}%</span>
          </div>
          <div class="h-1.5 bg-zinc-950 rounded-full overflow-hidden">
            <div class="h-full bg-emerald-500" style="width: ${m.val.score}%"></div>
          </div>
          <p class="text-[10px] text-gray-400 mt-1">${t==="ar"?m.val.detailsAr:m.val.detailsEn}</p>
        </div>
      `).join("")),s+=`
      <div class="slide" id="slide-5">
        <div class="flex flex-col justify-center h-full px-8 md:px-16 py-8">
          <div class="mb-4">
            <span class="text-xs uppercase tracking-widest text-emerald-400 font-bold font-mono">[STAGE 4: SYSTEMS INTEGRITY SECURITY AUDITING]</span>
            <h2 class="text-2xl font-black text-white mt-1">${t==="ar"?"مستويات الأمان ومؤشرات الديون التقنية والتحميل":"Security Threshold Index & Future Debt Prognosis"}</h2>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 max-h-[60vh] overflow-y-auto">
            ${b}
          </div>
        </div>
      </div>
    `;let M="";p&&(M=p.dimensions.map(n=>`
        <div class="p-4 rounded-xl border border-zinc-800/40 bg-zinc-950/30 text-xs text-left space-y-2">
          <div class="flex justify-between font-mono font-bold">
            <span class="text-white">${t==="ar"?n.nameAr:n.nameEn}</span>
            <span class="text-emerald-400">Score: ${n.conformingScore}%</span>
          </div>
          <div class="space-y-1.5 font-mono text-[9.5px] text-gray-500">
            <div class="flex justify-between"><span>Legacy Monolith</span> <span>${n.monolithScore}%</span></div>
            <div class="flex justify-between"><span>Direct Serverless</span> <span>${n.cloudNativeScore}%</span></div>
            <div class="flex justify-between text-emerald-400 font-bold"><span>Covenant Decoupled (CAEOS)</span> <span>${n.conformingScore}%</span></div>
          </div>
          <p class="text-[10px] text-gray-400 font-sans leading-relaxed pt-1">${t==="ar"?n.contextAr:n.contextEn}</p>
        </div>
      `).join("")),s+=`
      <div class="slide" id="slide-6">
        <div class="flex flex-col justify-center h-full px-8 md:px-16 py-8">
          <div class="mb-4">
            <span class="text-xs uppercase tracking-widest text-emerald-400 font-bold font-mono">[RED-TEAM COMPETITIVE SECURITY SANDBOX]</span>
            <h2 class="text-2xl font-black text-white mt-1">${t==="ar"?"تحليل الأبعاد ونمذجة خروقات الأنظمة المتنافسة":"Architectural Comparative Isolation Metrics"}</h2>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[60vh] overflow-y-auto pr-2">
            ${M}
          </div>
        </div>
      </div>
    `;const W=v.length>0?v.map((n,m)=>`
          <div class="p-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 space-y-3 text-left">
            <div class="flex justify-between items-center">
              <span class="text-xs font-mono font-bold text-white">AMENDMENT NODE #${m+1}</span>
              <span class="text-[10px] uppercase font-mono tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded px-1.5 py-0.5">${n.status}</span>
            </div>
            <p class="text-xs font-bold text-emerald-400">"${n.request}"</p>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[10.5px] text-gray-300">
              <div>
                <span class="text-gray-500">TECHNICAL DECISION:</span>
                <p class="font-sans font-bold text-white">${t==="ar"?n.decisionAr:n.decisionEn}</p>
              </div>
              <div>
                <span class="text-gray-500">CONSTITUTION IMPACT:</span>
                <p class="font-sans text-gray-400">${t==="ar"?n.constitutionImpactAr:n.constitutionImpactEn}</p>
              </div>
            </div>
          </div>
        `).join(""):`
        <div class="col-span-2 text-center py-16 text-gray-500 font-sans text-sm border border-dashed border-zinc-800 rounded-xl">
          ${t==="ar"?"لا توجد تعديلات مبرمة مدخلة لهذا الميثاق الفني حتى الآن.":"No custom strategic amendments were ratified throughout the lifecycle negotiations."}
        </div>
      `;s+=`
      <div class="slide" id="slide-7">
        <div class="flex flex-col justify-center h-full px-8 md:px-16 py-8">
          <div class="mb-4">
            <span class="text-xs uppercase tracking-widest text-emerald-400 font-bold font-mono">[NEGOTIATION PHASE: CUSTOM RATIFIED AMENDMENTS]</span>
            <h2 class="text-2xl font-black text-white mt-1">${t==="ar"?"التعديلات والتحسينات المخصصة المبرمة بطلب المستخدم":"Dynamic Negotiated Engineering Amendments & Custom Modules"}</h2>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[60vh] overflow-y-auto pr-2">
            ${W}
          </div>
        </div>
      </div>
    `;const X=`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Sovereign System Alignment Presentation Deck</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;700;900&family=JetBrains+Mono:wght@400;700&display=swap" rel="stylesheet">
  <script src="https://cdn.tailwindcss.com"><\/script>
  <style>
    body {
      font-family: "Inter", sans-serif;
      background-color: #03050f;
    }
    .slide {
      display: none;
      height: 100vh;
      animation: fadeIn 0.4s ease-in-out forwards;
    }
    .active-slide {
      display: block;
    }
    .progress-bar {
      transition: width 0.3s ease;
    }
    @keyframes fadeIn {
      from { opacity: 0; transform: scale(0.98); }
      to { opacity: 1; transform: scale(1); }
    }
    ::-webkit-scrollbar {
      width: 6px;
    }
    ::-webkit-scrollbar-track {
      background: #02040b;
    }
    ::-webkit-scrollbar-thumb {
      background: #10b98133;
      border-radius: 4px;
    }
    ::-webkit-scrollbar-thumb:hover {
      background: #10b981aa;
    }
  </style>
</head>
<body class="text-white select-none overflow-hidden h-screen flex flex-col justify-between">

  <!-- Interactive top nav HUD -->
  <header class="p-6 bg-gradient-to-b from-[#060a17] to-transparent border-b border-emerald-500/10 flex items-center justify-between text-xs font-mono">
    <div class="flex items-center gap-3">
      <span class="h-2 w-2 rounded-full bg-emerald-500 animate-ping"></span>
      <span class="text-emerald-400 font-bold uppercase tracking-widest">CAEOS 2026 Sovereign Audit Presentation</span>
    </div>
    <div class="text-gray-400">Slide <span id="current-slide-label" class="text-white font-bold">1</span> / <span id="total-slides-label" class="text-gray-500">7</span></div>
  </header>

  <!-- Interactive slide display canvas -->
  <main class="flex-grow">
    ${s}
  </main>

  <!-- Bottom interactive dashboard controls HUD -->
  <footer class="p-6 bg-gradient-to-t from-[#02040a] to-transparent border-t border-emerald-500/10 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-[11px] text-gray-500">
    <div>
      ${t==="ar"?"وثيقة عرض تقديمي تفاعلية سيادية مستقلة":"SOVEREIGN SYSTEM ARCHITECTURE REPORT • INTERACTIVE DECK"}
    </div>
    
    <div class="flex items-center gap-4">
      <button onclick="prevSlide()" class="px-4 py-2 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 transition-all font-bold cursor-pointer">
        &larr; Prev
      </button>

      <button id="autoplay-btn" onclick="togglePlay()" class="px-4 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-gray-300 transition-all border border-zinc-800 font-bold cursor-pointer">
         Play Auto
      </button>

      <button onclick="nextSlide()" class="px-4 py-2 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-400/40 transition-all font-bold cursor-pointer">
        Next &rarr;
      </button>
    </div>

    <div class="text-right flex items-center gap-2">
      <span class="text-emerald-500">✔</span> Conforming Core
    </div>
  </footer>

  <!-- HUD indicator progress timeline bar -->
  <div class="w-full bg-zinc-950 h-1">
    <div id="timeline" class="h-full bg-emerald-500 progress-bar" style="width: 14.28%"></div>
  </div>

  <script>
    let currentSlide = 1;
    const totalSlides = 7;
    let autoInterval = null;

    function updateHUD() {
      // Hide all slides
      document.querySelectorAll('.slide').forEach(s => s.classList.remove('active-slide'));
      // Show active slide
      const activeObj = document.getElementById('slide-' + currentSlide);
      if (activeObj) activeObj.classList.add('active-slide');

      // Update Labels
      document.getElementById('current-slide-label').innerText = currentSlide;
      
      // Update Progress Timeline
      const progressPercent = (currentSlide / totalSlides) * 100;
      document.getElementById('timeline').style.width = progressPercent + '%';
    }

    function nextSlide() {
      if (currentSlide < totalSlides) {
        currentSlide++;
      } else {
        currentSlide = 1; // loop
      }
      updateHUD();
    }

    function prevSlide() {
      if (currentSlide > 1) {
        currentSlide--;
      } else {
        currentSlide = totalSlides;
      }
      updateHUD();
    }

    function togglePlay() {
      const btn = document.getElementById('autoplay-btn');
      if (autoInterval) {
        clearInterval(autoInterval);
        autoInterval = null;
        btn.innerText = 'Play Auto';
        btn.classList.replace('bg-emerald-500/10', 'bg-zinc-950');
        btn.classList.replace('text-emerald-400', 'text-gray-300');
      } else {
        autoInterval = setInterval(nextSlide, 5000);
        btn.innerText = 'PAUSE';
        btn.classList.replace('bg-zinc-950', 'bg-emerald-500/10');
        btn.classList.replace('text-gray-300', 'text-emerald-400');
      }
    }

    // Keyboard support
    document.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === ' ') {
        nextSlide();
      } else if (e.key === 'ArrowLeft') {
        prevSlide();
      }
    });

    // Init
    updateHUD();
  <\/script>
</body>
</html>`,q=new Blob([X],{type:"text/html"}),U=URL.createObjectURL(q),y=document.createElement("a");y.href=U,y.download='Sovereign_System_Deck_${ratifierName || "Presentation"}.html',document.body.appendChild(y),y.click(),document.body.removeChild(y),URL.revokeObjectURL(U)},Q=()=>{let s=`================================================================================
🏛️ SOVEREIGN DIGITAL SYSTEM CONFORMANCE AUDIT & ARCHITECTURAL REPORT (CAEOS 2026)
================================================================================
PROJECT INTENT: "${f}"
PRIMARY ARCHITECTURAL GROUP: ${h.toUpperCase()}
DIGNITARY RATIFIER: ${C.toUpperCase()}
CONSTITUTION SIGNATURE HASH: ${(d==null?void 0:d.hash)||"CAEOS-PENDING-UNRESOLVED"}
REPORTING TIMESTAMP: ${new Date().toISOString()}

--------------------------------------------------------------------------------
1. EXECUTIVE SUMMARY & GENESIS DETAILS
--------------------------------------------------------------------------------
This document solidifies the technical, quality, and regulatory laws established to protect this digital framework from architectural sprawl, unproxied database exposure, and multi-agent development drift.

Selected Interogatory Choices:
${(T||[]).map((a,c)=>{const i=I[a.id],x=(a.options||[]).find(b=>b.value===i);return`- Question: ${a.titleEn||"Interrogatory Question"}
  * Selection: ${x?x.textEn:i||"Default Conformance"}
  * Rationale: ${x?x.rationaleEn:"N/A"}`}).join(`

`)}

--------------------------------------------------------------------------------
2. TECHNICAL ARCHITECTURE RECOMMENDATIONS MATRIX
--------------------------------------------------------------------------------
${(j||[]).map(a=>{const c=(a.options||[]).find(i=>i.recommended);return`- Node Sector: ${(a.nodeName||a.nodeId||"").toUpperCase()}
  * Recommeded Component: ${c?c.name:"N/A"} (Score: ${c?c.score:0}%)
  * Conformance Rationale: ${a.rationaleEn}`}).join(`

`)}

--------------------------------------------------------------------------------
3. THE RATIFIED SOVEREIGN CONSTITUTION
--------------------------------------------------------------------------------
Articles of Law:
${d==null?void 0:d.laws.map((a,c)=>`[ARTICLE ${c+1}] ID: ${a.id} - ${a.titleEn} (${a.category.toUpperCase()})
  * Law Definition: ${a.descriptionEn}
  * Critical Relevance: ${a.relevanceEn}`).join(`

`)}

--------------------------------------------------------------------------------
4. THE 11-MODULE TECHNICAL BLUEPRINT SPECIFICATION (PRD, DATAFLOWS & SCHEMAS)
--------------------------------------------------------------------------------
Strict directory allocations:
${l==null?void 0:l.folders.map(a=>`📁 ${a}`).join(`
`)}

Core target files generated:
${l==null?void 0:l.files.map(a=>`📄 Path: ${a.path}
Purpose: ${a.purposeEn}`).join(`

`)}

Visual structural flow representing compliance boundaries:
${(l==null?void 0:l.architectureDiagramAscii)||"N/A"}

--------------------------------------------------------------------------------
5. SECURITY RISK RATING & STABILITY FORECAST
--------------------------------------------------------------------------------
- Health Score: ${r==null?void 0:r.healthScore.score}% (${r==null?void 0:r.healthScore.labelEn})
- Security Safety Rating: ${r==null?void 0:r.securityRisk.score}% (${r==null?void 0:r.securityRisk.labelEn})
- Tech Debt Threshold: ${r==null?void 0:r.technicalDebt.score}% (${r==null?void 0:r.technicalDebt.labelEn})
- Downstream Code Stability: ${r==null?void 0:r.agentStability.score}% (${r==null?void 0:r.agentStability.labelEn})
- Maintenance Feasibility Score: ${r==null?void 0:r.maintainabilityIndex.score}% (${r==null?void 0:r.maintainabilityIndex.labelEn})

================================================================================
CERTIFICATE OF SYSTEM INTEGRITY & REGULATORY ALIGNMENT SECURED UNDER CAEOS 2026.
================================================================================`;navigator.clipboard.writeText(s),D(!0),setTimeout(()=>D(!1),2e3)};return e.jsxs("div",{className:"bg-[#050813] border border-emerald-500/30 rounded-2xl overflow-hidden shadow-2xl space-y-0",id:"sovereign_final_conformance_report",children:[e.jsxs("div",{className:"p-6 md:p-8 bg-gradient-to-br from-[#0c1b30] to-[#040814] border-b border-emerald-500/20 relative overflow-hidden",children:[e.jsx("div",{className:"absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.08),transparent_50%)]"}),e.jsxs("div",{className:"flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10",children:[e.jsxs("div",{className:"space-y-2",children:[e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsx("span",{className:"p-1 px-2 text-[9px] font-bold font-mono tracking-widest bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 rounded uppercase",children:t==="ar"?"وثيقة الإطلاق الرسمية والاعتماد":"Certified Release Conformance"}),e.jsx(ne,{className:"h-4 w-4 text-emerald-400 animate-pulse"})]}),e.jsx("h2",{className:"text-xl md:text-2xl font-black font-sans text-white uppercase tracking-tight",children:t==="ar"?"تقرير معايير الحوكمة وسلامة النظم الشامل":"Comprehensive Conformance & End-to-End System Integration Report"}),e.jsx("p",{className:"text-xs text-gray-400 max-w-3xl leading-relaxed font-sans",children:t==="ar"?"التقرير الفني الشامل وحصيلة دراسات الحوكمة الدستورية لجميع طبقات النظم والتعليمات الفوقية والأكواد، الصادر بختم سيادي معتمد والـ 11 جزءا ومخططات تدفق البيانات والـ UML.":"The canonical technical audit summarizing user preferences, full database constraints, design tokens, signed laws, architectural sequence flows, and strict automated linter instructions."})]}),e.jsxs("div",{className:"flex items-center gap-3",children:[d&&e.jsxs("button",{onClick:z,className:"flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-teal-500/15 hover:bg-teal-500/25 text-teal-300 border border-teal-500/30 transition-all cursor-pointer",title:t==="ar"?"تصدير الدستور كـ Markdown جاهز للـ GitHub README":"Export as Markdown (GitHub README ready)",children:[e.jsx(ee,{className:"h-3.5 w-3.5"}),e.jsx("span",{children:"Markdown"})]}),d&&e.jsxs("button",{onClick:B,className:"flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-300 border border-indigo-500/30 transition-all cursor-pointer",title:t==="ar"?"تصدير الدستور كـ JSON Schema للاستخدام في VSCode/Zod":"Export Constitution as JSON Schema (VSCode/Zod compatible)",children:[e.jsx(le,{className:"h-3.5 w-3.5"}),e.jsx("span",{children:"JSON Schema"})]}),e.jsxs("button",{onClick:K,className:"flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 transition-all cursor-pointer shadow-lg shadow-emerald-500/5",children:[e.jsx(P,{className:"h-3.5 w-3.5 text-emerald-400 animate-pulse"}),e.jsx("span",{children:t==="ar"?"تنزيل العرض التقديمي السيادي":"Download Presentation Deck (.HTML)"})]}),e.jsxs("button",{onClick:Q,className:"flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#0d162b] hover:bg-[#142345] text-emerald-400 border border-emerald-500/20 transition-all cursor-pointer",children:[k?e.jsx(G,{className:"h-3.5 w-3.5 text-emerald-300"}):e.jsx(se,{className:"h-3.5 w-3.5"}),e.jsx("span",{children:k?t==="ar"?"تم نسخ التقرير الكامل!":"Copied Report!":t==="ar"?"نسخ التقرير الشامل":"Copy Full Technical Report"})]}),e.jsx("button",{onClick:()=>window.print(),className:"p-1.5 rounded-lg bg-[#0d162b] hover:bg-emerald-500/10 text-gray-400 hover:text-white border border-emerald-950/40 transition-all cursor-pointer",title:t==="ar"?"طباعة التقرير":"Print Report",children:e.jsx(xe,{className:"h-4 w-4"})})]})]}),e.jsxs("div",{className:"grid grid-cols-1 sm:grid-cols-4 gap-4 mt-6 pt-6 border-t border-emerald-950/20 font-mono text-[11px] text-gray-400",children:[e.jsxs("div",{className:"p-2.5 rounded bg-black/30 border border-emerald-950/20",children:[e.jsx("span",{className:"text-gray-500 block text-[9px] uppercase leading-none mb-1",children:"DIGNITARY RATIFIER"}),e.jsx("span",{className:"font-bold text-white uppercase",children:C||"SYSTEM STANDARD"})]}),e.jsxs("div",{className:"p-2.5 rounded bg-black/30 border border-emerald-950/20",children:[e.jsx("span",{className:"text-gray-500 block text-[9px] uppercase leading-none mb-1",children:"SYSTEM CLASSIFICATION"}),e.jsx("span",{className:"font-bold text-emerald-400 uppercase",children:h})]}),e.jsxs("div",{className:"p-2.5 rounded bg-black/30 border border-emerald-950/20",children:[e.jsx("span",{className:"text-gray-500 block text-[9px] uppercase leading-none mb-1",children:"REGULATORY COMPLIANCE"}),e.jsx("span",{className:"font-bold text-emerald-400 uppercase",children:"100% COMMITTED (CAEOS)"})]}),e.jsxs("div",{className:"p-2.5 rounded bg-black/30 border border-emerald-950/20",children:[e.jsx("span",{className:"text-gray-500 block text-[9px] uppercase leading-none mb-1",children:"SIGNATURE HASH CODE"}),e.jsx("span",{className:"text-white font-bold truncate block",children:d==null?void 0:d.hash})]})]})]}),e.jsx("div",{className:"flex flex-wrap bg-[#040711] border-b border-emerald-950/20 select-none",children:[{id:"summary",labelAr:"ملخص المسيرة وتوليد الفكرة",labelEn:"Genesis & Directives"},{id:"constitution",labelAr:"دستور القوانين المبرم",labelEn:"The Complete Constitution"},{id:"blueprint",labelAr:"الـ 11 موديولاً والمخطط الهيكلي",labelEn:"The 11-Module Blueprint"},{id:"compare",labelAr:"تحليل الأبعاد ومستويات التحصين",labelEn:"Security Comparison Matrix"},{id:"amendments",labelAr:"تعديلات البنية المخصصة",labelEn:"Custom Scope Amendments"}].map(s=>e.jsx("button",{onClick:()=>Y(s.id),className:`flex-1 min-w-[120px] py-3 text-xs font-semibold border-b-2 text-center transition-all cursor-pointer ${u===s.id?"bg-emerald-500/5 text-emerald-400 border-emerald-400":"text-gray-500 hover:text-gray-300 hover:bg-white/5 border-transparent"}`,children:t==="ar"?s.labelAr:s.labelEn},s.id))}),e.jsxs("div",{className:"p-6 md:p-8 space-y-6",children:[u==="summary"&&e.jsxs("div",{className:"space-y-6 animate-fade-in",children:[e.jsxs("div",{className:"p-4 rounded-xl border border-emerald-950/40 bg-black/40 space-y-2",children:[e.jsxs("h4",{className:"text-xs font-bold text-emerald-400 font-mono flex items-center gap-1.5 uppercase",children:[e.jsx(oe,{className:"h-3.5 w-3.5"}),e.jsx("span",{children:t==="ar"?"الفكرة الأساسية والدافع البرمجي للمشروع":"Project Objective & Compiled Raw Intent"})]}),e.jsxs("p",{className:"text-sm text-white font-sans leading-relaxed italic pr-1",children:['"',f,'"']})]}),e.jsxs("div",{className:"space-y-4",children:[e.jsx("h4",{className:"text-xs font-bold text-gray-300 font-mono tracking-wider uppercase block",children:t==="ar"?"أولاً: الخيارات التقنية المستنتجة والأسئلة الحرجة التي رسمت البنية:":"Strategic Question Matrix & Tailored System Decisions:"}),e.jsx("div",{className:"grid grid-cols-1 md:grid-cols-2 gap-4",children:(T||[]).map((s,a)=>{const c=I[s.id],i=(s.options||[]).find(x=>x.value===c);return e.jsxs("div",{className:"p-4 rounded-xl border border-emerald-950/20 bg-black/30 space-y-3",children:[e.jsxs("div",{className:"flex items-center gap-2 text-xs font-bold font-mono",children:[e.jsx("span",{className:"p-1 rounded bg-[#09101f] text-emerald-400 border border-emerald-950/30",children:a+1}),e.jsx("span",{className:"text-white",children:t==="ar"?s.titleAr:s.titleEn})]}),i?e.jsxs("div",{className:"p-3 rounded-lg bg-emerald-500/5 border border-emerald-500/20 space-y-1",children:[e.jsxs("span",{className:"text-[10px] text-emerald-400 font-mono font-bold uppercase block",children:["[✔] ",t==="ar"?"الخيار المنفذ والمفعّل:":"Selected Configuration Path:"]}),e.jsx("span",{className:"text-xs font-semibold text-white block",children:t==="ar"?i.textAr:i.textEn}),e.jsx("span",{className:"text-[11px] text-gray-400 block leading-relaxed font-sans mt-1",children:t==="ar"?i.rationaleAr:i.rationaleEn})]}):e.jsx("div",{className:"text-[11px] text-gray-500 italic",children:t==="ar"?"لم يتم تحديد اختيار - نظامي افتراضي":"N/A - Conforming baseline selected"})]},a)})})]}),e.jsxs("div",{className:"space-y-4",children:[e.jsx("h4",{className:"text-xs font-bold text-gray-300 font-mono tracking-wider uppercase block",children:t==="ar"?"ثانياً: البدائل وبنية المكونات الأساسية الثلاثة المتناظقة (Database / Backend / Styling):":"Core Tech Decisions Stack & Component Ratings:"}),e.jsx("div",{className:"grid grid-cols-1 md:grid-cols-3 gap-4",children:(j||[]).map((s,a)=>{const c=(s.options||[]).find(x=>x.recommended),i=(s.options||[]).find(x=>!x.recommended);return e.jsx("div",{className:"p-4 rounded-xl border border-emerald-950/30 bg-[#060a14] flex flex-col justify-between space-y-3",children:e.jsxs("div",{className:"space-y-2",children:[e.jsxs("div",{className:"flex items-center justify-between",children:[e.jsx("span",{className:"text-xs font-mono font-bold text-emerald-400 uppercase",children:s.nodeName||s.nodeId}),e.jsx("span",{className:"text-[10px] uppercase font-mono bg-emerald-500/10 text-emerald-300 px-1.5 py-0.5 rounded border border-emerald-500/20 font-bold",children:"RECOMMENDED"})]}),e.jsxs("div",{className:"space-y-1",children:[e.jsxs("div",{className:"text-sm font-bold text-white flex items-center gap-1.5",children:[e.jsx("span",{className:"text-emerald-400",children:"✔"}),e.jsx("span",{children:c?c.name:"Component"}),e.jsxs("span",{className:"text-[10px] text-emerald-400 font-mono font-semibold",children:["(",c?c.score:100,"%)"]})]}),i&&e.jsxs("div",{className:"text-[10px] text-gray-500 flex items-center gap-1.5",children:[e.jsx("span",{className:"text-gray-500",children:"×"}),e.jsxs("span",{children:["Alternative: ",i.name," (",i.score,"%)"]})]})]}),e.jsx("p",{className:"text-[11px] text-gray-400 leading-relaxed font-sans pt-1",children:t==="ar"?s.rationaleAr:s.rationaleEn})]})},a)})})]})]}),u==="constitution"&&d&&e.jsxs("div",{className:"space-y-6 animate-fade-in",children:[e.jsxs("div",{className:"flex items-center justify-between border-b border-emerald-950/20 pb-4",children:[e.jsxs("div",{className:"space-y-1",children:[e.jsx("span",{className:"text-xs uppercase font-mono text-emerald-500 font-semibold",children:"[LAW OF ALIGNMENT SECURED]"}),e.jsx("h3",{className:"text-lg font-bold text-white font-mono",children:t==="ar"?"قائمة مواد ونصوص الدستور المصادق بالكلية":"Constitution Framework Codified Specifications"})]}),e.jsxs("span",{className:"text-xs font-mono bg-emerald-500/10 border border-emerald-500/30 px-3 py-1.5 text-white rounded",children:["CAEOS HASH: ",d.hash]})]}),e.jsx("div",{className:"grid grid-cols-1 md:grid-cols-2 gap-6",children:d.laws.map((s,a)=>e.jsxs("div",{className:"bg-black/40 border border-emerald-950/30 p-5 rounded-xl space-y-4 shadow-md relative overflow-hidden",children:[e.jsx("div",{className:"absolute top-0 right-0 h-1.5 w-1/3 bg-gradient-to-r from-emerald-500 to-teal-400"}),e.jsxs("div",{className:"flex items-start justify-between",children:[e.jsxs("div",{className:"space-y-1",children:[e.jsx("span",{className:"text-[9px] font-mono bg-emerald-400/10 text-emerald-300 px-2 py-0.5 rounded uppercase font-bold",children:s.category}),e.jsxs("h4",{className:"text-sm font-bold text-white font-mono flex items-center gap-1.5 mt-1",children:[e.jsxs("span",{className:"text-emerald-400",children:[s.id,":"]}),e.jsx("span",{children:t==="ar"?s.titleAr:s.titleEn})]})]}),e.jsxs("span",{className:"text-lg font-bold text-gray-500 font-mono",children:["#0",a+1]})]}),e.jsxs("div",{className:"space-y-3 pt-2 text-[11.5px] leading-relaxed",children:[e.jsxs("div",{className:"space-y-1.5 p-3 rounded bg-[#040814] border border-emerald-950/20",children:[e.jsxs("span",{className:"text-[9px] text-emerald-400 uppercase font-mono font-bold block",children:["[📜] ",t==="ar"?"نص المادة الدستورية والعقوبة:":"Bound Rule Specification & Penal Clause:"]}),e.jsx("p",{className:"text-gray-200",children:t==="ar"?s.descriptionAr:s.descriptionEn})]}),e.jsxs("div",{className:"space-y-1.5 p-3 rounded bg-emerald-950/5 border border-emerald-950/10",children:[e.jsxs("span",{className:"text-[9px] text-emerald-500 uppercase font-mono font-bold block",children:["[!] ",t==="ar"?"أهمية وجدوى القانون لهذا النظام:":"Custom Architectural Relevance:"]}),e.jsx("p",{className:"text-gray-400",children:t==="ar"?s.relevanceAr:s.relevanceEn})]})]})]},a))}),e.jsxs("div",{className:"p-4 rounded-xl border border-emerald-500/10 bg-emerald-500/5 text-xs text-gray-400 flex items-start gap-2.5",children:[e.jsx(te,{className:"h-4 w-4 text-emerald-400 shrink-0 mt-0.5"}),e.jsx("p",{className:"leading-relaxed font-sans",children:t==="ar"?"إقرار الدستور فنيًا يجعل هذه القوانين جزءاً لا يتجزأ من جميع عمليات التوليد والتشييد والترميم البرمجية اللاحقة. يلتزم جميع وكلاء الذكاء الاصطناعي والمطورين تحت هذا المعيار بمتابعة هذه الشروط دون تحريف.":"By design, this blueprint enforces a continuous alignment check. Downstream coders and agents are mathematically restricted from violating these rules, preventing spaghetti routing and code exposure leaks."})]})]}),u==="blueprint"&&l&&e.jsxs("div",{className:"space-y-6 animate-fade-in",children:[e.jsxs("div",{className:"space-y-1 border-b border-emerald-950/20 pb-4",children:[e.jsx("span",{className:"text-xs uppercase font-mono text-emerald-500 font-bold",children:"[11 MANDATORY SYSTEM MODULES GENERATED]"}),e.jsx("h3",{className:"text-lg font-bold text-white",children:t==="ar"?"الأجزاء والأعمال التقنية الدقيقة لـ (11 موديولاً مبرماً)":"Full Conformed System Architecture & Code Indices"})]}),e.jsxs("div",{className:"grid grid-cols-1 md:grid-cols-12 gap-6",children:[e.jsxs("div",{className:"md:col-span-5 space-y-4",children:[e.jsxs("div",{className:"p-4 rounded-xl border border-emerald-950/40 bg-black/40 space-y-4",children:[e.jsx("span",{className:"text-[10px] text-emerald-400 font-mono font-bold uppercase tracking-widest block border-b border-emerald-950/20 pb-2",children:"📁 Conforming Directories Tree Layout"}),e.jsx("div",{className:"space-y-3 font-mono text-xs pl-1",children:l.folders.map((s,a)=>e.jsxs("div",{className:"flex items-center gap-2 text-gray-300",children:[e.jsx("span",{className:"text-emerald-500",children:"📂"}),e.jsx("span",{className:"font-semibold",children:s}),e.jsx("span",{className:"text-[10px] text-gray-500",children:"/ Lowercase kebab-case"})]},a))}),e.jsx("span",{className:"text-[10px] text-emerald-400 font-mono font-bold uppercase tracking-widest block pt-4 border-t border-emerald-950/20 border-b pb-2",children:"📄 Canonical System Codebases List"}),e.jsx("div",{className:"space-y-3 font-mono text-xs pl-1",children:[...l.files||[],...v.flatMap(s=>s.proposedFilesUpdates||[])].map((s,a)=>e.jsxs("div",{className:"space-y-1",children:[e.jsxs("div",{className:"flex items-center gap-2 text-emerald-400",children:[e.jsx(F,{className:"h-3 w-3"}),e.jsx("span",{className:"font-bold",children:s.path})]}),e.jsx("p",{className:"text-[10px] text-gray-400 font-sans leading-relaxed pl-5",children:t==="ar"?s.purposeAr:s.purposeEn})]},a))})]}),r&&e.jsxs("div",{className:"p-4 rounded-xl border border-emerald-500/10 bg-emerald-500/5 space-y-3",children:[e.jsx("span",{className:"text-xs font-mono font-bold text-emerald-400 block uppercase",children:"⚓ Architectural Integrity Benchmarks"}),e.jsxs("div",{className:"space-y-2 text-[11px] text-gray-400 font-sans",children:[e.jsxs("div",{className:"flex justify-between",children:[e.jsx("span",{children:"System Health:"}),e.jsxs("span",{className:"font-mono text-white font-bold",children:[r.healthScore.score,"%"]})]}),e.jsxs("div",{className:"flex justify-between",children:[e.jsx("span",{children:"Failure Prevention Score:"}),e.jsxs("span",{className:"font-mono text-white font-bold",children:[r.securityRisk.score,"%"]})]}),e.jsxs("div",{className:"flex justify-between",children:[e.jsx("span",{children:"Downstream Maintenance:"}),e.jsxs("span",{className:"font-mono text-white font-bold",children:[r.maintainabilityIndex.score,"%"]})]})]})]})]}),e.jsxs("div",{className:"md:col-span-7 space-y-4",children:[e.jsxs("div",{className:"p-4 rounded-xl border border-emerald-950/40 bg-black/50 space-y-3",children:[e.jsx("span",{className:"text-[10px] text-gray-400 font-mono uppercase font-bold block",children:t==="ar"?"الهيكل المعماري البرمجي المصاغ بترميز ملون ورسوم ASCII:":"Relational ASCII Boundary Diagram Model:"}),e.jsx("pre",{className:"text-[9px] bg-black/95 p-3.5 rounded-lg border border-emerald-950 border-dashed text-emerald-400 overflow-x-auto whitespace-pre leading-relaxed",children:l.architectureDiagramAscii}),e.jsx("p",{className:"text-[11px] text-gray-400 leading-relaxed font-sans mt-2 pr-1",children:t==="ar"?l.architectureExplanationAr:l.architectureExplanationEn})]}),e.jsxs("div",{className:"p-4 rounded-xl border border-zinc-800 bg-[#050810]/70 space-y-3",children:[e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsx(H,{className:"h-3.5 w-3.5 text-emerald-400"}),e.jsx("span",{className:"text-xs font-bold text-white font-mono uppercase",children:"Master Ruleset Conformance Check"})]}),e.jsx("p",{className:"text-[11px] text-gray-400 leading-relaxed",children:t==="ar"?"الدستور يحظر وجود أي عمليات SQL مباشرة أو استيراد للـ database لـ client-side. تم دمج كافة محددات التصميم (Design Tokens) وتسمية المجلدات الصارمة ومعايير الـ API وعقود المتغيرات والـ State Transaction Rules والقيود الدستورية الـ 11 في القوالب بنجاح متسق.":"We integrated all 11 core system rules: PRD definition, flow control logs, PostgreSQL indexed schemas, CSS styles hex guidelines, Props variables, router payloads, React immutability, and Agent build verifiers into this conformed output blueprint."})]})]})]})]}),u==="compare"&&p&&e.jsxs("div",{className:"space-y-6 animate-fade-in",children:[e.jsxs("div",{className:"space-y-1 border-b border-emerald-950/20 pb-4",children:[e.jsx("span",{className:"text-xs uppercase font-mono text-emerald-400 font-bold",children:"[RED-TEAM COMPARATIVE RISKS ANALYSIS MATRIX]"}),e.jsx("h3",{className:"text-lg font-bold text-white",children:t==="ar"?"دراسة تناظر حوكمة الأبعاد الهندسية الأربعة وقوة الصمود":"System Structural Isolation & Feasibility Rating"})]}),e.jsx("div",{className:"grid grid-cols-1 md:grid-cols-2 gap-6",children:p.dimensions.map((s,a)=>e.jsxs("div",{className:"p-4 rounded-xl border border-emerald-950/30 bg-[#060a14] space-y-3",children:[e.jsxs("div",{className:"flex justify-between items-center",children:[e.jsx("span",{className:"text-xs font-bold text-white font-mono",children:t==="ar"?s.nameAr:s.nameEn}),e.jsxs("span",{className:"text-[10px] text-emerald-400 font-bold font-mono",children:["CAEOS: ",s.conformingScore,"%"]})]}),e.jsxs("div",{className:"space-y-2 pt-1 font-mono text-[9px] text-gray-500",children:[e.jsxs("div",{children:[e.jsxs("div",{className:"flex justify-between mb-0.5",children:[e.jsx("span",{children:"LEGACY MONOLITH"}),e.jsxs("span",{children:[s.monolithScore,"%"]})]}),e.jsx("div",{className:"h-1 bg-zinc-950 rounded-full overflow-hidden",children:e.jsx("div",{className:"h-full bg-zinc-600",style:{width:`${s.monolithScore}%`}})})]}),e.jsxs("div",{children:[e.jsxs("div",{className:"flex justify-between mb-0.5",children:[e.jsx("span",{children:"DIRECT CLIENT SERVERLESS"}),e.jsxs("span",{children:[s.cloudNativeScore,"%"]})]}),e.jsx("div",{className:"h-1 bg-zinc-950 rounded-full overflow-hidden",children:e.jsx("div",{className:"h-full bg-amber-600",style:{width:`${s.cloudNativeScore}%`}})})]}),e.jsxs("div",{children:[e.jsxs("div",{className:"flex justify-between mb-0.5 text-emerald-400 font-bold",children:[e.jsx("span",{children:"COVENANT DECOUPLED (CAEOS)"}),e.jsxs("span",{children:[s.conformingScore,"%"]})]}),e.jsx("div",{className:"h-1.5 bg-zinc-950 rounded-full overflow-hidden border border-emerald-500/10",children:e.jsx("div",{className:"h-full bg-emerald-500",style:{width:`${s.conformingScore}%`}})})]})]}),e.jsx("p",{className:"text-[10.5px] text-gray-400 leading-relaxed font-sans pt-1",children:t==="ar"?s.contextAr:s.contextEn})]},a))}),e.jsxs("div",{className:"grid grid-cols-1 md:grid-cols-3 gap-5 pt-3",children:[e.jsxs("div",{className:"p-4 rounded-xl border border-emerald-500/10 bg-emerald-500/5 space-y-2",children:[e.jsx("span",{className:"text-[10px] text-emerald-400 font-mono font-black uppercase tracking-wide block",children:"🛡️ CONFORMANCE ADVANTAGES"}),e.jsx("div",{className:"space-y-1.5 text-[10.5px] text-gray-300 leading-relaxed font-sans",children:(t==="ar"?p.competitiveAdvantagesAr:p.competitiveAdvantagesEn).map((s,a)=>e.jsxs("div",{className:"flex gap-1 items-start",children:[e.jsx("span",{className:"text-emerald-400 font-mono font-bold",children:"•"}),e.jsx("span",{children:s})]},a))})]}),e.jsxs("div",{className:"p-4 rounded-xl border border-amber-500/10 bg-amber-500/5 space-y-2",children:[e.jsx("span",{className:"text-[10px] text-amber-500 font-mono font-black uppercase tracking-wide block",children:"⚠️ DEVELOPMENT LOOPHOLES"}),e.jsx("div",{className:"space-y-1.5 text-[10.5px] text-gray-300 leading-relaxed font-sans",children:(t==="ar"?p.potentialLoopholesAr:p.potentialLoopholesEn).map((s,a)=>e.jsxs("div",{className:"flex gap-1 items-start",children:[e.jsx("span",{className:"text-amber-500 font-mono font-bold",children:"•"}),e.jsx("span",{children:s})]},a))})]}),e.jsxs("div",{className:"p-4 rounded-xl border border-zinc-800 bg-[#040813] space-y-2",children:[e.jsx("span",{className:"text-[10px] text-gray-400 font-mono font-black uppercase tracking-wide block",children:"📚 LEADER FAILURE STUDIES"}),e.jsx("div",{className:"space-y-1.5 text-[10.5px] text-gray-400 leading-relaxed font-sans",children:(t==="ar"?p.failureLessonsAr:p.failureLessonsEn).map((s,a)=>e.jsxs("div",{className:"flex gap-1.5 items-start",children:[e.jsx("span",{className:"text-emerald-500 font-mono",children:"▶"}),e.jsx("span",{children:s})]},a))})]})]})]}),u==="amendments"&&e.jsxs("div",{className:"space-y-6 animate-fade-in text-sans",children:[e.jsxs("div",{className:"space-y-1 border-b border-emerald-950/20 pb-4",children:[e.jsx("span",{className:"text-xs uppercase font-mono text-emerald-400 font-bold",children:"[CAEOS SYSTEM AMENDMENTS & RATIFICATION INTERFACE]"}),e.jsx("h3",{className:"text-lg font-bold text-white",children:t==="ar"?"مدير التعديلات الفورية للمواصفات المعمارية":"Negotiated Architectural & Logical Project Amendments"}),e.jsx("p",{className:"text-xs text-gray-400",children:t==="ar"?"أدخل أي تعديل أو موديول جديد (مثال: إضافة نظام تنبيه WebSockets، تبديل لوحة التحكم لـ MUI) وسيتم فحص الطلب عبر مراحل CAEOS الأربعة وإعطاء تقرير عما إذا كان مطابقاً للدستور لاعتماده مباشرة في الهيكل الفني للمشروع.":"Type any custom Scope change (e.g., 'Add SMS auth notifications', 'Switch backend proxy to Kotlin Ktor') to run a 4-stage conformance check and conditionally merge newly produced files into the project specification report."})]}),e.jsxs("div",{className:"p-5 rounded-xl border border-emerald-500/20 bg-black/40 space-y-4",children:[e.jsx("label",{className:"text-xs font-mono font-bold text-gray-300 block",children:t==="ar"?"✍️ مقترح البنية أو الإلغاء أو التعديل المخصص:":"✍️ Proposed Feature Addition, Removal or Modification Request:"}),e.jsx("textarea",{value:N,onChange:s=>O(s.target.value),placeholder:t==="ar"?"أدخل طلبك بالتفصيل هنا... (مثال: إلغاء PostgreSQL واستخدام SQLite للمحاكاة المحلية السريعة)":"Enter amendment details... (e.g. 'Add real-time websocket notifications to log client telemetry safely')",className:"w-full h-24 p-3 bg-[#03060f] border border-emerald-500/10 rounded-lg text-xs text-white focus:outline-none focus:border-emerald-500 transition-all font-mono"}),e.jsxs("div",{className:"flex items-center justify-between gap-3 pt-2",children:[e.jsx("button",{disabled:S||!N.trim(),onClick:_,className:"px-5 py-2.5 rounded-lg text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-black transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5",children:S?e.jsxs(e.Fragment,{children:[e.jsx("div",{className:"h-3 w-3 border-2 border-black border-t-transparent rounded-full animate-spin"}),e.jsx("span",{children:t==="ar"?"جاري تدقيق التوافق...":"Auditing Conformance..."})]}):e.jsxs(e.Fragment,{children:[e.jsx(P,{className:"h-4 w-4"}),e.jsx("span",{children:t==="ar"?"التحقق وتمرير التعديل الدستوري":"Run Conformance Audit"})]})}),e.jsx("span",{className:"text-[10px] text-gray-500 font-mono",children:"Powered by CAEOS Auditor Core v2026"})]})]}),S&&e.jsxs("div",{className:"p-6 rounded-xl border border-emerald-500/10 bg-emerald-950/5 space-y-4 text-center",children:[e.jsx("div",{className:"flex justify-center",children:e.jsx("div",{className:"h-8 w-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"})}),e.jsxs("div",{className:"space-y-1.5",children:[e.jsx("p",{className:"text-xs font-mono text-emerald-400 font-bold animate-pulse",children:t==="ar"?"جاري فحص التعديل عبر المراحل الأربعة الشاملة والتحقق من عدم تعرض قاعدة البيانات لعزل مباشر...":"Running 4-stage pipeline alignment checklist ..."}),e.jsx("p",{className:"text-[10px] text-gray-500 font-mono",children:"[1] Database Injection Scan • [2] Separation-of-concerns Rules • [3] Law conformance • [4] File diff mapping list"})]})]}),$&&e.jsxs("div",{className:"p-4 rounded-lg bg-emerald-950/20 border border-emerald-500/30 text-emerald-300 text-xs font-mono flex items-center gap-2",children:[e.jsx(G,{className:"h-4 w-4 shrink-0"}),e.jsx("span",{children:$})]}),o&&!S&&e.jsxs("div",{className:"space-y-6 p-6 rounded-2xl border border-emerald-500/10 bg-[#040812] relative overflow-hidden",children:[e.jsx("div",{className:"absolute top-0 right-0 p-4 font-mono text-[9px] text-emerald-400/20",children:"AUDIT SCORE CARD"}),e.jsxs("div",{className:"flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-emerald-950/20 pb-4",children:[e.jsxs("div",{className:"space-y-1",children:[e.jsx("span",{className:"text-[10px] font-mono text-emerald-400 uppercase tracking-widest",children:"[CONFORMANCE RULING]"}),e.jsxs("h4",{className:"text-base font-bold text-white flex items-center gap-2 font-sans",children:[t==="ar"?"نتيجة التدقيق الفني:":"System Auditor Decision:",e.jsx("span",{className:`px-2 py-0.5 rounded text-xs font-mono uppercase tracking-wider font-extrabold ${o.status==="APPROVED"?"bg-emerald-500/10 text-emerald-400 border border-emerald-500/20":o.status==="WARNING_APPROVED"?"bg-amber-500/10 text-amber-400 border border-amber-500/20":"bg-red-500/10 text-red-400 border border-red-500/20"}`,children:o.status==="APPROVED"?t==="ar"?"✅ مطابق ومعتمد":"Approved":o.status==="WARNING_APPROVED"?t==="ar"?"⚠️ معتمد بشروط وقائية":"Approved with Warns":t==="ar"?"❌ مرفوض لمخالفة المعايير":"Rejected"})]})]}),e.jsxs("div",{className:"p-3 bg-black/40 rounded-lg border border-emerald-950/30 text-center font-mono",children:[e.jsx("div",{className:"text-[9px] text-gray-500 leading-none",children:"SUITABILITY"}),e.jsxs("div",{className:"text-lg font-black text-white",children:[o.suitabilityScore,"%"]})]})]}),e.jsxs("div",{className:"grid grid-cols-1 md:grid-cols-2 gap-6",children:[e.jsxs("div",{className:"space-y-2 p-4 rounded-xl bg-black/20 border border-emerald-950/25",children:[e.jsx("span",{className:"text-[10px] font-mono text-emerald-400 uppercase font-bold",children:"[التحليل المعماري بالعربية]"}),e.jsx("p",{className:"text-xs text-gray-300 leading-relaxed font-sans font-medium whitespace-pre-line",children:o.analysisAr}),e.jsxs("div",{className:"text-[11px] text-emerald-400 font-mono mt-2 bg-emerald-950/15 p-2 rounded",children:[e.jsx("strong",{children:"القرار الفني:"})," ",o.decisionAr]})]}),e.jsxs("div",{className:"space-y-2 p-4 rounded-xl bg-black/20 border border-emerald-950/25",children:[e.jsx("span",{className:"text-[10px] font-mono text-emerald-400 uppercase font-bold",children:"[ENGLISH ARCHITECTURAL ANALYSIS]"}),e.jsx("p",{className:"text-xs text-gray-300 leading-relaxed font-sans whitespace-pre-line",children:o.analysisEn}),e.jsxs("div",{className:"text-[11px] text-emerald-400 font-mono mt-2 bg-emerald-950/15 p-2 rounded",children:[e.jsx("strong",{children:"Technical Ruling:"})," ",o.decisionEn]})]})]}),e.jsxs("div",{className:"p-4 rounded-xl border border-zinc-800 bg-[#030610] space-y-3",children:[e.jsxs("div",{className:"flex justify-between items-center border-b border-zinc-900 pb-2",children:[e.jsxs("span",{className:"text-xs font-mono font-bold text-gray-300 uppercase flex items-center gap-1.5",children:[e.jsx(ae,{className:"h-4 w-4 text-emerald-400"}),t==="ar"?"مدى التأثير والالتزام بدستور القوانين الأربعة:":"Constitution Safeguard Alignment Assessment:"]}),e.jsxs("span",{className:"text-xs font-mono font-bold text-emerald-400",children:["Security Score: ",o.securityComplianceScore,"%"]})]}),e.jsxs("div",{className:"grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono",children:[e.jsxs("div",{className:"space-y-1 text-left",children:[e.jsx("span",{className:"text-gray-500 block text-[10px]",children:"CONSTITUTION IMPACT SUMMARY:"}),e.jsx("p",{className:"text-gray-300 font-sans leading-relaxed",children:o.constitutionImpactEn})]}),e.jsxs("div",{className:"space-y-1 text-right",children:[e.jsx("span",{className:"text-gray-500 block text-[10px]",children:":موجز التأثير الدستوري المحلي"}),e.jsx("p",{className:"text-gray-300 font-sans leading-relaxed text-right",children:o.constitutionImpactAr})]})]})]}),o.proposedFilesUpdates&&o.proposedFilesUpdates.length>0&&e.jsxs("div",{className:"space-y-3",children:[e.jsx("span",{className:"text-xs font-mono font-bold text-emerald-400 block uppercase",children:"[PROPOSED DIRECTORY MODIFICATIONS]"}),e.jsx("div",{className:"grid grid-cols-1 md:grid-cols-2 gap-3 font-sans",children:o.proposedFilesUpdates.map((s,a)=>e.jsxs("div",{className:"p-3 bg-[#03050d] rounded-lg border border-emerald-950/40 text-xs font-mono flex items-start gap-2.5 justify-between",children:[e.jsxs("div",{className:"space-y-1",children:[e.jsx("span",{className:`text-[9px] font-bold px-1 rounded uppercase tracking-wider ${s.action==="CREATE"?"bg-emerald-500/10 text-emerald-400 border border-emerald-500/10":s.action==="DELETE"?"bg-red-500/10 text-red-400 border border-red-500/10":"bg-amber-500/10 text-amber-400 border border-amber-500/10"}`,children:s.action}),e.jsx("div",{className:"text-white font-bold break-all",children:s.path}),e.jsx("p",{className:"text-[10px] text-gray-400 font-sans mt-0.5",children:t==="ar"?s.purposeAr:s.purposeEn})]}),e.jsx(H,{className:"h-4 w-4 text-gray-600 shrink-0 mt-0.5"})]},a))})]}),(o.status==="APPROVED"||o.status==="WARNING_APPROVED")&&e.jsx("div",{className:"pt-4 border-t border-emerald-950/20 flex justify-end",children:e.jsxs("button",{onClick:J,className:"px-5 py-2.5 rounded-lg text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-black shadow-lg shadow-emerald-950/30 font-sans cursor-pointer flex items-center gap-1.5",children:[e.jsx(F,{className:"h-4 w-4"}),e.jsx("span",{children:t==="ar"?"اعتماد وإدماج التعديل الدستوري في التقرير النهائي":"Ratify & Integrate Conformed Proposed Files"})]})})]}),v.length>0&&e.jsxs("div",{className:"space-y-3",children:[e.jsx("span",{className:"text-xs font-mono font-bold text-emerald-400 block uppercase",children:"[RATIFIED AMENDMENTS REGISTRY HISTORY / سجل التعديلات المعتمدة والمدمجة]"}),e.jsx("div",{className:"space-y-2 font-sans",children:v.map((s,a)=>e.jsxs("div",{className:"p-4 rounded-xl border border-emerald-950/40 bg-[#040813] flex items-center justify-between text-xs font-sans",children:[e.jsxs("div",{className:"space-y-1 text-left",children:[e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsx("span",{className:"text-[10px] uppercase font-mono bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded font-bold",children:"RATIFIED"}),e.jsxs("span",{className:"font-bold text-white text-xs",children:["AMENDMENT ",a+1,': "',s.request,'"']})]}),e.jsx("p",{className:"text-[11px] text-gray-400",children:t==="ar"?s.decisionAr:s.decisionEn})]}),e.jsxs("span",{className:"p-1 px-1.5 rounded bg-emerald-500/10 text-emerald-400 font-mono text-[9px] font-bold",children:["V",a+2,".0"]})]},a))})]})]})]}),e.jsxs("div",{className:"bg-[#03060f] p-4 text-center border-t border-emerald-950/40 text-[10px] text-gray-500 font-mono uppercase tracking-widest flex flex-col sm:flex-row items-center justify-between gap-4",children:[e.jsx("span",{children:"© 2026 CAEOS Sovereign Regulatory Conformance Auditor • ALL INTENT STAGES RATIFIED SECURELY"}),e.jsxs("div",{className:"flex items-center gap-1.5 text-emerald-500/80",children:[e.jsx("span",{className:"h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"}),e.jsx("span",{children:"SYSTEM IMMUTABILITY LOCK ACTIVE"})]})]})]})};export{fe as SovereignFinalReport};
