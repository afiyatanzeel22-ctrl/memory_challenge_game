const $ = (id) => document.getElementById(id);
const screens = {home: $("homeScreen"), game: $("gameScreen"), result: $("resultScreen")};
let mode = "cards", score = 0, seconds = 0, timerId = null, started = false;
let cards = [], firstCard = null, lockBoard = false, moves = 0, matched = 0;
let sequence = [], sequenceInput = [], round = 0, numberAnswer = "", numberRound = 0;
let toastTimeout;

const emojiDeck = ["🍓","🌙","🍋","🦋","🍉","🌸","🐳","🍄","⭐","🍇","🧸","🍀","🎈","🪐","🍒","🐝"];
const config = {easy:{pairs:6, sequenceStart:3, numberStart:3},medium:{pairs:8,sequenceStart:4,numberStart:4},hard:{pairs:10,sequenceStart:5,numberStart:5}};
const bestKey = "mindbloom-best-score";
let bestScore = Number(localStorage.getItem(bestKey) || 0);
$("bestScore").textContent = bestScore;

function showScreen(name){Object.values(screens).forEach(s=>s.classList.remove("active"));screens[name].classList.add("active");}
function toast(message){const el=$("toast");el.textContent=message;el.classList.add("show");clearTimeout(toastTimeout);toastTimeout=setTimeout(()=>el.classList.remove("show"),1800);}
function formatTime(s){return `${String(Math.floor(s/60)).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`;}
function updateStats(){$("score").textContent=score;$("timer").textContent=formatTime(seconds);}
function startTimer(){if(timerId)return;started=true;timerId=setInterval(()=>{seconds++;updateStats();},1000);}
function stopTimer(){clearInterval(timerId);timerId=null;}
function resetStats(){stopTimer();score=0;seconds=0;started=false;updateStats();}
function shuffle(arr){const a=[...arr];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}

function startGame(selectedMode){
  mode=selectedMode;resetStats();showScreen("game");
  $("cardsPanel").classList.toggle("hidden",mode!=="cards");
  $("sequencePanel").classList.toggle("hidden",mode!=="sequence");
  $("numbersPanel").classList.toggle("hidden",mode!=="numbers");
  const details={cards:["MEMORY MATCH","Memory Match","Find all matching pairs."],sequence:["COLOUR RECALL","Colour Sequence","Watch carefully, then repeat the pattern."],numbers:["NUMBER RECALL","Number Recall","Remember the number before it disappears."]}[mode];
  $("modeEyebrow").textContent=details[0];$("gameTitle").textContent=details[1];$("gameSubtitle").textContent=details[2];
  $("difficulty").value="medium";
  setupMode();
}
function setupMode(){
  resetStats();
  if(mode==="cards")setupCards();
  if(mode==="sequence"){sequence=[];sequenceInput=[];round=0;$("roundText").textContent="Round: 0";$("sequenceInstruction").textContent="Press Start, watch the sequence, then repeat it.";$("sequenceStart").disabled=false;$("sequenceStart").textContent="Start sequence";$("sequenceGrid").querySelectorAll("button").forEach(b=>b.classList.remove("active"));}
  if(mode==="numbers"){numberAnswer="";numberRound=0;$("numberRound").textContent="Round: 0";$("numberDisplay").textContent="Ready?";$("numberInput").value="";$("numberInput").disabled=true;$("numberSubmit").disabled=true;$("numberStart").disabled=false;$("numberStart").textContent="Start challenge";$("numberInstruction").textContent="Press Start and memorise the number shown.";}
}
function setupCards(){
  const pairCount=config[$("difficulty").value].pairs, chosen=shuffle(emojiDeck).slice(0,pairCount);
  cards=shuffle([...chosen,...chosen].map((emoji,index)=>({id:index,emoji,matched:false})));
  firstCard=null;lockBoard=false;moves=0;matched=0;
  const grid=$("cardGrid");grid.style.gridTemplateColumns=`repeat(${pairCount===10?5:4}, minmax(0,1fr))`;grid.innerHTML="";
  cards.forEach(card=>{const b=document.createElement("button");b.className="memory-card";b.type="button";b.textContent="✦";b.setAttribute("aria-label","Hidden card");b.addEventListener("click",()=>flipCard(card,b));grid.appendChild(b);});
  updateCardProgress();
}
function flipCard(card,button){
  if(lockBoard||card.matched||button.classList.contains("flipped"))return;
  startTimer();button.classList.add("flipped");button.textContent=card.emoji;button.setAttribute("aria-label",card.emoji);
  if(!firstCard){firstCard={card,button};return;}
  moves++;$("movesText").textContent=`Moves: ${moves}`;
  if(firstCard.card.emoji===card.emoji){
    firstCard.card.matched=true;card.matched=true;firstCard.button.classList.add("matched");button.classList.add("matched");
    matched++;score+=100;firstCard=null;updateStats();updateCardProgress();
    if(matched===cards.length/2)setTimeout(()=>finishGame("You found every pair! Great memory."),500);
  }else{
    lockBoard=true;score=Math.max(0,score-10);updateStats();const previous=firstCard;
    setTimeout(()=>{previous.button.classList.remove("flipped");previous.button.textContent="✦";previous.button.setAttribute("aria-label","Hidden card");button.classList.remove("flipped");button.textContent="✦";button.setAttribute("aria-label","Hidden card");firstCard=null;lockBoard=false;},750);
  }
}
function updateCardProgress(){$("pairsText").textContent=`${matched} of ${cards.length/2} pairs found`;$("movesText").textContent=`Moves: ${moves}`;}

