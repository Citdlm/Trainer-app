function getSt(){
  return window.st||{
    phase:1,day:0,moonMode:false,moonDay:0,
    sess:{checks:{},sets:{},start:null},
    food:[],log:[],meas:[],goal:null,scrub:null,
    lock:false,openEx:null,hc:{available:false,granted:false},
    notif:{w:{on:false,t:"18:00",d:[1,3,5]},f:{on:false,t:"14:00"}}
  };
}
function getHB(){
  return window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.HealthBridge;
}

/* ===== Ejercicio / Estiramiento / Calentamiento → patrón de animación + músculos ===== */
var MAP=[
  [/círculos de cadera/i,"hipcircles",["glúteos","core"]],
  [/gato-vaca/i,"catcow",["espalda","core"]],
  [/sentadilla profunda/i,"deepsquat",["glúteos","cuádriceps","core"]],
  [/jumping jacks|marcha rápida/i,"jacks",["cuádriceps","pantorrillas","hombros"]],
  [/cuádriceps de pie/i,"quadstretch",["cuádriceps"]],
  [/isquiotibiales sentada/i,"hamstretch",["isquios","espalda"]],
  [/figura 4/i,"fig4",["glúteos"]],
  [/flexor de cadera/i,"hipflexor",["cuádriceps","glúteos"]],
  [/pantorrillas en pared/i,"calfstretch",["pantorrillas"]],
  [/postura del niño/i,"childpose",["espalda","glúteos","hombros"]],
  [/cobra/i,"cobra",["espalda","core"]],
  [/respiración abdominal|descanso pélvico/i,"bellybreath",["core"]],
  [/mariposa reclinada/i,"butterfly",["glúteos","isquios"]],
  [/rodillas al pecho/i,"kneestochest",["espalda","glúteos"]],
  [/torsión espinal/i,"supinetwist",["espalda","core"]],
  [/piernas elevadas en la pared/i,"legsupwall",["isquios","pantorrillas","core"]],
  [/bebé feliz/i,"happybaby",["glúteos","isquios","espalda"]],
  [/estiramiento lateral/i,"sidestretch",["core","espalda"]],
  [/perro boca abajo/i,"downwarddog",["isquios","pantorrillas","espalda","hombros"]],
  [/estiramiento completo/i,"press",["espalda","hombros","core"]],
  [/puente a una pierna|hip thrust a una pierna/i,"singlebridge",["glúteos","isquios"]],
  [/hip thrust|puente/i,"bridge",["glúteos","isquios"]],
  [/peso muerto a una pierna|peso muerto rumano a una pierna/i,"singlehinge",["glúteos","isquios","espalda"]],
  [/peso muerto|buenos días|bisagra de cadera/i,"hinge",["glúteos","isquios","espalda"]],
  [/zancada/i,"lunge",["glúteos","cuádriceps"]],
  [/sentadilla sumo/i,"sumosquat",["glúteos","cuádriceps","isquios"]],
  [/sentadilla/i,"squat",["cuádriceps","glúteos"]],
  [/patada/i,"kick",["glúteos","isquios"]],
  [/abducci/i,"abduction",["glúteos"]],
  [/caminata lateral/i,"sidewalk",["glúteos","cuádriceps"]],
  [/superman/i,"superman",["espalda","glúteos"]],
  [/plancha lateral/i,"sideplank",["core","hombros"]],
  [/plancha con toque/i,"planktap",["core","hombros"]],
  [/mountain/i,"climbers",["core","cuádriceps","hombros"]],
  [/plancha/i,"plank",["core","hombros"]],
  [/fondos de tríceps/i,"dips",["brazos","hombros","pecho"]],
  [/flexion/i,"pushup",["pecho","brazos","hombros"]],
  [/jalón/i,"pulldown",["espalda","brazos"]],
  [/remo/i,"row",["espalda","brazos"]],
  [/elevaciones laterales/i,"latraise",["hombros"]],
  [/press/i,"press",["hombros","brazos"]],
  [/extensión de tríceps/i,"triceps",["brazos"]],
  [/curl de bíceps/i,"curl",["brazos"]],
  [/bicho muerto/i,"deadbug",["core"]],
  [/elevación de piernas|crunch/i,"legraise",["core"]],
  [/pantorrilla/i,"calfraise",["pantorrillas"]]
];

function info(n){
  var r=MAP.find(function(x){return x[0].test(n);});
  return r?{pat:r[1],m:r[2]}:{pat:"squat",m:["core"]};
}

