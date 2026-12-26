(function(){
var A=new Audio(),cur=null;
function off(){A.pause();if(cur){cur.classList.remove("on");var v=cur.querySelector("video");if(v)v.pause();cur=null}}
A.onended=off;
document.querySelectorAll("[data-a]").forEach(function(b){b.onclick=function(){off();cur=b;b.classList.add("on");A.src=b.dataset.a;A.play().catch(off)}});
document.querySelectorAll(".v").forEach(function(b){var v=b.querySelector("video");v.onended=off;b.onclick=function(){off();cur=b;b.classList.add("on");v.currentTime=0;v.play().catch(off)}});
})();
