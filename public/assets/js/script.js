// Joshua Babelonia — portfolio interactions
(() => {
  "use strict";
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

  const experience = [
    { date:"July 2026 – Present", role:"Part-Time Faculty", organization:"College of Computing and Information Sciences (CCIS), Systems Plus College Foundation (SPCF), Angeles City", summary:"Conduct lectures and facilitate classroom and laboratory sessions in information technology-related subjects.", bullets:["Develop lesson materials, presentations, learning activities, and assessments.","Assess and monitor student performance through quizzes, examinations, projects, and practical activities.","Use digital tools to enhance teaching and learning."], icon:"fa-chalkboard-user", current:true },
    { date:"October 2025 – November 2026", role:"Full-Time Instructor — ICSLIS Faculty", organization:"Information and Computing Studies / Library and Information Science Faculty, City College of Angeles (CCA), Angeles City", summary:"Delivered lectures and facilitated laboratory sessions in information technology-related subjects.", bullets:["Developed course materials, lesson plans, assessments, and instructional resources.","Evaluated student performance through quizzes, examinations, projects, and practical activities.","Used digital tools and learning management systems and participated in academic planning and faculty activities."], icon:"fa-building-columns" },
    { date:"March – October 2025", role:"GIP — Government Internship Program", organization:"Department of Labor and Employment (DOLE), near Intramuros, Manila", summary:"Provided graphic design, administrative support, and technical support.", bullets:["Created social media graphics, video content, infographics, posters, and public-awareness materials using Adobe Photoshop and Canva.","Supported the Office of the Director with document tracking, receiving and forwarding files, front-desk duties, and daily operations.","Assisted live-stream setups for DOLE AFP Radio and press events, configured equipment, and managed on-screen text."], icon:"fa-landmark" },
    { date:"October 2024 – January 2025", role:"Advisor I, Customer Service", organization:"Concentrix Glorietta 5, near Ayala Avenue", summary:"Handled AT&T prepaid inbound calls and supported customers with account and technical concerns.", bullets:["Assisted with account inquiries, payments, SIM activations, promo enrollments, and device troubleshooting.","Provided support for network, device, and data issues and documented cases in AT&T CRM systems.","Promoted offers, add-ons, and auto-pay programs while protecting customer data."], icon:"fa-headset" },
    { date:"October – December 2022", role:"Customer Service Representative", organization:"Alorica Mezza, near SM Sta. Mesa", summary:"Handled Amazon account customer inquiries and provided personalized solutions.", bullets:["Resolved customer concerns promptly and communicated clearly in line with service policies.","Worked with team members and supervisors to escalate complex cases and improve customer experience."], icon:"fa-headset" }
  ];
  const education = [
    { school:"Systems Plus College Foundation (SPCF)", course:"Master in Information Technology (MIT)", location:"Sta. Isabel Bldg., Balibago, Angeles City", status:"IN PROGRESS", logo:"https://spcf.edu.ph/images/spcf-logo.png" },
    { school:"Universidad de Manila College", course:"Bachelor of Science in Information Technology", location:"659 Cecilia Muñoz St., Ermita, Manila", status:"COMPLETED", logo:"https://reg.udm.edu.ph/udmadmission/res/udm-logo-3-e3.png" }
  ];
  const skills = [
    ["Basic Programming","fa-code","Programming fundamentals and logical problem-solving."],
    ["System Design","fa-diagram-project","Planning and structuring software and information systems."],
    ["Online and Product Research","fa-magnifying-glass","Researching tools, products, and technical information."],
    ["Technical Proficiency in IT Systems and Tools","fa-laptop-code","Working with digital tools and information technology systems."],
    ["Customer Service Excellence","fa-headset","Responding to customer needs with care and professionalism."],
    ["Effective Communication Skills","fa-comments","Communicating clearly with students, colleagues, and customers."],
    ["Adaptability and Quick Learning","fa-bolt","Adjusting to new tools, environments, and responsibilities."],
    ["Problem-Solving","fa-lightbulb","Identifying issues and applying practical solutions."]
  ];
  const certificates = [
    {title:"Empowering Educators as Mental Health Gatekeepers: The R.A.C.E. Against Suicide Training Program",date:"October 2026",provider:"SPCF-ACAPSU",category:"education",detail:"Participated in the mental health and suicide prevention seminar-training conducted by SPCF-ACAPSU."},
    {title:"Basic Computer Skills Training Program — Computer Course Program (ACLIC–Tec4ED Center)",date:"June 2026",provider:"Angeles City Library in partnership with DICT",category:"government",detail:"Certificate of Appreciation for serving as a facilitator."},
    {title:"FUXION: REXET — Unfiltered Insights: What Teachers Can Learn from Vloggers About Student Engagement",date:"April 2026",provider:"City College of Angeles",category:"education",detail:"Certificate of attendance at the FUXION: REXET conference."},
    {title:"FUXION: REXET — Using AI to Enhance Student Learning Experiences: Practical Applications for Teachers",date:"April 2026",provider:"City College of Angeles",category:"education",detail:"Certificate of attendance at the FUXION: REXET conference."},
    {title:"FUXION: REXET — Empowering Educators: Strengthening Instructional Support Systems for Effective Teaching",date:"April 2026",provider:"City College of Angeles",category:"education",detail:"Certificate of attendance at the FUXION: REXET conference."},
    {title:"FUXION: REXET — Sustainable Teaching: Thriving as an Educator in a Fast-Changing World",date:"April 2026",provider:"City College of Angeles",category:"education",detail:"Certificate of attendance at the FUXION: REXET conference."},
    {title:"Learning ChatGPT for Government Employees",date:"October 2025",provider:"Department of Information and Communications Technology (DICT)",category:"government",detail:"Certificate of participation in a 4-hour information session conducted by the DICT."},
    {title:"Introduction to Cybersecurity",date:"October 2025",provider:"Department of Information and Communications Technology (DICT)",category:"technical",detail:"Certificate of participation in a 4-hour information session conducted by the DICT."},
    {title:"ICT Project Management",date:"October 2025",provider:"Department of Information and Communications Technology (DICT)",category:"technical",detail:"Certificate of participation in a 4-hour information session conducted by the DICT."},
    {title:"CISCO — Networking Basics",date:"September 2025",provider:"Cisco Networking Academy · DICT-ITU DTC Initiative",category:"technical",document:"assets/documents/certificates/Networking-Basics-certificate.pdf",detail:"Certificate of course completion through Cisco Networking Academy under the DICT-ITU DTC Initiative."},
    {title:"CISCO — Introduction to Modern AI",date:"September 2025",provider:"Cisco Networking Academy · DICT-ITU DTC Initiative",category:"technical",document:"assets/documents/certificates/Intro-to-Modern-AI-certificate.pdf",detail:"Certificate of course completion through Cisco Networking Academy under the DICT-ITU DTC Initiative."},
    {title:"TESDA Certificate of Completion — Microsoft Artificial Intelligence Course (Azure AI Fundamentals)",date:"July 2025",provider:"TESDA Online Program",category:"technical",document:"assets/documents/certificates/Microsoft-AI-Course-(Azure-AI-Fundamentals)-Certficate.pdf",detail:"Completed the Microsoft Azure AI Fundamentals course through the TESDA Online Program."},
    {title:"TESDA Certificate of Completion — Introduction to CSS",date:"July 2025",provider:"TESDA Online Program",category:"technical",document:"assets/documents/certificates/Introduction-to-CSS-certificate.pdf",detail:"Completed the Introduction to CSS course through the TESDA Online Program."},
    {title:"TESDA Certificate of Completion — Installing and Configuring Computer Systems",date:"July 2025",provider:"TESDA Online Program",category:"technical",document:"assets/documents/certificates/Installing-and-Configuring-Computer-Systems-certificate.pdf",detail:"Completed the course on computer systems installation and configuration through the TESDA Online Program."},
    {title:"Learning Session on Effective Government Communication Materials",date:"June 2025",provider:"Department of Labor and Employment — Central Building",category:"government",detail:"Certificate of participation in the seminar on effective government communication materials."}
  ];
  const projects = [
    {title:"#DOLEXplain: DOLE Digital Media & Public Information Program",type:"MEDIA & DESIGN PROJECT",image:"assets/images/projects/dolexplain-picture.jpg",icon:"fa-photo-film",description:"Professional media and design work for public information and awareness campaigns.",bullets:["Produced and edited video content and digital materials for the official DOLE Facebook page.","Designed professional graphics, infographics, and promotional materials for public information campaigns."]},
    {title:"GMC Shop: An Android Mobile-Based Application for a Car Wash Management System",type:"CAPSTONE PROJECT · COMPLETED AND PRESENTED",image:"assets/images/projects/carwash-picture.jpg",icon:"fa-car",description:"An Android mobile application for a car wash management system.",bullets:["Designed the application interface using Figma, focusing on usability and user experience.","Contributed to Firebase database integration, system documentation, appointment scheduling, and payment processing."]},
    {title:"Jump Master: 2D Adventure Arcade Game",type:"SOFTWARE ENGINEERING PROJECT",image:"assets/images/projects/2dgame-picture.jpg",icon:"fa-gamepad",description:"A 2D adventure arcade game developed as a software engineering project.",bullets:["Developed visual assets, including the game logo, brochure, and user interface designs.","Contributed to game mechanics, interface design, and overall user experience to support intuitive navigation and engaging gameplay."]}
  ];

  function renderExperience() {
    const track = $("#experience-track");
    if (!track) return;
    track.innerHTML = experience.map(item => `<article class="experience-card ${item.current ? "current" : ""}"><div class="experience-topline"><span class="experience-icon"><i class="fa-solid ${item.icon}"></i></span><span class="experience-date">${item.date}</span></div><h3>${item.role}</h3><p class="experience-org">${item.organization}</p><p class="experience-summary">${item.summary}</p><ul>${item.bullets.map(b => `<li>${b}</li>`).join("")}</ul></article>`).join("");
  }
  function renderEducation() {
    const grid = $("#education-grid");
    if (!grid) return;
    grid.innerHTML = education.map(item => `<article class="education-card reveal"><span class="education-logo-wrap"><img class="education-logo" src="${item.logo}" alt="${item.school} logo" loading="lazy" referrerpolicy="no-referrer"></span><div><h3>${item.school}</h3><p class="education-course">${item.course}</p><p class="education-location">${item.location}</p><span class="education-status">${item.status}</span></div></article>`).join("");
  }
  function renderSkills() {
    const grid = $("#skills-grid");
    if (!grid) return;
    grid.innerHTML = skills.map(([name,icon,detail]) => `<article class="skill-card reveal"><i class="fa-solid ${icon}"></i><h3>${name}</h3><p>${detail}</p></article>`).join("");
  }
  function renderCertificates(filter = "all") {
    const grid = $("#certifications-grid");
    const count = $("#certificate-count");
    if (!grid) return;
    const shown = certificates.filter(item => filter === "all" || item.category === filter);
    grid.innerHTML = shown.map(item => `<article class="certificate-card reveal"><div class="certificate-meta"><span class="certificate-category">${item.category === "education" ? "EDUCATION & TEACHING" : item.category === "government" ? "GOVERNMENT / ICT" : "TECHNICAL COURSE"}</span><span class="certificate-date">${item.date}</span></div><h3>${item.title}</h3><p>${item.detail}</p><span class="certificate-provider">${item.provider}</span>${item.document ? `<a class="certificate-view" href="${item.document}" target="_blank" rel="noopener">VIEW CERTIFICATE <i class="fa-solid fa-arrow-up-right-from-square"></i></a>` : ""}</article>`).join("");
    if (count) count.textContent = `${shown.length} OF ${certificates.length} ENTRIES`;
    observeReveals();
  }
  function renderProjects() {
    const grid = $("#projects-grid");
    if (!grid) return;
    grid.innerHTML = projects.map(item => `<article class="project-card reveal"><div class="project-art"><img src="${item.image}" alt="${item.title}" loading="lazy"><i class="fa-solid ${item.icon}"></i></div><div class="project-content"><span class="project-type">${item.type}</span><h3>${item.title}</h3><p>${item.description}</p><ul class="project-points">${item.bullets.map(b => `<li>${b}</li>`).join("")}</ul></div></article>`).join("");
  }
  let revealObserver;
  function observeReveals() {
    const targets = $(".reveal:not([data-reveal-bound])");
    if (!("IntersectionObserver" in window)) {
      targets.forEach(target => target.classList.add("visible","observed"));
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible","observed");
          } else if (entry.target.classList.contains("visible")) {
            entry.target.classList.remove("visible");
          }
        });
      }, { threshold: .08, rootMargin: "0px 0px -7% 0px" });
    }
    targets.forEach((target,index) => {
      target.dataset.revealBound = "true";
      target.style.setProperty("--reveal-delay", ((index % 5) * 55) + "ms");
      revealObserver.observe(target);
    });
  }

  function setupIntro() {
    const intro = $("#welcome-screen");
    const main = $("#portfolio-main");
    if (!intro || !main) return;

    let dismissed = false;
    // Always begin a fresh page load at the welcome screen.
    document.body.classList.remove("portfolio-entered");
    main.classList.remove("is-visible");
    intro.classList.remove("is-leaving");
    intro.hidden = false;

    const finish = () => {
      if (dismissed) return;
      dismissed = true;
      document.body.classList.add("portfolio-entered");
      main.classList.add("is-visible");
      intro.classList.add("is-leaving");
      window.setTimeout(() => intro.remove(), 850);
    };

    $("#enter-portfolio")?.addEventListener("click", finish);
    $("#skip-intro")?.addEventListener("click", finish);

    // Scroll, touch, and keyboard input are all valid ways to enter.
    window.addEventListener("wheel", event => {
      if (event.deltaY > 2) finish();
    }, { passive: true, once: true });
    window.addEventListener("scroll", () => {
      if (window.scrollY > 5) finish();
    }, { passive: true, once: true });

    let touchStart = 0;
    window.addEventListener("touchstart", event => {
      touchStart = event.touches[0]?.clientY || 0;
    }, { passive: true });
    window.addEventListener("touchmove", event => {
      const currentY = event.touches[0]?.clientY || touchStart;
      if (touchStart - currentY > 8) finish();
    }, { passive: true });

    document.addEventListener("keydown", event => {
      if (["ArrowDown", "PageDown", " "].includes(event.key)) {
        event.preventDefault();
        finish();
      }
    });
  }
  function setupTheme() {
    const root = document.documentElement, button = $("#theme-toggle");
    let theme = localStorage.getItem("joshuaPortfolioTheme") || "dark";
    const apply = () => {
      root.dataset.theme = theme;
      const icon = button?.querySelector("i");
      if (icon) icon.className = theme === "dark" ? "fa-solid fa-moon" : "fa-solid fa-sun";
      button?.setAttribute("aria-label", theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
      $('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#070a12" : "#f3f6fb");
    };
    apply();
    button?.addEventListener("click", () => { theme = theme === "dark" ? "light" : "dark"; localStorage.setItem("joshuaPortfolioTheme",theme); apply(); });
  }
  function setupDropdown() {
    const button = $("#menu-toggle"), menu = $("#nav-dropdown");
    if (!button || !menu) return;
    const close = () => { menu.hidden = true; button.setAttribute("aria-expanded","false"); button.querySelector("i").className = "fa-solid fa-bars"; };
    button.addEventListener("click", () => {
      const opening = menu.hidden; menu.hidden = !opening; button.setAttribute("aria-expanded",String(opening));
      button.querySelector("i").className = opening ? "fa-solid fa-xmark" : "fa-solid fa-bars";
    });
    $$("#nav-dropdown a").forEach(link => link.addEventListener("click",close));
    document.addEventListener("click",e => { if (!menu.hidden && !menu.contains(e.target) && !button.contains(e.target)) close(); });
    document.addEventListener("keydown",e => { if (e.key === "Escape") close(); });
  }
  function setupSideNavigation() {
    const links=$$(".side-rail .rail-link");
    const sections=links.map(link=>$(link.getAttribute("href"))).filter(Boolean);
    if(!links.length||!("IntersectionObserver" in window))return;
    const observer=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{
        if(entry.isIntersecting)links.forEach(link=>link.classList.toggle("active",link.getAttribute("href")==="#"+entry.target.id));
      });
    },{rootMargin:"-30% 0px -55% 0px",threshold:0});
    sections.forEach(section=>observer.observe(section));
  }

  function setupPhotoSwitch() {
    const image = $("#profile-photo"), button = $("#profile-photo-switch"), caption = $("#portrait-caption-text");
    if (!image || !button) return;
    const photos = [
      {src:"assets/images/profile/Profile-Portrait.webp",alt:"Joshua Babelonia professional portrait",label:"Programmer · IT Instructor · Graphic Designer",next:"Switch to graduation portrait"},
      {src:"assets/images/profile/Graduation-Portrait.webp",alt:"Joshua Babelonia in graduation toga",label:"Graduation portrait · BS Information Technology",next:"Switch to professional portrait"}
    ];
    let active = 0;
    button.addEventListener("click", () => {
      active = (active + 1) % photos.length;
      image.classList.add("is-changing");
      const preloader = new Image();
      preloader.onload = () => {
        image.src = photos[active].src;
        image.alt = photos[active].alt;
        image.classList.toggle("is-graduation", active === 1);
        if (caption) caption.textContent = photos[active].label;
        button.setAttribute("aria-label", photos[active].next);
        window.setTimeout(() => image.classList.remove("is-changing"), 80);
      };
      preloader.onerror = () => image.classList.remove("is-changing");
      preloader.src = photos[active].src;
    });
  }

  function setupExperienceRail() {
    const stage=$("#experience-stage"),pin=$(".experience-pin"),viewport=$(".experience-viewport"),track=$("#experience-track"),progress=$("#experience-progress-bar");
    if (!stage || !pin || !viewport || !track) return;
    let maxScroll=0,isMobile=window.matchMedia("(max-width:680px)").matches;
    function measure() {
      isMobile=window.matchMedia("(max-width:680px)").matches; track.style.transform=""; maxScroll=Math.max(0,track.scrollWidth-viewport.clientWidth);
      if (isMobile) stage.style.removeProperty("height"); else stage.style.height=(pin.offsetHeight+maxScroll)+"px";
      update();
    }
    function update() {
      if (isMobile) return;
      const start=stage.getBoundingClientRect().top+window.scrollY, range=Math.max(1,stage.offsetHeight-pin.offsetHeight);
      const amount=clamp((window.scrollY-start)/range,0,1);
      track.style.transform=`translate3d(${-maxScroll*amount}px,0,0)`;
      if (progress) progress.style.width=(amount*100)+"%";
    }
    let ticking=false;
    window.addEventListener("scroll",()=>{if(!ticking){requestAnimationFrame(()=>{update();ticking=false;});ticking=true;}},{passive:true});
    window.addEventListener("resize",measure,{passive:true});
    $("#experience-next")?.addEventListener("click",()=>viewport.scrollBy({left:320,behavior:"smooth"}));
    $("#experience-prev")?.addEventListener("click",()=>viewport.scrollBy({left:-320,behavior:"smooth"}));
    requestAnimationFrame(measure);
  }
  function setupCertificateFilters() {
    $$("#certificate-filters .filter-chip").forEach(button=>button.addEventListener("click",()=>{
      $$("#certificate-filters .filter-chip").forEach(item=>item.classList.toggle("active",item===button));
      renderCertificates(button.dataset.filter||"all");
    }));
  }

  function setupCommunityAndCursor() {
    const palette=["#38bdf8","#a78bfa","#34d399","#fb7185","#fbbf24","#f472b6"];
    const styles=["ring","comet","sparkle","orbit","firing","rainbow"];
    const safeGet=(key,fallback="")=>{try{return localStorage.getItem(key)??fallback;}catch(_){return fallback;}};
    const safeSet=(key,value)=>{try{localStorage.setItem(key,value);}catch(_){}};
    const makeId=()=>{const bytes=new Uint8Array(16);if(window.crypto?.getRandomValues)window.crypto.getRandomValues(bytes);else for(let i=0;i<bytes.length;i++)bytes[i]=Math.floor(Math.random()*256);return [...bytes].map(v=>v.toString(16).padStart(2,"0")).join("");};
    let visitorId=safeGet("joshuaPortfolioVisitorId");
    if(!/^[a-f0-9]{32}$/i.test(visitorId)){visitorId=makeId();safeSet("joshuaPortfolioVisitorId",visitorId);}
    const defaultName="Guest_"+visitorId.slice(-4).toUpperCase();
    let displayName=safeGet("joshuaPortfolioDisplayName",defaultName);
    let cursorColor=safeGet("joshuaPortfolioCursorColor",palette[parseInt(visitorId.slice(0,8),16)%palette.length]);
    if(!/^#[0-9a-f]{6}$/i.test(cursorColor))cursorColor=palette[0];
    let cursorStyle=safeGet("joshuaPortfolioCursorStyle","ring");
    if(!styles.includes(cursorStyle))cursorStyle="ring";
    let liked=safeGet("joshuaPortfolioLiked","false")==="true";
    let pointer={x:.5,y:.5,active:false},lastOnline=[],syncing=false;
    const monthly=$("#monthly-visitors"),current=$("#current-viewers"),status=$("#community-status"),list=$("#online-visitors"),panel=$("#community-panel"),toggle=$("#community-toggle"),nameInput=$("#visitor-name"),colorPicker=$("#cursor-color-picker"),swatches=$$("#cursor-swatches button"),styleButtons=$$("#cursor-style-options button"),heart=$("#heart-reaction"),heartCount=$("#header-heart-count"),localCursor=$("#local-cursor"),follower=$("#cursor-follower"),trail=$("#cursor-trail"),remoteRoot=$("#remote-cursors"),burst=$("#heart-burst-overlay"),remoteElements=new Map();
    if(nameInput)nameInput.value=displayName;
    function applyCursorPrefs(){
      [localCursor,follower].forEach(el=>{if(!el)return;el.style.setProperty("--cursor-color",cursorColor);el.dataset.style=cursorStyle;});
      if(colorPicker)colorPicker.value=cursorColor;
      swatches.forEach(el=>el.classList.toggle("active",el.dataset.color.toLowerCase()===cursorColor.toLowerCase()));
      styleButtons.forEach(el=>el.classList.toggle("active",el.dataset.style===cursorStyle));
    }
    applyCursorPrefs();
    function setHeartUI(count){
      if(!heart)return;
      heart.classList.toggle("is-liked",liked);heart.setAttribute("aria-pressed",String(liked));
      const icon=heart.querySelector("i");if(icon)icon.className=liked?"fa-solid fa-heart":"fa-regular fa-heart";
      if(Number.isFinite(count)&&heartCount)heartCount.textContent=count.toLocaleString();
    }
    function animateBigHeart(){
      if(!burst)return;
      burst.classList.remove("is-active");void burst.offsetWidth;burst.classList.add("is-active");
      window.setTimeout(()=>burst.classList.remove("is-active"),1150);
    }
    setHeartUI(0);
    toggle?.addEventListener("click",()=>{
      const opening=panel.hidden;panel.hidden=!opening;toggle.setAttribute("aria-expanded",String(opening));
    });
    nameInput?.addEventListener("change",()=>{
      displayName=(nameInput.value||"").replace(/[<>]/g,"").trim().slice(0,18)||defaultName;
      nameInput.value=displayName;safeSet("joshuaPortfolioDisplayName",displayName);syncCommunity();
    });
    colorPicker?.addEventListener("input",()=>{
      cursorColor=colorPicker.value.toLowerCase();safeSet("joshuaPortfolioCursorColor",cursorColor);applyCursorPrefs();syncCommunity();
    });
    swatches.forEach(button=>button.addEventListener("click",()=>{
      cursorColor=button.dataset.color.toLowerCase();safeSet("joshuaPortfolioCursorColor",cursorColor);applyCursorPrefs();syncCommunity();
    }));
    styleButtons.forEach(button=>button.addEventListener("click",()=>{
      cursorStyle=button.dataset.style;if(!styles.includes(cursorStyle))cursorStyle="ring";
      safeSet("joshuaPortfolioCursorStyle",cursorStyle);applyCursorPrefs();syncCommunity();
    }));
    heart?.addEventListener("click",()=>{
      liked=!liked;safeSet("joshuaPortfolioLiked",String(liked));setHeartUI();
      heart.classList.remove("burst");void heart.offsetWidth;heart.classList.add("burst");
      if(liked)animateBigHeart();
      syncCommunity();
    });

    let targetX=-80,targetY=-80,followerX=-80,followerY=-80,lastParticle=0;
    const finePointer=window.matchMedia("(pointer:fine)").matches;
    document.addEventListener("pointermove",event=>{
      pointer={x:clamp(event.clientX/Math.max(window.innerWidth,1),0,1),y:clamp(event.clientY/Math.max(window.innerHeight,1),0,1),active:true};
      if(!finePointer||!localCursor||!follower)return;
      targetX=event.clientX;targetY=event.clientY;
      localCursor.style.left=targetX+"px";localCursor.style.top=targetY+"px";
      const now=performance.now();
      if(trail&&now-lastParticle>45){
        lastParticle=now;const particle=document.createElement("span");
        particle.className="cursor-particle cursor-particle-"+cursorStyle;
        particle.style.left=targetX+"px";particle.style.top=targetY+"px";
        particle.style.setProperty("--particle-color",cursorColor);trail.appendChild(particle);
        window.setTimeout(()=>particle.remove(),900);
      }
    },{passive:true});
    if(finePointer&&localCursor&&follower){
      localCursor.style.display="block";follower.style.display="block";
      const follow=()=>{
        followerX+=(targetX-followerX)*.13;followerY+=(targetY-followerY)*.13;
        follower.style.left=followerX+"px";follower.style.top=followerY+"px";
        requestAnimationFrame(follow);
      };
      requestAnimationFrame(follow);
    }
    function renderOnline(people){
      if(!list)return;list.replaceChildren();
      if(!people.length){const empty=document.createElement("li");empty.className="online-empty";empty.textContent="You're the first one here — invite someone to visit!";list.appendChild(empty);return;}
      people.forEach(person=>{
        const item=document.createElement("li");item.className="online-person";
        const dot=document.createElement("span");dot.className="online-color";dot.style.setProperty("--visitor-color",person.color);
        const name=document.createElement("span");name.className="online-person-name";name.textContent=person.name;
        const state=document.createElement("span");state.className="online-person-state";state.textContent=person.id===visitorId?"YOU":(person.showCursor?"MOVING":"VIEWING");
        item.append(dot,name,state);list.appendChild(item);
      });
    }
    function renderRemoteCursors(people){
      if(!remoteRoot||!finePointer)return;const active=new Set();
      people.forEach(person=>{
        if(person.id===visitorId||!person.showCursor||!Number.isFinite(person.x)||!Number.isFinite(person.y))return;
        active.add(person.id);let element=remoteElements.get(person.id);
        if(!element){
          element=document.createElement("div");element.className="remote-cursor";
          const arrow=document.createElement("span");arrow.className="remote-cursor-arrow";
          const tag=document.createElement("span");tag.className="remote-cursor-tag";
          element.append(arrow,tag);remoteRoot.appendChild(element);remoteElements.set(person.id,element);
        }
        const x=person.x*window.innerWidth,y=person.y*window.innerHeight,oldX=Number(element.dataset.x),oldY=Number(element.dataset.y);
        if(Number.isFinite(oldX)&&Number.isFinite(oldY)&&(Math.abs(x-oldX)+Math.abs(y-oldY)>10)){
          const particle=document.createElement("span");particle.className="remote-cursor-particle remote-cursor-particle-"+(person.cursorStyle||"ring");
          particle.style.left=oldX+"px";particle.style.top=oldY+"px";particle.style.setProperty("--cursor-color",person.color);
          remoteRoot.appendChild(particle);window.setTimeout(()=>particle.remove(),850);
        }
        element.style.setProperty("--cursor-color",person.color);element.style.left=x+"px";element.style.top=y+"px";
        element.dataset.x=String(x);element.dataset.y=String(y);element.dataset.style=styles.includes(person.cursorStyle)?person.cursorStyle:"ring";
        element.querySelector(".remote-cursor-tag").textContent=person.name;
      });
      for(const [id,element] of remoteElements.entries()){if(!active.has(id)){element.remove();remoteElements.delete(id);}}
    }
    function updateCommunity(data){
      if(monthly)monthly.textContent=Number(data.monthlyVisitors||0).toLocaleString();
      if(current)current.textContent=Number(data.currentViewers||0).toLocaleString();
      setHeartUI(Number(data.hearts||0));lastOnline=Array.isArray(data.online)?data.online:[];
      renderOnline(lastOnline);renderRemoteCursors(lastOnline);
      if(status)status.textContent="LIVE · "+(data.month||"this month");
    }
    async function syncCommunity(){
      if(syncing||document.visibilityState==="hidden")return;syncing=true;
      try{
        const response=await fetch("/.netlify/functions/community",{
          method:"POST",headers:{"Content-Type":"application/json"},cache:"no-store",
          body:JSON.stringify({visitorId,displayName,color:cursorColor,cursorStyle,x:pointer.active?pointer.x:null,y:pointer.active?pointer.y:null,showCursor:pointer.active,liked})
        });
        if(!response.ok)throw new Error("Community API "+response.status);
        updateCommunity(await response.json());
      }catch(_){if(status)status.textContent="SYNC UNAVAILABLE";}
      finally{syncing=false;}
    }
    window.addEventListener("resize",()=>renderRemoteCursors(lastOnline),{passive:true});
    document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")syncCommunity();});
    syncCommunity();window.setInterval(syncCommunity,2500);
  }

  function setupCanvas(){
    const canvas=$("#dotsCanvas");if(!canvas||!canvas.getContext)return;const ctx=canvas.getContext("2d");if(!ctx)return;
    let width=0,height=0,dots=[],frame=0;const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;const colors=["56,189,248","129,140,248","45,212,191","192,132,252"];
    function resize(){const ratio=Math.min(window.devicePixelRatio||1,1.7);width=window.innerWidth;height=window.innerHeight;canvas.width=Math.floor(width*ratio);canvas.height=Math.floor(height*ratio);ctx.setTransform(ratio,0,0,ratio,0,0);const count=Math.min(65,Math.max(28,Math.floor(width*height/21000)));dots=Array.from({length:count},()=>({x:Math.random()*width,y:Math.random()*height,vx:(Math.random()-.5)*.32,vy:(Math.random()-.5)*.32,r:Math.random()*1.5+.5,color:colors[Math.floor(Math.random()*colors.length)]}));}
    function draw(){ctx.clearRect(0,0,width,height);dots.forEach(dot=>{if(!reduced){dot.x+=dot.vx;dot.y+=dot.vy;if(dot.x<0||dot.x>width)dot.vx*=-1;if(dot.y<0||dot.y>height)dot.vy*=-1;}ctx.beginPath();ctx.arc(dot.x,dot.y,dot.r,0,Math.PI*2);ctx.fillStyle="rgba("+dot.color+",.65)";ctx.fill();});for(let i=0;i<dots.length;i++)for(let j=i+1;j<dots.length;j++){const dx=dots[i].x-dots[j].x,dy=dots[i].y-dots[j].y,d=Math.sqrt(dx*dx+dy*dy);if(d<105){ctx.beginPath();ctx.moveTo(dots[i].x,dots[i].y);ctx.lineTo(dots[j].x,dots[j].y);ctx.strokeStyle="rgba(100,160,220,"+((1-d/105)*.12)+")";ctx.lineWidth=.55;ctx.stroke();}}if(!reduced)frame=requestAnimationFrame(draw);}
    resize();draw();window.addEventListener("resize",()=>{cancelAnimationFrame(frame);resize();draw();},{passive:true});document.addEventListener("visibilitychange",()=>{if(document.hidden)cancelAnimationFrame(frame);else if(!reduced)draw();});
  }

  document.addEventListener("DOMContentLoaded", () => {
    // Wire the entry screen before any data-driven section rendering can run.
    setupIntro();
    setupTheme();
    setupSideNavigation();
    setupPhotoSwitch();

    renderExperience();
    renderEducation();
    renderSkills();
    renderCertificates();
    renderProjects();

    setupExperienceRail();
    setupCertificateFilters();
    setupCommunityAndCursor();
    setupCanvas();
    observeReveals();

    const year = $("#current-year");
    if (year) year.textContent = new Date().getFullYear();
  });
  window.addEventListener("error",event=>console.error("Portfolio error:",event.error));
})();