var POSE={
  squat:[[50,14,50,27,50,54,50,71,50,88,50,71,50,88,58,36,66,32],[52,32,47,44,36,68,62,70,52,88,62,70,52,88,58,44,68,42]],
  sumosquat:[[50,14,50,27,50,54,42,71,36,88,58,71,64,88,50,40,50,52],[50,32,50,44,50,68,34,70,32,88,66,70,68,88,50,54,50,66]],
  deepsquat:[[50,24,50,36,44,60,62,64,56,88,38,64,44,88,54,48,52,58],[50,34,50,46,46,72,66,68,58,88,34,68,42,88,56,58,50,66]],
  bridge:[[10,84,20,84,42,84,62,66,66,86,62,66,66,86,32,86,44,86],[10,84,20,84,42,68,62,64,66,86,62,64,66,86,32,86,44,86]],
  singlebridge:[[10,84,20,84,42,84,62,66,66,86,62,66,66,86,32,86,44,86],[10,84,20,84,42,66,62,64,66,86,64,50,84,34,32,86,44,86]],
  lunge:[[50,14,50,27,50,54,50,71,50,88,50,71,50,88,44,42,50,50],[50,26,50,38,50,64,66,68,66,88,42,80,26,86,44,52,50,60]],
  hinge:[[50,14,50,27,50,54,50,71,50,88,50,71,50,88,52,40,52,54],[74,36,64,42,38,54,42,70,46,88,42,70,46,88,64,56,64,70]],
  singlehinge:[[50,14,50,27,50,54,50,71,50,88,50,71,50,88,52,40,52,54],[76,50,64,52,42,54,46,71,48,88,26,52,10,50,64,66,64,80]],
  kick:[[80,52,70,58,36,60,36,84,22,86,36,84,22,86,71,72,72,86],[80,52,70,58,36,60,36,84,22,86,20,54,6,46,71,72,72,86]],
  abduction:[[50,14,50,27,50,54,50,71,50,88,52,71,52,88,44,40,42,50],[48,14,49,27,50,54,50,71,50,88,66,64,82,72,43,40,40,50]],
  sidewalk:[[44,22,44,35,44,60,48,74,44,88,52,74,48,88,50,46,56,46],[54,22,54,35,54,60,44,74,40,88,66,74,68,88,60,46,66,46]],
  plank:[[82,58,72,62,40,70,24,76,8,82,24,76,8,82,72,74,72,86],[82,56,72,60,40,68,24,75,8,82,24,75,8,82,72,73,72,86]],
  sideplank:[[78,66,68,70,40,78,24,82,10,86,24,82,10,86,68,78,68,86],[78,54,68,58,40,66,24,74,10,84,24,74,10,84,68,72,68,86]],
  planktap:[[82,58,72,62,40,70,24,76,8,82,24,76,8,82,72,74,72,86],[82,58,72,62,40,70,24,76,8,82,24,76,8,82,76,68,72,62]],
  climbers:[[82,58,72,62,40,70,58,72,50,84,24,76,8,82,72,74,72,86],[82,58,72,62,40,70,24,76,8,82,58,72,50,84,72,74,72,86]],
  pushup:[[84,54,72,58,40,68,24,76,8,84,24,76,8,84,72,72,72,86],[84,70,72,74,40,78,24,82,8,86,24,82,8,86,62,78,72,86]],
  dips:[[64,34,60,44,60,64,76,66,78,86,76,66,78,86,48,50,44,60],[64,46,60,56,60,76,76,72,78,86,76,72,78,86,44,54,44,60]],
  superman:[[82,84,70,84,44,85,26,86,10,86,26,86,10,86,82,85,92,86],[80,68,68,74,44,84,24,78,8,70,24,78,8,70,82,66,94,62]],
  row:[[74,36,64,42,38,54,42,70,46,88,42,70,46,88,64,56,64,70],[74,36,64,42,38,54,42,70,46,88,42,70,46,88,54,48,60,56]],
  pulldown:[[50,24,50,36,50,62,46,84,30,86,54,84,38,86,44,18,46,6],[50,24,50,36,50,62,46,84,30,86,54,84,38,86,40,44,46,34]],
  press:[[50,14,50,27,50,54,50,71,50,88,50,71,50,88,54,38,54,26],[46,14,50,27,50,54,50,71,50,88,50,71,50,88,54,14,54,2]],
  latraise:[[50,14,50,27,50,54,48,71,48,88,52,71,52,88,44,40,42,54],[50,14,50,27,50,54,48,71,48,88,52,71,52,88,32,27,16,27]],
  triceps:[[50,14,50,27,50,54,50,71,50,88,50,71,50,88,48,14,40,24],[50,14,50,27,50,54,50,71,50,88,50,71,50,88,48,14,48,2]],
  curl:[[50,14,50,27,50,54,50,71,50,88,50,71,50,88,52,41,52,55],[50,14,50,27,50,54,50,71,50,88,50,71,50,88,52,41,60,28]],
  deadbug:[[12,84,24,84,48,84,52,64,68,64,52,64,68,64,26,68,28,54],[12,84,24,84,48,84,68,80,86,82,52,64,68,64,14,82,4,84]],
  legraise:[[10,84,20,84,44,84,62,84,80,84,62,84,80,84,32,86,44,86],[10,84,20,84,44,84,44,66,44,48,44,66,44,48,32,86,44,86]],
  calfraise:[[50,16,50,29,50,56,50,73,50,88,50,73,50,88,46,42,46,54],[50,10,50,23,50,50,50,67,50,82,50,67,50,82,46,36,46,48]],
  hipcircles:[[46,14,48,27,56,54,46,71,44,88,56,71,56,88,60,40,58,52],[54,14,52,27,44,54,44,71,44,88,54,71,56,88,40,40,42,52]],
  catcow:[[82,44,70,58,36,60,36,84,22,86,36,84,22,86,70,72,70,86],[80,66,70,48,36,50,36,84,22,86,36,84,22,86,70,68,70,86]],
  jacks:[[50,14,50,27,50,54,50,71,48,88,50,71,52,88,44,40,44,52],[50,12,50,25,50,52,38,70,32,88,62,70,68,88,36,16,42,4]],
  quadstretch:[[50,14,50,27,50,54,50,71,50,88,52,71,52,88,46,40,46,52],[50,14,50,27,50,54,50,71,50,88,48,72,38,56,44,42,38,56]],
  hamstretch:[[30,36,30,50,30,84,54,84,78,84,46,74,38,86,36,64,44,74],[56,54,48,62,30,84,54,84,78,84,46,74,38,86,60,72,74,80]],
  fig4:[[12,84,24,84,48,84,66,64,74,86,56,66,66,64,36,86,48,86],[12,84,24,84,48,82,54,56,64,68,46,58,54,56,36,70,48,60]],
  hipflexor:[[48,18,48,32,48,58,66,62,68,86,46,84,24,86,48,44,48,54],[56,22,56,36,58,62,74,64,72,86,44,84,22,86,56,48,56,58]],
  calfstretch:[[54,16,52,29,48,55,58,72,58,88,36,72,30,88,64,34,76,34],[62,18,58,31,52,56,64,72,60,88,36,72,28,88,68,34,78,34]],
  childpose:[[34,34,34,48,32,72,46,84,24,86,46,84,24,86,38,60,44,70],[64,78,54,74,30,74,46,84,24,86,46,84,24,86,70,82,86,86]],
  cobra:[[82,82,70,84,44,85,26,86,10,86,26,86,10,86,66,86,74,86],[80,58,70,66,44,84,26,86,10,86,26,86,10,86,70,76,72,86]],
  bellybreath:[[12,84,24,84,48,84,64,64,72,86,64,64,72,86,32,78,42,76],[12,84,24,84,48,84,64,64,72,86,64,64,72,86,32,74,42,71]],
  butterfly:[[12,84,24,84,48,84,62,68,70,84,62,72,70,84,34,86,46,86],[12,84,24,84,48,84,60,78,68,85,60,82,68,85,34,86,46,86]],
  kneestochest:[[12,84,24,84,48,83,44,62,54,68,44,62,54,68,34,72,44,64],[12,84,24,82,48,79,38,58,48,64,38,58,48,64,32,68,40,60]],
  supinetwist:[[12,84,24,84,48,84,62,64,70,86,62,64,70,86,24,70,24,56],[12,84,24,84,48,82,58,76,66,85,56,80,64,86,24,70,24,56]],
  legsupwall:[[22,84,34,84,60,84,62,56,62,28,62,56,62,28,44,86,54,86],[22,84,34,84,60,84,60,56,58,28,64,56,66,28,44,86,54,86]],
  happybaby:[[12,84,24,84,48,84,46,64,52,50,46,64,52,50,36,68,48,54],[12,84,24,84,48,82,42,60,46,44,42,60,46,44,34,64,44,48]],
  sidestretch:[[50,34,50,48,50,76,38,82,48,86,62,82,52,86,54,34,52,20],[38,38,42,50,50,76,38,82,48,86,62,82,52,86,36,30,26,24]],
  downwarddog:[[64,66,58,58,42,32,28,58,16,86,32,60,18,82,68,72,78,86],[64,66,58,58,42,32,32,60,18,82,28,58,16,86,68,72,78,86]]
};

