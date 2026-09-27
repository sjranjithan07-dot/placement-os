import fs from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { Presentation, PresentationFile } from "@oai/artifact-tool";

const SKILL_DIR = "C:/Users/Ranjithan/.codex/plugins/cache/openai-primary-runtime/presentations/26.923.10815/skills/presentations";
const workspaceDir = "C:/Users/Ranjithan/OneDrive/Desktop/placementos";
const TMP_DIR = path.join(workspaceDir, ".codex-finalizer");
const FINAL_PPTX = path.join(workspaceDir, "output", "PlacementOS_Project_Presentation_Reviewed.pptx");
const RUNTIME_PYTHON = "C:/Users/Ranjithan/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/python.exe";
const { resolvePresentationFont, finalizePresentation } = await import(pathToFileURL(path.join(SKILL_DIR, "container_tools", "artifact_tool_utils.mjs")).href);
const font = resolvePresentationFont({ fontFamily: "Aptos" });

await fs.mkdir(TMP_DIR, { recursive: true });
await fs.mkdir(path.dirname(FINAL_PPTX), { recursive: true });

const P = { navy: "#0B1020", ink: "#141B34", paper: "#F7F8FC", white: "#FFFFFF", violet: "#7856FF", lilac: "#EAE5FF", blue: "#1F6FFF", teal: "#1DB9A5", gold: "#FFB74A", muted: "#65708B", line: "#DCE1EC", pale: "#EEF1F8", red: "#D84B63" };
const pres = Presentation.create({ slideSize: { width: 1280, height: 720 } });

function box(slide, text, x, y, w, h, opts = {}) {
  const sh = slide.shapes.add({ geometry: opts.geometry ?? "textbox", position: { left:x, top:y, width:w, height:h }, fill: opts.fill ?? "none", line: opts.line ?? { fill:"none", width:0 }, borderRadius: opts.radius, shadow: opts.shadow });
  sh.text = text;
  sh.text.style = { typeface: font, fontSize: opts.size ?? 20, bold: opts.bold ?? false, color: opts.color ?? P.ink, autoFit: "shrinkText", verticalAlignment: opts.vAlign ?? "top", paragraphAlignment: opts.align ?? "left", marginLeft: opts.pad ?? 0, marginRight: opts.pad ?? 0, marginTop: opts.padY ?? 0, marginBottom: opts.padY ?? 0 };
  return sh;
}
function rect(slide, x,y,w,h, fill, radius=0) { return slide.shapes.add({ geometry: radius ? "roundRect":"rect", position:{left:x,top:y,width:w,height:h}, fill, line:{fill:"none",width:0}, borderRadius: radius || undefined }); }
function line(slide,x,y,w,h,color=P.line,width=2) { return slide.shapes.add({ geometry:"line", position:{left:x,top:y,width:w,height:h}, fill:"none", line:{fill:color,width} }); }
function header(slide, number, title, subtitle="") {
  box(slide, String(number).padStart(2,"0"), 70, 52, 68, 26, { size:13, bold:true, color:P.violet });
  box(slide, title, 70, 86, 1050, 52, { size:36, bold:true, color:P.ink });
  if (subtitle) box(slide, subtitle, 70, 145, 1060, 32, { size:17, color:P.muted });
  line(slide, 70, 194, 1140, 0, P.line, 1);
  box(slide, "PLACEMENTOS", 1070, 52, 140, 18, { size:11, bold:true, color:P.muted, align:"right" });
}
function footer(slide, n) { box(slide, `PlacementOS  |  Project presentation  |  ${String(n).padStart(2,"0")}`, 70, 681, 1140, 18, { size:10, color:P.muted, align:"right" }); }
function note(slide, text) { slide.speakerNotes.textFrame.setText(text); }
function bullet(slide, x,y,w, title, body, accent=P.violet) {
  rect(slide,x,y,9,9,accent,5);
  box(slide,title,x+22,y-3,w-22,24,{size:19,bold:true,color:P.ink});
  box(slide,body,x+22,y+27,w-22,45,{size:15,color:P.muted});
}

// 1. Cover
{
  const s=pres.slides.add(); s.background.fill=P.navy;
  rect(s,0,0,510,720,"#101833");
  rect(s,70,96,96,8,P.violet,4);
  box(s,"PLACEMENTOS",70,125,440,34,{size:18,bold:true,color:"#BDB1FF"});
  box(s,"AI-powered placement\npreparation platform",70,184,600,150,{size:48,bold:true,color:P.white});
  box(s,"A project that brings company research, structured practice, AI feedback, and progress tracking into one student workspace.",70,368,510,74,{size:20,color:"#D5DAEA"});
  box(s,"Project Presentation  |  2026",70,630,330,22,{size:14,color:"#AAB4CE"});
  const img=await fs.readFile(path.join(workspaceDir,"public","og-image.png"));
  s.images.add({blob:img,contentType:"image/png",alt:"PlacementOS abstract layered mark",fit:"contain",position:{left:770,top:138,width:340,height:430}});
  note(s,"PlacementOS project presentation. Product identity and feature overview.");
}

