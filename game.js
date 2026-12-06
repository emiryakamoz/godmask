(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const translations = {
    tr: {
      free:"SONSUZA DEK ÜCRETSİZ", eyebrow:"ZAMANIN SINIRINDA BİR ZİHİN OYUNU",
      subtitle:"Zaman senin değil. Ama onu çalabilirsin.<br>Hesapla. Sırala. Zaman tükenmeden hedefe ulaş.",
      time:"KALAN ZAMAN",score:"PUAN",instruction:"TÜM İŞLEM TAŞLARINI KULLAN. HEDEF SAYIYA ULAŞ.",
      start:"BAŞLANGIÇ",target:"HEDEF",current:"ŞU ANKİ DEĞER",tiles:"İŞLEM TAŞLARI",
      undo:"GERİ AL",hint:"İPUCU",restart:"YENİDEN",rule:"HER TAŞ BİR KEZ KULLANILIR",
      record:"REKOR",f1h:"ÖNCE DÜŞÜN",f1p:"Her işlem bir sonraki ihtimali değiştirir. İlk hamlen, sonucun kaderidir.",
      f2h:"SONUCU HESAPLA",f2p:"Taşları doğru sıraya koy. Bölme işlemlerinde tam sayı kuralını unutma.",
      f3h:"ZAMANA MEYDAN OKU",f3p:"Her saniye değerli. Hızın kadar stratejin de puanını belirler.",
      level:"BÖLÜM",used:"KULLANILDI",empty:"İşlem taşlarından birini seç.",
      wrong:"Bu sıra hedefe ulaşmadı. Başka bir sıra dene.",
      nonint:"Bölme işlemi tam sayı vermiyor. Başka bir sıra dene.",
      hintmsg:"İpucu: İlk doğru taş ",win:"ZAMAN KAZANILDI",winText:"Doğru hamlelerle zamanı alt ettin.",
      lose:"ZAMAN TÜKENDİ",loseText:"Bu kez zaman senden hızlıydı. Yeniden dene.",
      all:"ZAMANIN EFENDİSİ",allText:"100 bölümün tamamını bitirdin. Zamanı çaldın.",
      next:"SONRAKİ BÖLÜM →",again:"BAŞTAN OYNA",retry:"TEKRAR DENE",complete:"TAMAMLANDI"
    },
    en: {
      free:"FREE FOREVER",eyebrow:"A MIND GAME AT THE EDGE OF TIME",
      subtitle:"Time is not yours. But you can steal it.<br>Calculate. Arrange. Reach the target before time runs out.",
      time:"TIME LEFT",score:"SCORE",instruction:"USE EVERY OPERATION TILE. REACH THE TARGET.",
      start:"START",target:"TARGET",current:"CURRENT VALUE",tiles:"OPERATION TILES",
      undo:"UNDO",hint:"HINT",restart:"RESTART",rule:"EACH TILE CAN BE USED ONCE",
      record:"BEST",f1h:"THINK FIRST",f1p:"Every operation changes what comes next. Your first move shapes the outcome.",
      f2h:"CALCULATE",f2p:"Put the tiles in the right order. Division must result in a whole number.",
      f3h:"CHALLENGE TIME",f3p:"Every second counts. Strategy matters as much as speed.",
      level:"LEVEL",used:"USED",empty:"Choose an operation tile.",
      wrong:"That order did not reach the target. Try another order.",
      nonint:"That division does not produce a whole number.",
      hintmsg:"Hint: the first correct tile is ",win:"TIME CONQUERED",winText:"You outsmarted time with the right moves.",
      lose:"TIME IS UP",loseText:"Time was faster this round. Try again.",
      all:"MASTER OF TIME",allText:"You completed all 100 levels. You stole time.",
      next:"NEXT LEVEL →",again:"PLAY AGAIN",retry:"TRY AGAIN",complete:"COMPLETE"
    }
  };

  // Each level has a guaranteed solution. Tiles are displayed in a shuffled order.
  function makeLevels() {
    const levels = [];
    for (let i = 0; i < 100; i++) {
      const start = 6 + (i % 9);
      const add = 2 + ((i * 3) % 8);
      const mult = 2 + (i % 3);
      const subtract = 1 + ((i * 5) % 11);
      const extra = 2 + ((i * 7) % 9);
      const ops = [
        {id:"a", label:"+"+add, type:"+", n:add},
        {id:"b", label:"×"+mult, type:"×", n:mult},
        {id:"c", label:"−"+subtract, type:"−", n:subtract},
        {id:"d", label:"+"+extra, type:"+", n:extra}
      ];
      let target = start;
      target += add; target *= mult; target -= subtract; target += extra;
      levels.push({start,target,ops,solution:["a","b","c","d"]});
    }
    return levels;
  }
  const levels = makeLevels();
  let lang = "tr", levelIndex = 0, sequence = [], current = 0;
  let timeLeft = 45, score = 0, best = safeGet("zt-best",0), timer = null;
  let isFinished = false, hintUsed = false, shuffleCount = 0;

  function safeGet(key, fallback) {
    try { const value = localStorage.getItem(key); return value === null ? fallback : Number(value) || fallback; }
    catch (_) { return fallback; }
  }
  function safeSet(key, value) { try { localStorage.setItem(key, String(value)); } catch (_) {} }
  function tr(key) { return translations[lang][key] || key; }
  function pad(n) { return String(n).padStart(4,"0"); }
  function apply(value, op) {
    if (op.type === "+") return value + op.n;
    if (op.type === "−") return value - op.n;
    if (op.type === "×") return value * op.n;
    return null;
  }
  function shuffle(items) {
    const result = items.slice();
    let seed = (levelIndex + 1) * 7919 + (++shuffleCount * 104729);
    for (let i = result.length - 1; i > 0; i--) {
      seed = (seed * 9301 + 49297) % 233280;
      const j = Math.floor(seed / 233280 * (i + 1));
      [result[i],result[j]] = [result[j],result[i]];
    }
    return result;
  }
  function setLanguage() {
    document.querySelectorAll("[data-i18n]").forEach(el => {
      const key = el.dataset.i18n; el.textContent = tr(key);
    });
    document.querySelectorAll("[data-i18n-html]").forEach(el => {
      el.innerHTML = tr(el.dataset.i18nHtml);
    });
    $("langToggle").textContent = lang === "tr" ? "EN / TR" : "TR / EN";
    $("levelLabel").textContent = `${tr("level")} ${String(levelIndex+1).padStart(2,"0")} / 100`;
    $("bestScore").textContent = `${tr("record")}: ${pad(best)}`;
    $("message").textContent = tr("empty");
  }
  function stopTimer() { if (timer) { clearInterval(timer); timer = null; } }
  function startTimer() {
    stopTimer();
    timer = setInterval(() => {
      if (isFinished) return;
      timeLeft = Math.max(0, timeLeft - 0.1);
      renderTimer();
      if (timeLeft <= 0) finish(false);
    },100);
  }
  function renderTimer() {
    $("timer").textContent = timeLeft.toFixed(1);
    $("timer").classList.toggle("danger",timeLeft < 10);
  }
  function renderTiles() {
    const level = levels[levelIndex], used = new Set(sequence.map(x=>x.id));
    $("tiles").replaceChildren();
    shuffle(level.ops).forEach(op => {
      const button = document.createElement("button");
      button.type = "button"; button.className = "tile"; button.textContent = op.label;
      button.disabled = used.has(op.id) || isFinished;
      button.setAttribute("aria-label",op.label);
      button.addEventListener("click",()=>choose(op));
      $("tiles").appendChild(button);
    });
    $("tileCount").textContent = `${sequence.length} / ${level.ops.length}`;
  }
  function render() {
    $("currentValue").textContent = current;
    $("tileCount").textContent = `${sequence.length} / ${levels[levelIndex].ops.length}`;
    $("undoBtn").disabled = sequence.length === 0 || isFinished;
    $("hintBtn").disabled = hintUsed || isFinished;
    $("progressBar").style.width = `${sequence.length / levels[levelIndex].ops.length * 100}%`;
    $("score").textContent = pad(score);
    $("bestScore").textContent = `${tr("record")}: ${pad(best)}`;
  }
  function message(text) { $("message").textContent = text; }
  function choose(op) {
    if (isFinished) return;
    const next = apply(current,op);
    sequence.push({id:op.id,before:current,after:next});
    current = next;
    renderTiles(); render();
    if (sequence.length === levels[levelIndex].ops.length) {
      if (current === levels[levelIndex].target) finish(true);
      else message(tr("wrong"));
    } else message("");
  }
  function undo() {
    if (!sequence.length || isFinished) return;
    const last = sequence.pop(); current = last.before;
    renderTiles(); render(); message("");
  }
  function hint() {
    if (hintUsed || isFinished) return;
    hintUsed = true;
    const wanted = levels[levelIndex].solution[sequence.length];
    const op = levels[levelIndex].ops.find(x=>x.id===wanted);
    message(tr("hintmsg")+op.label);
    render();
  }
  function resetLevel() {
    stopTimer(); sequence=[]; current=levels[levelIndex].start; timeLeft=45;
    isFinished=false; hintUsed=false;
    $("levelLabel").textContent = `${tr("level")} ${String(levelIndex+1).padStart(2,"0")} / 100`;
    $("startValue").textContent=current; $("targetValue").textContent=levels[levelIndex].target;
    $("resultModal").hidden=true; $("timer").classList.remove("danger");
    renderTimer(); renderTiles(); render(); message(tr("empty")); startTimer();
  }
  function finish(won) {
    if (isFinished) return;
    isFinished=true; stopTimer();
    const gained = won ? Math.max(50,Math.round(100 + timeLeft*8 - (hintUsed?25:0))) : 0;
    if (won) score += gained;
    if (score > best) { best=score; safeSet("zt-best",best); }
    renderTiles(); render();
    $("resultSymbol").textContent = won ? "✦" : "◌";
    $("resultTitle").textContent = won ? (levelIndex === 99 ? tr("all") : tr("win")) : tr("lose");
    $("resultText").textContent = won ? (levelIndex === 99 ? tr("allText") : tr("winText")) : tr("loseText");
    $("resultPoints").textContent = won ? `+${gained}` : "—";
    $("resultButton").textContent = won ? (levelIndex === 99 ? tr("again") : tr("next")) : tr("retry");
    $("resultButton").onclick = () => {
      $("resultModal").hidden=true;
      if (!won) { resetLevel(); return; }
      if (levelIndex === 99) { levelIndex=0; score=0; }
      else levelIndex++;
      resetLevel();
    };
    $("resultModal").hidden=false;
  }

  $("undoBtn").addEventListener("click",undo);
  $("hintBtn").addEventListener("click",hint);
  $("restartBtn").addEventListener("click",resetLevel);
  $("langToggle").addEventListener("click",()=>{lang=lang==="tr"?"en":"tr";setLanguage();});
  $("year").textContent = new Date().getFullYear();
  setLanguage(); resetLevel();
})();
