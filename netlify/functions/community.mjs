import { getStore } from "@netlify/blobs";

const PRESENCE_TTL_MS = 15000;
const MAX_NAME_LENGTH = 18;
const DEFAULT_COLOR = "#38bdf8";
const CURSOR_STYLES = new Set(["ring", "comet", "sparkle", "orbit", "firing", "rainbow"]);

function jsonResponse(data, status = 200, origin = "*") {
  return new Response(status === 204 ? null : JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store, max-age=0",
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    }
  });
}
function currentManilaMonth(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone:"Asia/Manila", year:"numeric", month:"2-digit" }).formatToParts(date);
  return parts.find(p=>p.type==="year")?.value + "-" + parts.find(p=>p.type==="month")?.value;
}
function cleanDisplayName(value, fallback) {
  if (typeof value !== "string") return fallback;
  return value.replace(/[<>]/g,"").trim().slice(0,MAX_NAME_LENGTH) || fallback;
}
function validColor(value) {
  return typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value) ? value.toLowerCase() : DEFAULT_COLOR;
}

export default async request => {
  const requestOrigin=request.headers.get("origin"), endpointOrigin=new URL(request.url).origin;
  if (requestOrigin && requestOrigin !== endpointOrigin) return jsonResponse({error:"Origin not allowed."},403,endpointOrigin);
  if (request.method==="OPTIONS") return jsonResponse({},204,endpointOrigin);
  if (request.method!=="POST") return jsonResponse({error:"Use POST."},405,endpointOrigin);
  const contentLength=Number(request.headers.get("content-length")||0);
  if (contentLength>5000) return jsonResponse({error:"Request too large."},413,endpointOrigin);

  try {
    const body=await request.json(), visitorId=typeof body.visitorId==="string"?body.visitorId:"";
    if (!/^[a-f0-9]{32}$/i.test(visitorId)) return jsonResponse({error:"Invalid anonymous visitor ID."},400,endpointOrigin);
    const fallbackName="Guest_"+visitorId.slice(-4).toUpperCase(), displayName=cleanDisplayName(body.displayName,fallbackName), color=validColor(body.color), cursorStyle=CURSOR_STYLES.has(body.cursorStyle)?body.cursorStyle:"ring";
    const showCursor=body.showCursor===true && Number.isFinite(body.x) && Number.isFinite(body.y);
    const x=showCursor?Math.max(0,Math.min(1,body.x)):null, y=showCursor?Math.max(0,Math.min(1,body.y)):null;
    const now=Date.now(), month=currentManilaMonth(new Date(now));
    const store=getStore({name:"portfolio-community",consistency:"strong"});

    await store.set("visits/"+month+"/"+visitorId,JSON.stringify({firstSeen:now}),{onlyIfNew:true});
    await store.set("presence/"+visitorId,JSON.stringify({name:displayName,color,cursorStyle,x,y,showCursor,lastSeen:now}));
    const likeKey="likes/"+visitorId;
    if(body.liked===true) await store.set(likeKey,JSON.stringify({likedAt:now}),{onlyIfNew:true});
    else await store.delete(likeKey);

    const [monthly,presence,likes]=await Promise.all([
      store.list({prefix:"visits/"+month+"/"}),store.list({prefix:"presence/"}),store.list({prefix:"likes/"})
    ]);
    const online=[];
    for(const blob of presence.blobs){
      const person=await store.get(blob.key,{type:"json",consistency:"strong"});
      if(!person || now-Number(person.lastSeen||0)>PRESENCE_TTL_MS){await store.delete(blob.key);continue;}
      online.push({
        id:blob.key.slice("presence/".length),name:cleanDisplayName(person.name,"Guest"),color:validColor(person.color),cursorStyle:CURSOR_STYLES.has(person.cursorStyle)?person.cursorStyle:"ring",
        x:Number.isFinite(person.x)?person.x:null,y:Number.isFinite(person.y)?person.y:null,
        showCursor:person.showCursor===true,lastSeen:person.lastSeen
      });
    }
    online.sort((a,b)=>b.lastSeen-a.lastSeen);
    return jsonResponse({month,monthlyVisitors:monthly.blobs.length,currentViewers:online.length,hearts:likes.blobs.length,online:online.slice(0,60),refreshedAt:now},200,endpointOrigin);
  } catch(error) {
    console.error("Portfolio community endpoint error:",error);
    return jsonResponse({error:"The portfolio community service is temporarily unavailable."},503,endpointOrigin);
  }
};