// 2. Problem
{
 const s=pres.slides.add(); s.background.fill=P.paper; header(s,2,"Placement preparation is fragmented","Students often switch between unrelated sources while preparing for high-stakes placement rounds.");
 box(s,"The student problem",70,235,350,34,{size:23,bold:true,color:P.ink});
 bullet(s,72,298,340,"Scattered preparation","Aptitude, coding, resume work, interview practice, and company research live in separate places.",P.violet);
 bullet(s,72,408,340,"Generic study plans","Students need clarity on their own weak areas and the next useful practice task.",P.blue);
 bullet(s,72,518,340,"Unreliable information","Company-process claims and hiring advice can be outdated, unverified, or misleading.",P.gold);
 box(s,"PlacementOS organizes preparation around a student’s goal, practice history, and verified information sources.",540,292,570,118,{size:30,bold:true,color:P.ink});
 line(s,540,448,570,0,P.violet,4);
 box(s,"The product supports preparation. It does not promise selection or predict hiring outcomes.",540,475,570,44,{size:19,color:P.muted});
 footer(s,2); note(s,"Problem statement based on the product scope. No unsupported market-size or outcome claims.");
}

// 3 solution
{
 const s=pres.slides.add(); s.background.fill=P.white; header(s,3,"PlacementOS product model","A guided loop that turns preparation activity into clearer next steps.");
 const steps=[ ["1","Assess","Profile, goals, baseline"], ["2","Practice","Aptitude, coding, core CS"], ["3","Review","AI interview and resume feedback"], ["4","Improve","Plan, history, analytics"] ];
 let x=70; for (let i=0;i<steps.length;i++) { const [n,t,b]=steps[i]; rect(s,x,274,230,176,i===0?P.navy:P.pale,14); box(s,n,x+24,296,38,28,{size:16,bold:true,color:i===0?"#BDB1FF":P.violet}); box(s,t,x+24,335,180,30,{size:24,bold:true,color:i===0?P.white:P.ink}); box(s,b,x+24,382,180,45,{size:15,color:i===0?"#D5DAEA":P.muted}); if(i<3) { box(s,"→",x+238,335,40,40,{size:27,bold:true,color:P.violet,align:"center"}); } x+=285; }
 box(s,"The dashboard connects each module with a visible preparation plan and a record of completed work.",70,530,950,42,{size:22,color:P.ink});
 footer(s,3); note(s,"Feature-level product model. The sequence describes the intended learning workflow.");
}

// 4 core modules
{
 const s=pres.slides.add(); s.background.fill=P.paper; header(s,4,"Core product modules","Each module covers one part of placement preparation while sharing the same profile and progress context.");
 const modules=[
 ["Company Intelligence","Official career links, practice blueprints, reviewed source evidence",P.violet],
 ["Coding Workspace","Timed problems, language selection, test cases, run and submit states",P.blue],
 ["AI Interview","Question prompts, answer timing, structured system-generated feedback",P.teal],
 ["Resume Analyzer","Skills, projects, role alignment, and improvement suggestions",P.gold],
 ["7-Day Plan","Daily tasks, estimated effort, completion tracking",P.red],
 ["Analytics & History","Consistency, practice records, and performance trends",P.violet]
 ];
 let y=245; modules.forEach((m,i)=>{ const col=i%2, row=Math.floor(i/2); const xx=70+col*565, yy=y+row*126; rect(s,xx,yy,8,72,m[2],4); box(s,m[0],xx+28,yy,490,25,{size:21,bold:true,color:P.ink}); box(s,m[1],xx+28,yy+34,490,44,{size:15,color:P.muted}); });
 footer(s,4); note(s,"Module list taken from the implemented project scope.");
}

