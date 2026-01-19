/* ===================== DOM ===================== */
const tdeeInput = document.getElementById("tdeeInput");
const tdeeValue = document.getElementById("tdeeValue");
const deficitValue = document.getElementById("deficitValue");
const foodSelect = document.getElementById("foodSelect");
const grams = document.getElementById("grams");
const foodTable = document.getElementById("foodTable");
const dbTable = document.getElementById("dbTable");
const labelInput = document.getElementById("labelInput");
const scanStatus = document.getElementById("scanStatus");
const totalCalories = document.getElementById("totalCalories");
const totalProtein = document.getElementById("totalProtein");
const totalCarbs = document.getElementById("totalCarbs");
const totalFat = document.getElementById("totalFat");
const totalSugar = document.getElementById("totalSugar");
const totalFiber = document.getElementById("totalFiber");
const waterInput = document.getElementById("waterInput");
const totalWater = document.getElementById("totalWater");
const alcohol = document.getElementById("alcohol");
const reading = document.getElementById("reading");
const progressPic = document.getElementById("progressPic");
const notes = document.getElementById("notes");

/* Weekly Dashboard bars */
const dashProtein = document.getElementById("dashProtein");
const dashDeficit = document.getElementById("dashDeficit");
const dashProteinText = document.getElementById("dashProteinText");
const dashDeficitText = document.getElementById("dashDeficitText");

const dashCarbs = document.getElementById("dashCarbs");
const dashFat = document.getElementById("dashFat");
const dashSugar = document.getElementById("dashSugar");
const dashFiber = document.getElementById("dashFiber");

const dashCarbsText = document.getElementById("dashCarbsText");
const dashFatText = document.getElementById("dashFatText");
const dashSugarText = document.getElementById("dashSugarText");
const dashFiberText = document.getElementById("dashFiberText");

/* ===================== STATE ===================== */
let totals = JSON.parse(localStorage.getItem("dailyTotals")) || {calories:0,protein:0,carbs:0,fat:0,sugar:0,fiber:0,water:0};
let tdee = JSON.parse(localStorage.getItem("tdee")) || 0;
let foodDB = JSON.parse(localStorage.getItem("foodDB")) || [];
let weeklyProtein = JSON.parse(localStorage.getItem("weeklyProtein")) || 0;
let weeklyCarbs = JSON.parse(localStorage.getItem("weeklyCarbs")) || 0;
let weeklyFat = JSON.parse(localStorage.getItem("weeklyFat")) || 0;
let weeklySugar = JSON.parse(localStorage.getItem("weeklySugar")) || 0;
let weeklyFiber = JSON.parse(localStorage.getItem("weeklyFiber")) || 0;
let weeklyDeficit = JSON.parse(localStorage.getItem("weeklyDeficit")) || 0;

/* Weekly Workouts */
const weeklyWorkouts = {
  Monday: {focus:"Chest + Back",walk:15000,exercises:["Cable crunch ~ 4 × 10","Oblique extension ~ 2 x 15 (each side)","Chest Press ~ 4 x 10","Close grip lat pull down ~ 3 x 10","High cable row (to chest) – 3×12","Standing Face pulls - 2 x 15"]},
  Tuesday:{focus:"Glutes, Hamstrings, Inner thighs",walk:15000,exercises:["Hip thrusts/Glute Bridge – 4 × 6–10","Good Mornings – 3 × 12","Walking lunges – 2 × 20 steps","Sumo Squats – 3 × 12","Leg press/ Step ups ~ 3 × 6–10"]},
  Wednesday:{focus:"Shoulders + Triceps",walk:10000,exercises:["DB lateral raises ~ 4 × 15","DB shoulder press ~ 3 x 8","Machine overhead tricep extension ~ 3 x 12","Cable tricep pushdown ~ 3 x 12-15","Seated Face pulls ~ 2 x 15","DB tricep kickbacks ~ 2 x 20"]},
  Thursday:{focus:"Core",walk:15000,exercises:["Oblique extension ~ 2 x 15 (each side)","Cable tricep pushdown ~ 3 x 12-15","Hanging leg raises ~ 4 × 10-15","Plank × 3 x 60 sec","Pushups ~ 3 x 12","Decline sit ups ~ 3 x 12"]},
  Friday:{focus:"Back",walk:15000,exercises:["Widegrip lat pulldown ~ 4 × 10","Seated cable row ~ 3 × 10","Single arm cable row ~ 2 x 12","Straight arm cable pulldown ~ 2 x15","Standing/Seating Face pulls ~ 2 x 15-20","DB bent over rows ~ 3 x 12"]},
  Saturday:{focus:"Quads, Hamstrings, Glutes",walk:12000,exercises:["Leg Extension ~ 3×15","Squats ~ 3 x 10","Romanian deadlifts ~ 3 × 8","Seated hamstring curls – 3 × 15","Cable kickbacks – 3 × 15","Lying Leg raises - 2 x 12-15"]},
  Sunday:{focus:"Rest",walk:20000,exercises:[]}
};

