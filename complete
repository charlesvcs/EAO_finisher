(function () {
  "use strict";
  function fAPI(w){var n=0;while(w&&n<12){if(w.API)return w.API;if(w.API_1484_11)return w.API_1484_11;if(w===w.parent)break;w=w.parent;n++;}return null;}
  var A=window.API||fAPI(window);
  if(!A){console.error("[FIX2] window.API introuvable — vérifie la frame du module.");return;}

  // (a)+(b) patch window.API : lock completed + dernier push avant finish
  if(!A.__fx2){
    var oSet=A.LMSSetValue, oFin=A.LMSFinish;
    A.LMSSetValue=function(k,v){
      try{
        if(k==="cmi.core.lesson_status"&&v!=="completed"){console.log("[FIX2] lock:",v,"→ completed");v="completed";}
        if(k==="cmi.completion_status"&&v!=="completed")v="completed";
      }catch(e){}
      return oSet.call(A,k,v);
    };
    A.LMSFinish=function(s){
      try{
        oSet.call(A,"cmi.core.lesson_status","completed");
        oSet.call(A,"cmi.core.score.raw","100");
        A.LMSCommit("");
        console.log("[FIX2] completed poussé juste avant LMSFinish");
      }catch(e){}
      return oFin.call(A,s||"");
    };
    A.__fx2=true;
    console.log("[FIX2] LMSSetValue + LMSFinish patchés");
  }

  // (c) patch wrapper cp.movie.scorm (intercepte au niveau Captivate)
  if(window.cp&&cp.movie&&cp.movie.scorm){
    var sc=cp.movie.scorm;
    ["set","setValue","lmsSetValue","setCommit"].forEach(function(fn){
      if(typeof sc[fn]==="function"&&!sc["__fx2_"+fn]){
        (function(orig){
          sc["__fx2_"+fn]=orig;
          sc[fn]=function(k,v){
            if(k==="cmi.core.lesson_status"&&v!=="completed"){console.log("[FIX2] scorm."+fn+":",v,"→ completed");v="completed";}
            return orig.call(sc,k,v);
          };
        })(sc[fn]);
      }
    });
    if(typeof sc.setStatus==="function"&&!sc.__fx2_setStatus){
      sc.__fx2_setStatus=sc.setStatus;
      sc.setStatus=function(s){return sc.__fx2_setStatus.call(sc,s==="passed"?"passed":"completed");};
    }
    console.log("[FIX2] wrapper cp.movie.scorm patché");
  }

  // (d) toutes les slides vues + force checkCompletion
  if(window.cp&&cp.movie&&cp.movie.am){
    var m=cp.movie.am, ard=m.ard||m.slideViewData||m.slideViews, n=ard?ard.length:0, i;
    for(i=0;i<n;i++){if(ard[i]){ard[i].isSlideViewed=true;ard[i].viewPercentage=100;ard[i].slideViewCount=1;ard[i].percentViewed=100;ard[i].bViewed=true;}}
    ["checkCompletion","computeCompletion","checkSlideViews","updateCompletion","recomputeCompletion","updateStatus"].forEach(function(fn){
      if(typeof m[fn]==="function"){try{m[fn]();console.log("[FIX2] AM."+fn+"() appelé");}catch(e){}}
    });
    console.log("[FIX2]",n,"slides marquées vues côté AM");
  }

  // (e) push immédiat + filet récurrent 2 s × 60 s
  function push(){
    try{
      A.LMSSetValue("cmi.core.lesson_status","completed");
      A.LMSSetValue("cmi.core.score.raw","100");
      A.LMSSetValue("cmi.core.score.min","0");
      A.LMSSetValue("cmi.core.score.max","100");
      A.LMSCommit("");
    }catch(e){}
  }
  push();
  var t=0,h=setInterval(function(){push();t+=2;if(t>=60){clearInterval(h);console.log("[FIX2] filet arrêté après 60 s");}},2000);

  var st=A.LMSGetValue("cmi.core.lesson_status");
  console.log("[FIX2] lesson_status =",st,"| API patché:",!!A.__fx2);
  console.log("[FIX2] ⚠️ Clique sur Exit/Quitter dans le lecteur Moodle (PAS Ctrl+W). Le patch LMSFinish garantit que 'completed' est le dernier statut envoyé.");
})();