var NS="http://www.w3.org/2000/svg";
function figSVG(pat){
  return '<svg class="fig" data-pat="'+pat+'" viewBox="0 0 100 96" style="width:100%;max-width:300px;background:var(--bg);border-radius:12px"></svg>';
}
function zoneColor(z,act,heat){
  return act.has(z)?"var(--sakura)":heat[z]?"rgba(138,164,124,"+Math.min(.3+.18*heat[z],.85)+")":"var(--line)";
}
function bodySVG(act,heat){
  function c(z){return 'fill="'+zoneColor(z,act,heat||{})+'"';}
  var B='fill="var(--line)"';
  return '<svg viewBox="0 0 140 150" style="width:100%;max-width:300px"><g>'+
    '<circle cx="35" cy="14" r="9" '+B+'/><rect x="21" y="26" width="28" height="50" rx="12" '+B+'/>'+
    '<rect x="9" y="28" width="9" height="44" rx="4" '+B+'/><rect x="52" y="28" width="9" height="44" rx="4" '+B+'/>'+
    '<rect x="22" y="76" width="12" height="70" rx="6" '+B+'/><rect x="36" y="76" width="12" height="70" rx="6" '+B+'/>'+
    '<circle cx="21" cy="32" r="6" '+c("hombros")+'/><circle cx="49" cy="32" r="6" '+c("hombros")+'/>'+
    '<ellipse cx="35" cy="40" rx="10" ry="6" '+c("pecho")+'/><rect x="9" y="38" width="9" height="28" rx="4" '+c("brazos")+'/>'+
    '<rect x="52" y="38" width="9" height="28" rx="4" '+c("brazos")+'/><rect x="28" y="50" width="14" height="22" rx="6" '+c("core")+'/>'+
    '<rect x="22" y="80" width="12" height="34" rx="6" '+c("cuádriceps")+'/><rect x="36" y="80" width="12" height="34" rx="6" '+c("cuádriceps")+'/>'+
    '<rect x="23" y="118" width="10" height="26" rx="5" '+c("pantorrillas")+'/><rect x="37" y="118" width="10" height="26" rx="5" '+c("pantorrillas")+'/></g>'+
    '<g><circle cx="105" cy="14" r="9" '+B+'/><rect x="91" y="26" width="28" height="50" rx="12" '+B+'/>'+
    '<rect x="79" y="28" width="9" height="44" rx="4" '+B+'/><rect x="122" y="28" width="9" height="44" rx="4" '+B+'/>'+
    '<rect x="92" y="76" width="12" height="70" rx="6" '+B+'/><rect x="106" y="76" width="12" height="70" rx="6" '+B+'/>'+
    '<circle cx="91" cy="32" r="6" '+c("hombros")+'/><circle cx="119" cy="32" r="6" '+c("hombros")+'/>'+
    '<ellipse cx="105" cy="46" rx="13" ry="14" '+c("espalda")+'/><rect x="79" y="38" width="9" height="28" rx="4" '+c("brazos")+'/>'+
    '<rect x="122" y="38" width="9" height="28" rx="4" '+c("brazos")+'/><ellipse cx="98" cy="80" rx="8" ry="8" '+c("glúteos")+'/>'+
    '<ellipse cx="112" cy="80" rx="8" ry="8" '+c("glúteos")+'/><rect x="92" y="90" width="12" height="28" rx="6" '+c("isquios")+'/>'+
    '<rect x="106" y="90" width="12" height="28" rx="6" '+c("isquios")+'/><rect x="93" y="122" width="10" height="22" rx="5" '+c("pantorrillas")+'/>'+
    '<rect x="107" y="122" width="10" height="22" rx="5" '+c("pantorrillas")+'/></g></svg>';
}