// 5 company data
{
 const s=pres.slides.add(); s.background.fill=P.white; header(s,5,"Company intelligence and data integrity","The company area treats current vacancies and preparation guidance differently.");
 box(s,"24 companies in the directory",70,244,400,40,{size:27,bold:true,color:P.ink});
 box(s,"Google, Amazon, Microsoft, Meta, Apple, Adobe, Uber, Atlassian, Zoho, Freshworks, Razorpay, Swiggy, Zomato, Meesho, Groww, CRED, TCS, Infosys, Wipro, Accenture, Cognizant, HCL, Capgemini, and Tech Mahindra.",70,302,430,145,{size:17,color:P.muted});
 line(s,560,236,0,300,P.line,2);
 box(s,"Data rules",630,244,220,32,{size:27,bold:true,color:P.ink});
 bullet(s,632,310,470,"Official career portals","Every listed company links to its official careers page for live vacancy information.",P.violet);
 bullet(s,632,410,470,"Evidence before claims","Historical reports require a reviewed source URL before the UI presents them.",P.teal);
 bullet(s,632,510,470,"Practice, clearly labelled","Blueprints use suggested practice topics and do not claim an official hiring process.",P.gold);
 box(s,"Source of truth for vacancies: company career portals",70,570,1040,30,{size:17,bold:true,color:P.violet});
 footer(s,5); note(s,"Current implementation contains 24 company records and 24 official careers URLs. Practice content uses visible disclosures, not definitive hiring claims.");
}

// 6 architecture
{
 const s=pres.slides.add(); s.background.fill=P.paper; header(s,6,"Technical architecture","A React frontend connects to FastAPI services and specialized, controlled integrations.");
 const cols=[
 ["Client", "React + TypeScript\nTailwind CSS\nFramer Motion\nResponsive app shell", P.navy],
 ["API", "FastAPI + Python\nAuthentication\nProfiles and plans\nCompanies, resume, coding", P.violet],
 ["Services", "Groq cloud AI\nDocker code runner\nOpenCV face presence\nBrowser speech output", P.blue],
 ["Data", "SQLite for MVP\nSchema supports users, resumes, tests, records\nPostgres + Redis planned for scale", P.teal]
 ];
 let x=70; cols.forEach((c,i)=>{ rect(s,x,268,250,230,c[2],14); box(s,c[0],x+24,294,195,28,{size:24,bold:true,color:P.white}); box(s,c[1],x+24,348,200,110,{size:17,color:"#EEF1FF"}); if(i<3)box(s,"→",x+253,360,48,34,{size:23,bold:true,color:P.violet,align:"center"}); x+=295; });
 box(s,"The frontend uses service abstractions so backend endpoints can evolve without hardcoding data into page components.",70,560,1070,40,{size:19,color:P.muted});
 footer(s,6); note(s,"Architecture represents the codebase. SQLite is MVP storage. PostgreSQL and Redis remain planned deployment upgrades.");
}

// 7 interview voice vision
{
 const s=pres.slides.add(); s.background.fill=P.white; header(s,7,"AI interview, voice, and face presence","Feedback is presented as system-generated guidance rather than a judgment of a student’s personality or employability.");
 box(s,"Interview flow",70,242,250,30,{size:22,bold:true,color:P.ink});
 const flow=["Select question","Record response","Review indicators","Practice again"]; let x=70; flow.forEach((t,i)=>{ rect(s,x,300,228,78,i===0?P.lilac:P.pale,10); box(s,t,x+18,324,190,28,{size:17,bold:true,color:P.ink,align:"center"}); if(i<3)box(s,"→",x+230,323,34,28,{size:22,bold:true,color:P.violet,align:"center"}); x+=285; });
 bullet(s,72,445,465,"Voice output","The mentor and live interview use browser speech synthesis for free, immediate spoken prompts.",P.violet);
 bullet(s,620,445,495,"Optional face check","With explicit camera permission, OpenCV checks temporary frames for face presence and centering. It does not store video or identify a person.",P.teal);
 box(s,"The UI explicitly avoids presenting this signal as eye tracking, identity verification, a personality score, or a hiring prediction.",70,580,1040,38,{size:18,bold:true,color:P.ink});
 footer(s,7); note(s,"Current scope: browser text-to-speech; optional OpenCV face detection checks a transient frame every five seconds. No video storage or identity recognition.");
}

// 8 security admin
{
 const s=pres.slides.add(); s.background.fill=P.paper; header(s,8,"Security and administration","The project adds controls around user access, content quality, AI usage, and code execution.");
 const items=[
 ["Access control","Admin routes allow only configured admin email addresses. Admins can suspend or reactivate users.",P.violet],
 ["AI quota controls","Daily per-user usage limits help manage Groq API capacity and cost exposure.",P.blue],
 ["Evidence moderation","Admins add and remove company evidence with a required source URL.",P.teal],
 ["Code isolation","Coding execution requires Docker. The unsafe local execution fallback is disabled.",P.red],
 ["Web protections","CORS restricts browser origins, and password reset endpoints support the authentication flow.",P.gold]
 ];
 items.forEach((it,i)=>{
   const col=i<3 ? 0 : 1; const row=i<3 ? i : i-3;
   const x=col===0 ? 70 : 650; const y=246+row*124;
   rect(s,x,y,10,10,it[2],5);
   box(s,it[0],x+30,y-4,250,25,{size:19,bold:true,color:P.ink});
   box(s,it[1],x+30,y+31,450,54,{size:16,color:P.muted});
 });
 footer(s,8); note(s,"Implemented security improvements include restricted CORS, Docker-only coding execution, password reset endpoints, AI quota control, and admin governance.");
}