/* Goals */
const dailyGoals = {calories:1800,protein:85,carbs:200,fat:50,sugar:20,fiber:25};
const weeklyGoals = {protein:595,carbs:1400,fat:350,sugar:140,fiber:175};

/* ===================== WEEKLY RESET ===================== */
function getMonday(date=new Date()){
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day===0 ? -6 : 1);
  return new Date(d.setDate(diff)).toDateString();
}
const currentWeekKey = getMonday();
const savedWeekKey = localStorage.getItem("weekKey");
if(savedWeekKey !== currentWeekKey){
  weeklyProtein = 0; weeklyCarbs = 0; weeklyFat = 0; weeklySugar = 0; weeklyFiber = 0; weeklyDeficit = 0;
  localStorage.setItem("weeklyProtein", 0);
  localStorage.setItem("weeklyCarbs", 0);
  localStorage.setItem("weeklyFat", 0);
  localStorage.setItem("weeklySugar", 0);
  localStorage.setItem("weeklyFiber", 0);
  localStorage.setItem("weeklyDeficit", 0);
  localStorage.setItem("weekKey", currentWeekKey);
}

/* ===================== INIT ===================== */
tdeeValue.textContent = tdee;
renderFoodDB();
populateSelect();
loadHabitsAndNotes();
updateTotals();
updateWeekly();
renderWorkoutSchedule();

/* ===================== FUNCTIONS ===================== */
function setTDEE(){tdee = +tdeeInput.value||0; localStorage.setItem("tdee", tdee); tdeeValue.textContent = tdee; updateDeficit();}
function updateDeficit(){deficitValue.textContent = (tdee - totals.calories).toFixed(0);}

function addFoodToDB(){
  const food={name:dbFoodName.value,g:+dbServingGrams.value,cal:+dbCalories.value,p:+dbProtein.value,c:+dbCarbs.value,f:+dbFat.value,s:+dbSugar.value,fi:+dbFiber.value};
  if(!food.name||!food.g){alert("Food name & serving required"); return;}
  foodDB.push(food);
  localStorage.setItem("foodDB", JSON.stringify(foodDB));
  renderFoodDB();
  populateSelect();
  document.querySelectorAll(".row input").forEach(i=>i.value="");
}

function deleteFood(i){if(!confirm(`Delete ${foodDB[i].name}?`)) return; foodDB.splice(i,1); localStorage.setItem("foodDB",JSON.stringify(foodDB)); renderFoodDB(); populateSelect();}
function renderFoodDB(){dbTable.innerHTML=""; foodDB.forEach((f,i)=>{dbTable.innerHTML+=`<tr><td>${f.name}</td><td>${f.g}</td><td>${f.cal}</td><td>${f.p}</td><td>${f.c}</td><td>${f.f}</td><td><button class="danger" onclick="deleteFood(${i})">✕</button></td></tr>`});}
function populateSelect(){foodSelect.innerHTML="<option value=''>Select food</option>"; foodDB.forEach((f,i)=>{foodSelect.innerHTML+=`<option value="${i}">${f.name}</option>`});}

