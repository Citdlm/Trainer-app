/* Mejoras: meta propia del modo calorías, tarjeta de nutrición y widget */
(function(){
var MIC=[ // id, nombre, unidad, mínimo, máximo
["fib","Fibra","g",25,0],["vitA","Vitamina A","mcg",700,3000],["vitC","Vitamina C","mg",75,2000],
["pot","Potasio","mg",2600,0],["cal","Calcio","mg",1000,2500],["fer","Hierro","mg",18,45],
["gsat","Grasa saturada","g",0,16],["sod","Sodio","mg",0,1500],["azu","Azúcar","g",0,36]];
var src=null,open=false;

function phaseGoal(){return st.phaseGoals[st.phase||1];}
function goal(){
  if(st.onlyCalorieTracker){
    if(!st.trackerGoal)st.trackerGoal=Object.assign({},phaseGoal());
    return st.trackerGoal;
  }
  return phaseGoal();
}
// Una sola vez: la meta puesta en modo calorías deja de pisar la de la fase
if(!st.goalsV2){
  if(st.onlyCalorieTracker){
    st.trackerGoal=Object.assign({},phaseGoal());
    st.phaseGoals[st.phase||1]=Object.assign({},DEFAULT_PHASE_GOALS[st.phase||1]);
  }
  st.goalsV2=true;
}
window.addEventListener("click",function(e){
  var b=e.target.closest("button");
  if(!b||!st.onlyCalorieTracker||(b.id!=="save_food_goal"&&b.id!=="reset_food_goal"))return;
  e.stopPropagation();
  var d=phaseGoal();
  st.trackerGoal=b.id==="reset_food_goal"?Object.assign({},d):{
    kcal:Math.max(800,Math.round(+$("#fg_kcal").value||d.kcal)),
    protein:Math.max(30,Math.round(+$("#fg_prot").value||d.protein))};
  editingFoodGoal=false;render();
},true);

function targets(){
  var g=goal(),f=Math.round(g.kcal*.25/9);
  return{kcal:g.kcal,p:g.protein,f:f,c:Math.max(0,Math.round((g.kcal-g.protein*4-f*9)/4))};
}
function sums(items){
  var s={kcal:0,protein:0,carbs:0,fat:0};
  MIC.forEach(function(m){s[m[0]]=0;});
  items.forEach(function(f){for(var k in s)s[k]+=Number(f[k])||0;});
  return s;
}
function split(c,f,p){
  var a=c*4,b=f*9,d=p*4,t=a+b+d;
  if(!t)return[0,0,0];
  var x=Math.round(a/t*100),y=Math.round(b/t*100);
  return[x,y,Math.max(0,100-x-y)];
}
var COL=["#a77bd6","#e46f6f","#d9a900"];
function bar(v){
  return '<div style="display:flex;gap:3px;height:12px;margin:3px 0">'+v.map(function(n,i){
    return '<i style="width:'+n+'%;background:'+COL[i]+';border-radius:4px"></i>';}).join("")+'</div>'+
    '<div style="display:flex;justify-content:space-between">'+v.map(function(n,i){
    return '<b style="color:'+COL[i]+'">'+n+'%</b>';}).join("")+'</div>';
}
function card(items){
  var s=sums(items),t=targets();
  var box=[["Carb.",s.carbs,t.c],["Grasa",s.fat,t.f],["Proteína",s.protein,t.p]].map(function(x,i){
    return '<div style="border:1.5px solid var(--line);border-radius:14px;padding:8px;text-align:center">'+
      '<span style="color:'+COL[i]+'">'+x[0]+'</span><div class="big" style="font-size:1.5rem">'+round1(x[1])+' g</div>'+
      '<span class="note">/'+x[2]+' g</span></div>';}).join("");
  var missing=items.filter(function(f){return f.fib==null;}).length;
  var det=MIC.map(function(m){
    var v=round1(s[m[0]]),min=m[3],max=m[4],top=(max||min)*(max&&min?1.25:1.6);
    var color=max&&v>max?"#e8772e":(v>=min?"#14c26b":"#9bdc9b");
    var ref=min&&max?min+" a "+max:(min?"mínimo "+min:"máximo "+max);
    return '<div style="margin-top:10px"><div class="goal-head"><b>'+m[1]+'</b><b>'+v+' '+m[2]+'</b></div>'+
      '<div class="pbar"><div style="width:'+Math.min(100,v/top*100)+'%;background:'+color+'"></div></div>'+
      '<span class="note">Recomendado: '+ref+' '+m[2]+'</span></div>';}).join("");
  return '<details id="nutri" '+(open?"open":"")+' style="margin-top:10px"><summary style="cursor:pointer;list-style:none">'+
    '<b>Info. nutrición</b> <span class="note">(toca para ver más)</span>'+
    '<div class="macro-grid">'+box+'</div><div class="note" style="margin-top:8px">Real</div>'+
    bar(split(s.carbs,s.fat,s.protein))+'<div class="note">Recomendado</div>'+bar(split(t.c,t.f,t.p))+
    '</summary>'+det+
    (missing?'<p class="note">'+missing+' registro(s) sin estos datos.</p><button type="button" class="alt" id="fill_mic">Calcularlos con IA</button>':'')+
    '</details>';
}
document.addEventListener("toggle",function(e){if(e.target.id==="nutri")open=e.target.open;},true);

var baseGoals=renderFoodGoalsCard;
renderFoodGoalsCard=function(T){
  var p=st.phase||1,keep=st.phaseGoals[p];
  st.phaseGoals[p]=goal();
  var box=document.createElement("div");
  box.innerHTML=baseGoals(T);
  var rows=box.querySelectorAll(".goal-row");
  if(rows[1])rows[1].outerHTML=card(T.it);
  st.phaseGoals[p]=keep;
  return box.innerHTML;
};

// Pedir micronutrientes a Gemini y conservarlos al guardar
var baseCall=callGeminiModel;
callGeminiModel=function(mdl,parts,skip){
  return baseCall(mdl,parts.concat([{text:"Incluye además en el mismo JSON estos números estimados para la porción total: fib (g), vitA (mcg), vitC (mg), pot (mg), cal (calcio mg), fer (hierro mg), gsat (g), sod (mg), azu (g)."}]),skip);
};
function copyMic(to,from,ratio){
  MIC.forEach(function(m){if(from[m[0]]!=null)to[m[0]]=round1(from[m[0]]*ratio);});
}
function enrich(item){
  if(!src)return;
  var base=Number(src.baseKcal!=null?src.baseKcal:src.kcal);
  copyMic(item,src,base?item.kcal/base:1);
}
var baseFav=addFavoriteObj;
addFavoriteObj=function(item){
  var n=st.favorites.length;baseFav(item);
  if(st.favorites.length>n){var f=st.favorites[n];copyMic(f,item,1);if(src)enrich(f);}
};
var baseLog=logFoodItem;
logFoodItem=function(item,l){enrich(item);return baseLog(item,l);};
function withSource(fn,get){
  return function(a){src=get(a);var r=fn(a);src=null;return r;};
}
saveFood=withSource(saveFood,function(){return draft.res;});
addFromLookup=withSource(addFromLookup,function(){return lookup.res;});
repeatFavorite=withSource(repeatFavorite,function(id){return st.favorites.find(function(f){return String(f.id)===String(id);});});
var baseEdit=saveEditedFood;
saveEditedFood=function(key){
  var it=st.food.find(function(f){return String(f.time)===String(key);});
  if(it&&editDraft&&it.kcal)copyMic(it,it,(Number(editDraft.kcal)||0)/it.kcal);
  baseEdit(key);
};
document.addEventListener("click",async function(e){
  if(e.target.id!=="fill_mic")return;
  e.target.disabled=true;e.target.textContent="Calculando…";
  var list=dayTotals().it.filter(function(f){return f.fib==null;});
  try{
    for(var i=0;i<list.length;i++){
      var f=list[i];
      var r=await runGeminiQuery([{text:"Estima los nutrientes de: "+f.name+" ("+f.kcal+" kcal). Responde SOLO JSON."}]);
      copyMic(f,r,1);
    }
  }catch(err){toast("Error IA: "+err.message);}
  render();
});

var baseRender=render;
render=function(){
  baseRender();
  var h=HB();
  if(!h||!h.updateWidget)return;
  var now=new Date(),s=sums(st.food.filter(function(f){return new Date(f.time).toDateString()===now.toDateString();})),t=targets();
  var day=toDateInputVal(now.getTime()),r=split(s.carbs,s.fat,s.protein),g=split(t.c,t.f,t.p);
  h.updateWidget({day:day,
    kcal:Math.round(s.kcal)+" kcal",goal:"de "+t.kcal,
    real:"Real  C "+r[0]+" · G "+r[1]+" · P "+r[2],
    rec:"Meta  C "+g[0]+" · G "+g[1]+" · P "+g[2]}).catch(function(){});
};
render();
})();
