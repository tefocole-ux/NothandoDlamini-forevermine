/* envelope animation: load this after script.js */
(()=>{
  if(calm) return; // respect "reduce motion" settings
  const env=document.createElement("div"); env.className="veil"; env.id="env";
  env.innerHTML='<div class="envelope"><div class="back"></div><div class="card">For you</div><div class="pocket"></div><div class="flap"></div><button class="seal" aria-label="Open the letter">💙</button></div><p class="hint"></p>';
  document.body.appendChild(env);
  const box=env.querySelector(".envelope"), hint=env.querySelector(".hint"), seal=env.querySelector(".seal");
  const wait=ms=>new Promise(done=>setTimeout(done,ms));
  const finish=$("lClose").onclick; // what happens after the letter, from script.js
  let busy=false;

  $("toLetter").onclick=()=>{ env.className="veil on"; box.classList.remove("away"); hint.textContent="Tap the heart to open"; };

  seal.onclick=async()=>{
    if(busy) return; busy=true; hint.textContent="";
    env.classList.add("open"); await wait(800);
    env.classList.add("out"); await wait(1100);
    $("letter").classList.add("on"); $("letter").scrollTop=0;
    env.classList.remove("on"); busy=false;
  };

  $("lClose").onclick=async()=>{
    if(busy) return; busy=true;
    $("letter").classList.remove("on"); await wait(600);
    env.classList.add("on"); await wait(900);
    env.classList.remove("out"); await wait(1000);
    env.classList.remove("open"); await wait(1100);
    box.classList.add("away"); await wait(1200);
    env.classList.remove("on"); busy=false; finish();
  };
})();