function exVisual(n){
  var i=info(n);
  var tags=i.m.map(function(z){return '<span class="tag">'+z+'</span>';}).join(" ")||'<span class="note">Cuerpo completo</span>';
  return '<div style="margin-top:8px">'+figSVG(i.pat)+
    '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">'+
    '<div style="flex:1;min-width:150px">'+bodySVG(new Set(i.m),{})+'<p class="note" style="text-align:center">frente · espalda</p></div>'+
    '<div>'+tags+'</div>'+
    '</div></div>';
}

/* animación */
var animOn=false;
function startAnims(){
  document.querySelectorAll("svg.fig").forEach(function(s){
    if(s.dataset.ok)return;
    s.dataset.ok=1;
    function mk(t,a){var e=document.createElementNS(NS,t);for(var k in a)e.setAttribute(k,a[k]);s.appendChild(e);return e;}
    mk("line",{x1:0,y1:90,x2:100,y2:90,stroke:"var(--line)","stroke-width":2});
    function L(){return mk("polyline",{fill:"none","stroke-width":4.5,"stroke-linecap":"round","stroke-linejoin":"round"});}
    s._p={leg2:L(),leg1:L(),torso:L(),arm:L()};
    s._p.leg2.setAttribute("stroke","var(--sage)");
    s._p.leg1.setAttribute("stroke","var(--sageD)");
    s._p.torso.setAttribute("stroke","var(--sageD)");
    s._p.arm.setAttribute("stroke","var(--sakuraD)");
    s._h=mk("circle",{r:6,fill:"var(--sageD)"});
  });
  if(!animOn){animOn=true;requestAnimationFrame(tick);}
}
function tick(t){
  document.querySelectorAll("svg.fig").forEach(function(s){
    if(!s._p)return;
    var P=POSE[s.dataset.pat]||POSE.squat;
    var k=(1-Math.cos(t/2600*2*Math.PI))/2;
    var q=P[0].map(function(a,i){return a+(P[1][i]-a)*k;});
    function pt(i){return q[2*i]+","+q[2*i+1];}
    s._h.setAttribute("cx",q[0]);s._h.setAttribute("cy",q[1]);
    s._p.torso.setAttribute("points",pt(1)+" "+pt(2));
    s._p.leg1.setAttribute("points",pt(2)+" "+pt(3)+" "+pt(4));
    s._p.leg2.setAttribute("points",pt(2)+" "+pt(5)+" "+pt(6));
    s._p.arm.setAttribute("points",pt(1)+" "+pt(7)+" "+pt(8));
  });
  requestAnimationFrame(tick);
}