function addFoodToDay(){
  if(!foodSelect.value || !grams.value) return;
  const f = foodDB[foodSelect.value];
  const ratio = grams.value / f.g;

  totals.calories += f.cal * ratio;
  totals.protein += f.p * ratio;
  totals.carbs += f.c * ratio;
  totals.fat += f.f * ratio;
  totals.sugar += f.s * ratio;
  totals.fiber += f.fi * ratio;

  // Add row with delete button
  const rowIndex = foodTable.rows.length; // index for deletion
  const row = document.createElement("tr");
  row.innerHTML = `
    <td>${f.name}</td>
    <td>${grams.value}</td>
    <td>${(f.cal*ratio).toFixed(1)}</td>
    <td>${(f.p*ratio).toFixed(1)}</td>
    <td>${(f.c*ratio).toFixed(1)}</td>
    <td>${(f.f*ratio).toFixed(1)}</td>
    <td><button class="danger" onclick="removeFoodFromDay(this, ${f.cal*ratio}, ${f.p*ratio}, ${f.c*ratio}, ${f.f*ratio}, ${f.s*ratio}, ${f.fi*ratio})">✕</button></td>
  `;
  foodTable.appendChild(row);

  grams.value="";
  saveDaily();
  updateTotals();
}

function removeFoodFromDay(btn, cal, p, c, f, s, fi){
  if(!confirm("Remove this food from daily log?")) return;

  // Subtract the macros
  totals.calories -= cal;
  totals.protein -= p;
  totals.carbs -= c;
  totals.fat -= f;
  totals.sugar -= s;
  totals.fiber -= fi;

  // Remove row from table
  const row = btn.parentElement.parentElement;
  row.remove();

  saveDaily();
  updateTotals();
}


function updateTotals() {
  totalCalories.textContent = totals.calories.toFixed(0);
  totalProtein.textContent = totals.protein.toFixed(1);
  totalCarbs.textContent = totals.carbs.toFixed(1);
  totalFat.textContent = totals.fat.toFixed(1);
  totalSugar.textContent = totals.sugar.toFixed(1);
  totalFiber.textContent = totals.fiber.toFixed(1);
  totalWater.textContent = totals.water;

  // Update daily goals
  document.getElementById("dailyCalGoal").textContent = dailyGoals.calories;
  document.getElementById("dailyProteinGoal").textContent = dailyGoals.protein;
  document.getElementById("dailyCarbsGoal").textContent = dailyGoals.carbs;
  document.getElementById("dailyFatGoal").textContent = dailyGoals.fat;
  document.getElementById("dailySugarGoal").textContent = dailyGoals.sugar;
  document.getElementById("dailyFiberGoal").textContent = dailyGoals.fiber;

  updateDeficit();
}


function saveDaily(){localStorage.setItem("dailyTotals", JSON.stringify(totals));}

function addWater(){totals.water += +waterInput.value || 0; waterInput.value=""; saveDaily(); updateTotals();}

function saveHabitsAndNotes(){localStorage.setItem("habits", JSON.stringify({alcohol:alcohol.checked,reading:reading.checked,progressPic:progressPic.checked,notes:notes.value}));}
function loadHabitsAndNotes(){const data=JSON.parse(localStorage.getItem("habits")); if(!data) return; alcohol.checked=data.alcohol; reading.checked=data.reading; progressPic.checked=data.progressPic; notes.value=data.notes;}
[alcohol,reading,progressPic,notes].forEach(el=>el.addEventListener("change",saveHabitsAndNotes));

/* ===================== Clear Functions ===================== */
function clearDay(){
  if(!confirm("Clear today & add to weekly totals?")) return;

  weeklyProtein += totals.protein;
  weeklyCarbs   += totals.carbs;
  weeklyFat     += totals.fat;
  weeklySugar   += totals.sugar;
  weeklyFiber   += totals.fiber;
  weeklyDeficit += Math.max(0, tdee - totals.calories);

  localStorage.setItem("weeklyProtein", weeklyProtein);
  localStorage.setItem("weeklyCarbs", weeklyCarbs);
  localStorage.setItem("weeklyFat", weeklyFat);
  localStorage.setItem("weeklySugar", weeklySugar);
  localStorage.setItem("weeklyFiber", weeklyFiber);
  localStorage.setItem("weeklyDeficit", weeklyDeficit);

  totals = {calories:0,protein:0,carbs:0,fat:0,sugar:0,fiber:0,water:0};
  localStorage.removeItem("dailyTotals");
  foodTable.innerHTML="";
  alcohol.checked = reading.checked = progressPic.checked = false;
  updateTotals();
  updateWeekly();
  saveHabitsAndNotes();
}