// 9 journey
{
 const s=pres.slides.add(); s.background.fill=P.white; header(s,9,"Student journey","The product makes the next useful preparation action easy to find.");
 const journey=[
 ["Sign up", "Create account and profile"], ["Onboard", "Choose degree, skills, goals, target companies"], ["Prepare", "Use company practice, aptitude, coding, resume, interview"], ["Review", "See feedback, history, readiness indicators"], ["Plan next", "Follow the 7-day plan and repeat"]
 ];
 let y=235; journey.forEach((j,i)=>{const yy=y+i*78;rect(s,72,yy,40,40,i===0?P.violet:P.pale,20);box(s,String(i+1),72,yy+9,40,20,{size:14,bold:true,color:i===0?P.white:P.violet,align:"center"});box(s,j[0],142,yy+1,210,27,{size:20,bold:true,color:P.ink});box(s,j[1],390,yy+4,600,28,{size:17,color:P.muted}); if(i<4)line(s,92,yy+42,0,35,P.line,2);});
 box(s,"Result: a single record of preparation activity and a clearer next step for the student.",70,615,1000,32,{size:20,bold:true,color:P.ink});
 footer(s,9); note(s,"Representative journey based on the designed onboarding, practice, analytics and plan screens.");
}

//10 status & validation
{
 const s=pres.slides.add(); s.background.fill=P.paper; header(s,10,"Current project status","The foundation is implemented. Deployment readiness still needs production infrastructure and operational review.");
 box(s,"Implemented now",70,245,350,32,{size:24,bold:true,color:P.ink});
 bullet(s,72,308,410,"Premium post-login frontend","Dashboard, company directory, coding, AI interview, resume, plan, history, analytics, and admin views.",P.violet);
 bullet(s,72,418,410,"Core integrations","Groq cloud AI, browser speech synthesis, OpenCV face presence, and Docker-backed coding execution.",P.teal);
 box(s,"Next deployment work",650,245,350,32,{size:24,bold:true,color:P.ink});
 bullet(s,652,308,420,"Production services","Move from SQLite to PostgreSQL and add Redis rate limiting before a large active-user rollout.",P.blue);
 bullet(s,652,418,420,"Operational hardening","Configure SMTP delivery, rotate exposed API credentials, monitor quotas, and review company evidence regularly.",P.red);
 box(s,"Local verification completed: TypeScript build, Vite production build, Python compile check, and 7 backend security-flow tests.",70,585,1030,32,{size:17,bold:true,color:P.violet});
 footer(s,10); note(s,"Local checks at the time of this presentation: TypeScript passed, Vite build passed, backend compile passed, security flow tests: 7 passed. Production deployment remains separate work.");
}

//11 close
{
 const s=pres.slides.add(); s.background.fill=P.navy;
 box(s,"PLACEMENTOS",70,82,340,26,{size:17,bold:true,color:"#BDB1FF"});
 box(s,"Everything a student needs\nto prepare with clarity",70,142,720,125,{size:43,bold:true,color:P.white});
 box(s,"PlacementOS combines focused practice, clear evidence, and feedback that helps students decide what to improve next.",70,322,630,68,{size:21,color:"#D5DAEA"});
 line(s,70,450,650,0,P.violet,4);
 box(s,"Thank you",70,490,250,40,{size:28,bold:true,color:P.white});
 box(s,"Questions and project demo",70,545,390,28,{size:18,color:"#AAB4CE"});
 note(s,"Closing slide. Invite questions and demonstrate the dashboard, company directory, coding workspace, AI interview, or admin console.");
}

const candidatePath=path.join(TMP_DIR,"placementos-project-draft.pptx");
await (await PresentationFile.exportPptx(pres)).save(candidatePath);
const result = await finalizePresentation({
  workspaceDir, candidatePath, finalPath: FINAL_PPTX, pythonExecutable: RUNTIME_PYTHON,
  integrityValidatorPath: path.join(SKILL_DIR,"container_tools","inspect_presentation_package_integrity.py"),
  layoutValidatorPath: path.join(SKILL_DIR,"container_tools","inspect_presentation_layout_geometry.py"),
  layoutArgs:["--expected-slide-size-emu","12192000,6858000","--validate-bullet-geometry","--validate-heading-fit"],
  fontPolicy:{basis:"design",families:[font]}, verifyArtifactToolImport:true,
  receiptPath:path.join(TMP_DIR,"PlacementOS_Project_Presentation_Reviewed.validation.json")
});
console.log(JSON.stringify({ finalPath: FINAL_PPTX, result }, null, 2));