const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function flashTile(index){const tile=$("sequenceGrid").querySelector(`[data-colour="${index}"]`);tile.classList.add("active");await sleep(430);tile.classList.remove("active");await sleep(160);}
async function showSequence(){lockBoard=true;$("sequenceInstruction").textContent="Watch the colours carefully…";for(const item of sequence){await flashTile(item);}lockBoard=false;sequenceInput=[];$("sequenceInstruction").textContent="Your turn! Repeat the sequence.";}
async function nextSequenceRound(){startTimer();round++;$("roundText").textContent=`Round: ${round}`;sequence.push(Math.floor(Math.random()*4));await showSequence();}
$("sequenceStart").addEventListener("click",()=>{sequence=[];round=0;$("sequenceStart").disabled=true;$("sequenceStart").textContent="Playing…";nextSequenceRound();});
$("sequenceGrid").querySelectorAll("button").forEach(tile=>tile.addEventListener("click",async()=>{
  if(lockBoard||!started||sequence.length===0)return;
  const chosen=Number(tile.dataset.colour);await flashTile(chosen);sequenceInput.push(chosen);
  const index=sequenceInput.length-1;
  if(sequenceInput[index]!==sequence[index]){finishGame(`You reached round ${round}. Keep practising!`);return;}
  if(sequenceInput.length===sequence.length){score+=round*50;updateStats();$("sequenceInstruction").textContent="Correct! Get ready for the next round…";lockBoard=true;await sleep(700);nextSequenceRound();}
}));

function makeNumber(length){let s=String(Math.floor(Math.random()*9)+1);while(s.length<length)s+=Math.floor(Math.random()*10);return s;}
async function showNumber(){startTimer();numberRound++;$("numberRound").textContent=`Round: ${numberRound}`;const base=config[$("difficulty").value].numberStart;numberAnswer=makeNumber(Math.min(10,base+numberRound-1));$("numberDisplay").textContent=numberAnswer;$("numberInput").value="";$("numberInput").disabled=true;$("numberSubmit").disabled=true;$("numberStart").disabled=true;$("numberStart").textContent="Memorise…";$("numberInstruction").textContent="Remember the digits!";await sleep(Math.max(1300,2600-numberRound*100));$("numberDisplay").textContent="••••••";$("numberInput").disabled=false;$("numberSubmit").disabled=false;$("numberInput").focus();$("numberStart").disabled=false;$("numberStart").textContent="Next round";$("numberInstruction").textContent="Enter the number you remember.";}
$("numberStart").addEventListener("click",showNumber);
function checkNumber(){if(!numberAnswer||$("numberInput").disabled)return;const value=$("numberInput").value.trim();if(value===numberAnswer){score+=numberRound*75;updateStats();toast("Correct! Nice memory ✨");showNumber();}else{finishGame(`The correct number was ${numberAnswer}. You reached round ${numberRound}.`);}}
$("numberSubmit").addEventListener("click",checkNumber);$("numberInput").addEventListener("keydown",e=>{if(e.key==="Enter")checkNumber();});

function finishGame(message){
  stopTimer();started=false;
  if(score>bestScore){bestScore=score;localStorage.setItem(bestKey,String(bestScore));}
  $("bestScore").textContent=bestScore;$("resultTitle").textContent=score>0?"Brilliant work!":"Good try!";
  $("resultMessage").textContent=message;$("finalScore").textContent=score;$("finalTime").textContent=formatTime(seconds);$("finalBest").textContent=bestScore;
  $("playAgainBtn").onclick=()=>startGame(mode);showScreen("result");
}
document.querySelectorAll(".game-card").forEach(card=>card.addEventListener("click",()=>startGame(card.dataset.mode)));
$("backBtn").addEventListener("click",()=>{stopTimer();showScreen("home");});
$("restartBtn").addEventListener("click",setupMode);
$("difficulty").addEventListener("change",setupMode);
$("homeBtn").addEventListener("click",()=>showScreen("home"));
$("themeBtn").addEventListener("click",()=>{document.body.classList.toggle("dark");$("themeBtn").textContent=document.body.classList.contains("dark")?"☀":"☾";});