function clearNotes(){if(!confirm("Clear notes?")) return; notes.value=""; saveHabitsAndNotes();}

/* ===================== Weekly Dashboard ===================== */
function updateWeekly(){
  dashProteinText.textContent = `${weeklyProtein.toFixed(1)} / ${weeklyGoals.protein}`;
  dashDeficitText.textContent = `${weeklyDeficit.toFixed(0)} / 2600 kcal`;
  dashCarbsText.textContent   = `${weeklyCarbs.toFixed(0)} / ${weeklyGoals.carbs}`;
  dashFatText.textContent     = `${weeklyFat.toFixed(0)} / ${weeklyGoals.fat}`;
  dashSugarText.textContent   = `${weeklySugar.toFixed(0)} / ${weeklyGoals.sugar}`;
  dashFiberText.textContent   = `${weeklyFiber.toFixed(0)} / ${weeklyGoals.fiber}`;

  dashProtein.style.width = Math.min((weeklyProtein/weeklyGoals.protein)*100,100) + "%";
  dashDeficit.style.width = Math.min((weeklyDeficit/2600)*100,100) + "%";
  dashCarbs.style.width   = Math.min((weeklyCarbs/weeklyGoals.carbs)*100,100) + "%";
  dashFat.style.width     = Math.min((weeklyFat/weeklyGoals.fat)*100,100) + "%";
  dashSugar.style.width   = Math.min((weeklySugar/weeklyGoals.sugar)*100,100) + "%";
  dashFiber.style.width   = Math.min((weeklyFiber/weeklyGoals.fiber)*100,100) + "%";
  
}

/* ===================== Tesseract Scan ===================== */
function scanLabel(){labelInput.click();}
labelInput.addEventListener("change", async (e)=>{
  const file = e.target.files[0];
  if(!file) return;
  scanStatus.textContent="Scanning...";
  try{
    const {data:{text}} = await Tesseract.recognize(file, "eng", {logger:m=>console.log(m)});
    scanStatus.textContent="Scan complete — check values";
    autofillFromText(text);
  } catch(err){
    console.error(err);
    scanStatus.textContent="Scan failed, try again";
  }
});

function autofillFromText(rawText){
  const text = rawText.replace(/\s+/g," ").toLowerCase();
  const get = regex => { const match=text.match(regex); return match ? parseFloat(match[1]) : ""; };
  dbCalories.value = get(/calories[:\s]*([\d]+)/i);
  dbProtein.value = get(/protein[:\s]*([\d\.]+)/i);
  dbCarbs.value    = get(/carbohydrate[s]?:?[:\s]*([\d\.]+)/i);
  dbFat.value      = get(/fat[:\s]*([\d\.]+)/i);
  dbSugar.value    = get(/sugar[s]?:?[:\s]*([\d\.]+)/i);
  dbFiber.value    = get(/fiber[:\s]*([\d\.]+)/i);
  const serving = text.match(/(\d+)\s?g/);
  if(serving) dbServingGrams.value = serving[1];
}

/* ===================== Workouts ===================== */
function renderWorkoutSchedule(){
  const container=document.getElementById("workoutSchedule"); container.innerHTML="";
  const today=new Date().toLocaleString('en-US',{weekday:'long'});
  for(let day in weeklyWorkouts){
    const w=weeklyWorkouts[day]; 
    const dayDiv=document.createElement("div"); 
    dayDiv.className="day-workout"+(day===today?" today":"");
    const doneKey=`workoutDone_${day}`;
    const done=JSON.parse(localStorage.getItem(doneKey))||false;
    dayDiv.innerHTML=`<h3>${day} - ${w.focus} ${done?"✅":""}</h3><p>Walk: ${w.walk.toLocaleString()} steps</p><ul>${w.exercises.map(ex=>`<li>${ex}</li>`).join("")}</ul><button onclick="toggleWorkoutDone('${day}')">${done?"Undo":"Mark Done"}</button><hr>`;
    container.appendChild(dayDiv);
  }
}

function toggleWorkoutDone(day){
  const doneKey=`workoutDone_${day}`;
  const done=JSON.parse(localStorage.getItem(doneKey))||false;
  localStorage.setItem(doneKey,!done);
  renderWorkoutSchedule();
}