/* ===== Racha semanal ===== */
var DAY=864e5;
function mon(d){var x=new Date(d);x.setHours(0,0,0,0);x.setDate(x.getDate()-((x.getDay()+6)%7));return x.getTime();}
function cntWeek(w){var s=getSt();return(s.log||[]).filter(function(x){return x.start>=w&&x.start<w+7*DAY;}).length;}
function streakInfo(){
  var s=getSt(),pList=window.PHASES||[{id:1,days:[1,2,3]}];
  var p=pList.find(function(x){return x.id===s.phase;})||pList[0],goal=p.days.length;
  var w=mon(Date.now()),n=0;
  var cur=cntWeek(w);if(cur>=goal)n++;w-=7*DAY;
  while(cntWeek(w)>=goal&&n<520){n++;w-=7*DAY;}
  var m0=mon(Date.now()),dots=[];
  for(var i=0;i<7;i++){
    (function(idx){
      dots.push((s.log||[]).some(function(x){return x.start>=m0+idx*DAY&&x.start<m0+(idx+1)*DAY;}));
    })(i);
  }
  return{n:n,cur:cur,goal:goal,dots:dots};
}

/* ===== Avatar ===== */
function smooth(pts){
  var n=pts.length,d="M"+pts[0][0]+","+pts[0][1];
  for(var i=0;i<n;i++){
    var p0=pts[(i-1+n)%n],p1=pts[i],p2=pts[(i+1)%n],p3=pts[(i+2)%n];
    d+="C"+(p1[0]+(p2[0]-p0[0])/6)+","+(p1[1]+(p2[1]-p0[1])/6)+" "+(p2[0]-(p3[0]-p1[0])/6)+","+(p2[1]-(p3[1]-p1[1])/6)+" "+p2[0]+","+p2[1];
  }
  return d+"Z";
}
function frontPath(m){
  var w=m.waist*.25,h=m.hip*.26,t=2+m.thigh*.38,cx=70,
    R=[[6,32],[26,42],[24,70],[w,100],[h,135],[t,160],[t-3,205],[t-8,262],[t-8,272],[3,272],[4,205],[2,152]],
    L=R.slice().reverse().map(function(p){return[-p[0],p[1]];});
  return smooth(R.concat(L).map(function(p){return[cx+p[0],p[1]];}));
}
function sidePath(m){
  var gl=m.hip*.17,bl=m.waist*.12,th=m.thigh*.13+3,cx=70,
    P=[[-5,33],[-12,62],[-8,102],[-gl*.7,125],[-gl,142],[-gl*.6,172],[-7,205],[-9,235],[-8,272],[16,274],[6,262],[7,205],[th,172],[9,140],[bl,102],[14,66],[6,34]];
  return smooth(P.map(function(p){return[cx+p[0],p[1]];}));
}
function measAt(dayTs){
  var s=getSt(),a=(s.meas||[]).slice().sort(function(x,y){return x.t-y.t;});
  if(!a.length)return null;
  if(dayTs<=a[0].t)return a[0];
  for(var i=1;i<a.length;i++){
    if(dayTs<=a[i].t){
      var k=(dayTs-a[i-1].t)/(a[i].t-a[i-1].t);
      function f(K){return a[i-1][K]+(a[i][K]-a[i-1][K])*k;}
      return{waist:f("waist"),hip:f("hip"),thigh:f("thigh")};
    }
  }
  return a[a.length-1];
}
function avatarBlock(){
  var s=getSt(),a=(s.meas||[]).slice().sort(function(x,y){return x.t-y.t;});
  if(!a.length)return '<p class="note">Guarda tus medidas para ver tu avatar.</p>';
  var first=a[0].t,span=Math.max(0,Date.now()-first),sc=s.scrub==null?span:Math.min(s.scrub,span),ts=first+sc,m=measAt(ts),g=s.goal,
    ghost=g?'<path d="'+frontPath(g)+'" fill="none" stroke="var(--sakura)" stroke-width="2" stroke-dasharray="5 4"/>':"",
    ghostS=g?'<path d="'+sidePath(g)+'" fill="none" stroke="var(--sakura)" stroke-width="2" stroke-dasharray="5 4"/>':"",
    st0=a[0];
  function d(K){return(m[K]-st0[K]).toFixed(1);}
  var arms='<line x1="44" y1="48" x2="'+(70-m.hip*.26-8)+'" y2="130" stroke="var(--sage)" stroke-width="9" stroke-linecap="round" opacity=".6"/><line x1="96" y1="48" x2="'+(70+m.hip*.26+8)+'" y2="130" stroke="var(--sage)" stroke-width="9" stroke-linecap="round" opacity=".6"/>';
  return '<svg viewBox="0 0 280 290" style="width:100%;max-width:420px"><g transform="translate(0,0)"><circle cx="70" cy="18" r="11" fill="var(--sage)" opacity=".6"/>'+arms+'<path d="'+frontPath(m)+'" fill="var(--sage)" fill-opacity=".45" stroke="var(--sageD)" stroke-width="2"/>'+ghost+'</g>'+
    '<g transform="translate(140,0)"><circle cx="72" cy="18" r="11" fill="var(--sage)" opacity=".6"/><path d="'+sidePath(m)+'" fill="var(--sage)" fill-opacity=".45" stroke="var(--sageD)" stroke-width="2"/>'+ghostS+'</g></svg>'+
    '<input type="range" id="scrub" min="0" max="'+Math.max(1,span)+'" step="'+DAY+'" value="'+sc+'" style="width:100%" '+(span<DAY?"disabled":"")+'>'+
    '<p class="note">'+new Date(ts).toLocaleDateString("es-MX",{day:"numeric",month:"long"})+' · cintura '+d("waist")+' cm · cadera '+d("hip")+' cm · muslo '+d("thigh")+' cm (vs. tu primer registro)'+(g?" · línea punteada = tu meta":"")+'</p>';
}
function weekHeat(){
  var s=getSt(),h={},lim=Date.now()-7*DAY;
  (s.log||[]).filter(function(x){return x.start>lim;}).forEach(function(x){
    (x.muscles||[]).forEach(function(z){h[z]=(h[z]||0)+1;});
  });
  return h;
}
function vProg(){
  var s=getSt(),S=streakInfo(),h=weekHeat(),last=(s.meas||[]).slice().sort(function(x,y){return y.t-x.t;})[0]||{},g=s.goal||{},D=["L","M","X","J","V","S","D"];
  function num(id,v,ph){return '<input type="number" id="'+id+'" value="'+(v||"")+'" placeholder="'+ph+'" style="width:30%">';}
  var dotsHtml=S.dots.map(function(x,i){
    return '<span style="flex:1;text-align:center;padding:8px 0;border-radius:10px;background:'+(x?"var(--sage)":"var(--line)")+';color:'+(x?"#fff":"var(--soft)")+'">'+D[i]+'</span>';
  }).join("");
  var logList=(s.log||[]).slice(-6).reverse().map(function(item,i){
    var idx=s.log.length-1-i;
    var mins=item.watchMin||item.durationMin||Math.max(1,Math.round((item.end-item.start)/60000));
    var durTxt=' · ⏱️ '+mins+' min'+(item.watchMin?' (reloj)':'');
    var hrTxt=item.hr?(' · ♥ '+item.hr.avg+' prom / '+item.hr.max+' máx'):"";
    var btnTxt='<button class="alt" data-f="hr" data-i="'+idx+'">'+(item.hr&&item.watchMin?'↻ Reloj':'⌚ Reloj')+'</button>';
    return '<div class="row"><div style="flex:1"><b>'+esc(item.title)+'</b><br><span class="note">'+new Date(item.start).toLocaleDateString("es-MX",{day:"numeric",month:"short"})+durTxt+hrTxt+'</span></div>'+btnTxt+'</div>';
  }).join("")||'<span class="note">Aún no hay sesiones.</span>';

  return '<h1>Progreso</h1>'+
    '<div class="card"><div class="big">🔥 '+S.n+' '+(S.n===1?"semana":"semanas")+'</div><span class="note">racha cumpliendo tu meta semanal ('+S.goal+' sesiones). Esta semana: '+S.cur+'/'+S.goal+'. Los días de descanso o Moon Cycle no rompen la racha.</span>'+
    '<div style="display:flex;gap:6px;margin-top:8px">'+dotsHtml+'</div></div>'+
    '<div class="card"><h3>Tu avatar</h3><div id="avatar">'+avatarBlock()+'</div>'+
    '<p class="note">Es una ilustración que se ajusta a las medidas que registras (se interpola día por día entre registros); no es un escaneo ni una predicción. Mídete 1 vez por semana, mismo momento del día.</p></div>'+
    '<div class="card"><b>Medidas de hoy (cm)</b><p>'+num("m_waist",last.waist,"cintura")+' '+num("m_hip",last.hip,"cadera")+' '+num("m_thigh",last.thigh,"muslo")+'</p><button class="main" data-f="meas">Guardar medidas</button>'+
    '<p style="margin-top:14px"><b>Meta (opcional)</b></p><p>'+num("g_waist",g.waist,"cintura")+' '+num("g_hip",g.hip,"cadera")+' '+num("g_thigh",g.thigh,"muslo")+'</p><button class="alt" data-f="goal">Guardar meta</button></div>'+
    '<div class="card"><b>Zonas trabajadas (7 días)</b>'+bodySVG(new Set(),h)+'<p class="note">Más verde = más sesiones. '+(Object.keys(h).map(function(z){return z+" ×"+h[z];}).join(" · ")||"Aún sin sesiones esta semana.")+'</p></div>'+
    '<h2>Sesiones</h2><div class="card">'+logList+
    '<p class="note">Galaxy Watch 7: sincroniza pulsaciones y duración del ejercicio desde Samsung Health vía Health Connect. Si acabas de terminar, abre Samsung Health unos segundos y toca ⌚ Reloj.</p></div>';
}

/* ===== Ajustes extra: huella y recordatorios ===== */
function setExtra(){
  var s=getSt(),D=[["L",1],["M",2],["X",3],["J",4],["V",5],["S",6],["D",0]],n=s.notif||{w:{on:false,t:"18:00",d:[1,3,5]},f:{on:false,t:"14:00"}};
  var dChips=D.map(function(pair){
    var l=pair[0],v=pair[1];
    return '<button class="chip '+(n.w.d.includes(v)?"on":"")+'" data-f="wd" data-v="'+v+'">'+l+'</button>';
  }).join("");
  return '<div class="card"><b>Bloqueo con huella</b><p class="note">'+(s.lock?"Activo":"Desactivado")+'. Pide huella (o PIN) al abrir la app y tras 30 s en segundo plano.</p><button class="alt" data-f="lock">'+(s.lock?"Desactivar":"Activar")+'</button></div>'+
    '<div class="card"><b>Recordatorios</b><p><label><input type="checkbox" id="nw_on" '+(n.w.on?"checked":"")+'> Entrenar</label> <input type="time" id="nw_t" value="'+n.w.t+'"></p>'+
    '<div class="chips">'+dChips+'</div>'+
    '<p><label><input type="checkbox" id="nf_on" '+(n.f.on?"checked":"")+'> Registrar comida</label> <input type="time" id="nf_t" value="'+n.f.t+'"></p>'+
    '<button class="main" data-f="notif">Guardar recordatorios</button></div>';
}
async function scheduleAll(){
  var LN=window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.LocalNotifications;
  if(!LN)return toast("Los recordatorios solo funcionan en el APK");
  try{
    var p=await LN.requestPermissions();if(p.display!=="granted")return toast("Permite las notificaciones en Android");
    await LN.cancel({notifications:[1,2,3,4,5,6,7,20].map(function(id){return{id:id};})});
    var N=[],n=getSt().notif;
    if(n.w.on){
      var hm=n.w.t.split(":").map(Number);
      n.w.d.forEach(function(d){N.push({id:d+1,title:"Hora de entrenar 💪",body:"Tu sesión de hoy te espera. ¡Cuida tu racha!",schedule:{on:{weekday:d+1,hour:hm[0],minute:hm[1]},allowWhileIdle:true}});});
    }
    if(n.f.on){
      var hm2=n.f.t.split(":").map(Number);
      N.push({id:20,title:"Registra tu comida 🍽️",body:"Sube una foto y calcula tus calorías.",schedule:{on:{hour:hm2[0],minute:hm2[1]},allowWhileIdle:true}});
    }
    if(N.length)await LN.schedule({notifications:N});
    toast("Recordatorios guardados");
  }catch(e){toast("No se pudo programar: "+e.message);}
}

/* ===== Candado ===== */
var lockedAt=0;
function showLock(){
  var s=getSt(),hb=getHB();
  if(!s.lock||!hb)return;
  var o=document.getElementById("lock");
  if(!o){
    o=document.createElement("div");o.id="lock";
    o.style.cssText="position:fixed;inset:0;z-index:99;background:var(--bg);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px";
    o.innerHTML='<h1>Trainer</h1><button class="main" style="width:240px" id="unlock">Desbloquear</button><span class="note" id="lmsg"></span>';
    document.body.appendChild(o);
    o.querySelector("#unlock").onclick=tryUnlock;
  }
  o.style.display="flex";tryUnlock();
}
async function tryUnlock(){
  try{
    await getHB().authenticate();
    document.getElementById("lock").style.display="none";
  }catch(e){
    document.getElementById("lmsg").textContent="No se pudo verificar. Toca para reintentar.";
  }
}
document.addEventListener("visibilitychange",function(){
  if(document.hidden)lockedAt=Date.now();
  else if(getSt().lock&&Date.now()-lockedAt>30000)showLock();
});

/* ===== Hooks ===== */
function afterRender(){
  startAnims();
  var d=document.getElementById("scrub");
  if(d)d.oninput=function(){
    getSt().scrub=+d.value;
    document.getElementById("avatar").innerHTML=avatarBlock();
    var n=document.getElementById("scrub");
    n.oninput=d.oninput;n.focus();
  };
}
document.addEventListener("click",async function(e){
  var t=e.target.closest("button");if(!t)return;
  var s=getSt();
  if(t.dataset.ex!==undefined){var k=t.dataset.ex;s.openEx=s.openEx===k?null:k;render();return;}
  var f=t.dataset.f;if(!f)return;
  function v(id){return +document.getElementById(id).value;}
  if(f==="meas"){
    var m={t:Date.now(),waist:v("m_waist"),hip:v("m_hip"),thigh:v("m_thigh")};
    if(!m.waist||!m.hip||!m.thigh)return toast("Llena cintura, cadera y muslo");
    s.meas.push(m);s.scrub=null;toast("Medidas guardadas");render();
  }else if(f==="goal"){
    var g={waist:v("g_waist"),hip:v("g_hip"),thigh:v("g_thigh")};
    if(!g.waist||!g.hip||!g.thigh)return toast("Llena las 3 medidas de meta");
    s.goal=g;toast("Meta guardada");render();
  }else if(f==="hr"){
    var h=getHB(),item=s.log[+t.dataset.i];
    if(!h||!s.hc.granted)return toast("Conecta Health Connect en Ajustes");
    try{
      var r=await h.readHeartRate({start:item.start,end:item.end});
      var gotAny=false;
      if(r&&r.durationMin){
        item.watchMin=Math.round(r.durationMin);
        item.durationMin=item.watchMin;
        if(r.watchStart)item.start=r.watchStart;
        if(r.watchEnd)item.end=r.watchEnd;
        gotAny=true;
      }
      if(r&&r.count){
        item.hr={avg:Math.round(r.avg),max:Math.round(r.max)};
        gotAny=true;
      }
      if(!gotAny)return toast("Aún no llegan datos del Galaxy Watch 7. Abre Samsung Health, sincroniza y reintenta");
      toast("Datos del Galaxy Watch 7 actualizados ✓");
      render();
    }catch(x){toast("No se pudo leer: "+x.message);}
  }else if(f==="lock"){
    var h2=getHB();if(!h2)return toast("Solo funciona en el APK");
    if(s.lock){s.lock=false;render();return;}
    try{await h2.authenticate();s.lock=true;toast("Bloqueo activado");}catch(x){toast("Configura una huella o PIN en Android primero");}
    render();
  }else if(f==="wd"){
    var d=+t.dataset.v,a=s.notif.w.d;
    s.notif.w.d=a.includes(d)?a.filter(function(x){return x!==d;}):a.concat(d);
    render();
  }else if(f==="notif"){
    s.notif.w.on=document.getElementById("nw_on").checked;
    s.notif.w.t=document.getElementById("nw_t").value||"18:00";
    s.notif.f.on=document.getElementById("nf_on").checked;
    s.notif.f.t=document.getElementById("nf_t").value||"14:00";
    save();scheduleAll();
  }
});
window.addEventListener("load",function(){setTimeout(showLock,50);});