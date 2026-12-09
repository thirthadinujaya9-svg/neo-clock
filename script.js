
// =====================================
// NEO CLOCK V4 - ULTIMATE EDITION
// =====================================

const $ = id => document.getElementById(id);


// =====================================
// 1. LIVE DIGITAL CLOCK
// =====================================

function updateClock() {
    const now = new Date();

    function format(zone) {
        return new Intl.DateTimeFormat("en-GB", {
            timeZone: zone,
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: false
        }).format(now);
    }

    $("clock").textContent = format("Asia/Colombo");

    $("date").textContent =
        new Intl.DateTimeFormat("en-US", {
            timeZone: "Asia/Colombo",
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric"
        }).format(now);

    $("sriTime").textContent = format("Asia/Colombo");
    $("londonTime").textContent = format("Europe/London");
    $("newYorkTime").textContent = format("America/New_York");
    $("tokyoTime").textContent = format("Asia/Tokyo");
}

updateClock();
setInterval(updateClock, 1000);


// =====================================
// 2. NAVIGATION
// =====================================

document.querySelectorAll(".nav-btn").forEach(btn => {
    btn.addEventListener("click", function() {

        document.querySelectorAll(".nav-btn").forEach(b => {
            b.classList.remove("active");
        });

        document.querySelectorAll(".page").forEach(p => {
            p.classList.remove("active");
        });

        btn.classList.add("active");
        $(btn.dataset.page).classList.add("active");
    });
});


// =====================================
// 3. THEME SWITCH
// =====================================

let themeIndex = 0;

const themes = ["blue", "purple", "red"];

const themeNames = [
    "BLUE NEON THEME",
    "PURPLE GALAXY THEME",
    "RED CYBER THEME"
];

$("themeBtn").addEventListener("click", function() {

    themeIndex = (themeIndex + 1) % themes.length;

    document.body.dataset.theme = themes[themeIndex];

    $("themeLabel").textContent =
        themeNames[themeIndex];
});


// =====================================
// 4. FULLSCREEN
// =====================================

$("fullscreenBtn").addEventListener("click", async function() {
    try {
        if (!document.fullscreenElement) {
            await document.documentElement.requestFullscreen();
        } else {
            await document.exitFullscreen();
        }
    } catch (error) {
        $("installStatus").textContent =
            "Fullscreen unavailable.";
    }
});


// =====================================
// 5. AUDIO SYSTEM
// =====================================

let audioContext = null;

function prepareAudio() {

    const Audio = window.AudioContext ||
                  window.webkitAudioContext;

    if (!Audio) return null;

    if (!audioContext) {
        audioContext = new Audio();
    }

    if (audioContext.state === "suspended") {
        audioContext.resume();
    }

    return audioContext;
}

function playTone(type = "beep") {

    const ctx = prepareAudio();

    if (!ctx) return;

    const frequencies = {
        beep: 880,
        high: 1200,
        soft: 550
    };

    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();

    oscillator.type =
        type === "soft" ? "sine" : "triangle";

    oscillator.frequency.value =
        frequencies[type] || 880;

    oscillator.connect(gain);
    gain.connect(ctx.destination);

    gain.gain.setValueAtTime(0.15, ctx.currentTime);

    gain.gain.exponentialRampToValueAtTime(
        0.001,
        ctx.currentTime + 0.8
    );

    oscillator.start();
    oscillator.stop(ctx.currentTime + 0.8);
}

function alertSound(type) {

    playTone(type);

    setTimeout(() => playTone(type), 1000);
    setTimeout(() => playTone(type), 2000);

    if (navigator.vibrate) {
        navigator.vibrate([300, 150, 300]);
    }
}


// =====================================
// 6. STOPWATCH WITH LAP SYSTEM
// =====================================

let watchRunning = false;
let watchElapsed = 0;
let watchStarted = 0;
let watchInterval = null;

let lapNumber = 0;
let lastLapTime = 0;

function watchValue() {

    return watchElapsed +
        (watchRunning
            ? performance.now() - watchStarted
            : 0);
}

function formatWatch(ms) {

    const h = Math.floor(ms / 3600000);
    const m = Math.floor(ms / 60000) % 60;
    const s = Math.floor(ms / 1000) % 60;
    const cs = Math.floor(ms / 10) % 100;

    return (
        String(h).padStart(2, "0") + ":" +
        String(m).padStart(2, "0") + ":" +
        String(s).padStart(2, "0") + "." +
        String(cs).padStart(2, "0")
    );
}

function drawWatch() {

    $("watchDisplay").textContent =
        formatWatch(watchValue());
}

function startWatch() {

    if (watchRunning) return;

    watchStarted = performance.now();
    watchRunning = true;

    $("watchStart").textContent = "PAUSE";

    clearInterval(watchInterval);

    watchInterval = setInterval(drawWatch, 30);
}

function pauseWatch() {

    if (!watchRunning) return;

    watchElapsed += performance.now() - watchStarted;

    watchRunning = false;

    clearInterval(watchInterval);

    $("watchStart").textContent = "START";

    drawWatch();
}

function resetWatch() {

    watchRunning = false;
    watchElapsed = 0;

    lapNumber = 0;
    lastLapTime = 0;

    clearInterval(watchInterval);

    $("watchStart").textContent = "START";

    $("lapList").innerHTML =
        "<p>No laps recorded</p>";

    drawWatch();
}

function addLap() {

    if (!watchRunning) return;

    const total = watchValue();
    const lap = total - lastLapTime;

    lastLapTime = total;
    lapNumber++;

    if (lapNumber === 1) {
        $("lapList").innerHTML = "";
    }

    const row = document.createElement("div");
    row.className = "lap-row";

    const name = document.createElement("span");
    name.textContent = "LAP " + lapNumber;

    const value = document.createElement("strong");
    value.textContent = formatWatch(lap);

    row.appendChild(name);
    row.appendChild(value);

    $("lapList").prepend(row);
}

$("watchStart").addEventListener("click", function() {

    if (watchRunning) {
        pauseWatch();
    } else {
        startWatch();
    }
});

$("watchReset").addEventListener("click", resetWatch);

$("lapBtn").addEventListener("click", addLap);

drawWatch();


// =====================================
// 7. SMART ALARM
// =====================================

let alarmTime = null;
let alarmDate = "";
let alarmSound = "beep";
let alarmRinging = false;

$("alarmSet").addEventListener("click", function() {

    prepareAudio();

    const value = $("alarmInput").value;

    if (!value) {
        $("alarmStatus").textContent =
            "Please select alarm time.";
        return;
    }

    alarmTime = value;
    alarmDate = "";
    alarmSound = $("alarmSound").value;
    alarmRinging = false;

    $("snoozeBtn").hidden = true;

    $("alarmStatus").textContent =
        "Alarm set for " + value;
});

$("alarmCancel").addEventListener("click", function() {

    alarmTime = null;
    alarmRinging = false;
    alarmDate = "";

    $("snoozeBtn").hidden = true;

    $("alarmStatus").textContent =
        "No alarm set";
});

$("snoozeBtn").addEventListener("click", function() {

    alarmRinging = false;

    const now = new Date();

    const localTime = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Colombo",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false
    }).format(now);

    const parts = localTime.split(":").map(Number);

    const total = (parts[0] * 60 + parts[1] + 5) % 1440;

    alarmTime =
        String(Math.floor(total / 60)).padStart(2, "0") +
        ":" +
        String(total % 60).padStart(2, "0");

    alarmDate = "";

    $("snoozeBtn").hidden = true;

    $("alarmStatus").textContent =
        "Snoozed! " + alarmTime;
});

function checkAlarm() {

    if (!alarmTime || alarmRinging) return;

    const now = new Date();

    const time = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Colombo",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false
    }).format(now);

    const today = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Colombo"
    }).format(now);

    if (time === alarmTime && alarmDate !== today) {

        alarmDate = today;
        alarmRinging = true;
        alarmTime = null;

        $("alarmStatus").textContent =
            "ALARM RINGING!";

        $("snoozeBtn").hidden = false;

        alertSound(alarmSound);
    }
}

setInterval(checkAlarm, 1000);


// =====================================
// 8. COUNTDOWN TIMER
// =====================================

const circumference = 2 * Math.PI * 95;

let timerRemaining = 0;
let timerTotal = 0;
let timerEnd = 0;

let timerRunning = false;
let timerInterval = null;

function drawTimer() {

    const min = Math.floor(timerRemaining / 60);
    const sec = timerRemaining % 60;

    $("timerDisplay").textContent =
        String(min).padStart(2, "0") + ":" +
        String(sec).padStart(2, "0");

    const progress = timerTotal > 0
        ? timerRemaining / timerTotal
        : 0;

    $("progressBar").style.strokeDashoffset =
        circumference * (1 - progress);

    $("progressLabel").textContent =
        timerRunning ? "RUNNING" :
        timerRemaining > 0 ? "PAUSED" : "READY";
}

function stopTimer() {

    clearInterval(timerInterval);

    timerInterval = null;
    timerRunning = false;
}

function tickTimer() {

    timerRemaining = Math.max(
        0,
        Math.ceil((timerEnd - Date.now()) / 1000)
    );

    drawTimer();

    if (timerRemaining <= 0) {

        stopTimer();

        $("timerStatus").textContent =
            "TIME IS UP!";

        alertSound("high");
    }
}

$("timerStart").addEventListener("click", function() {

    if (timerRunning) return;

    prepareAudio();

    if (timerRemaining <= 0) {

        const minutes = Number($("timerMinutes").value || 0);
        const seconds = Number($("timerSeconds").value || 0);

        if (
            !Number.isInteger(minutes) ||
            !Number.isInteger(seconds) ||
            minutes < 0 ||
            seconds < 0 ||
            seconds > 59 ||
            minutes + seconds === 0
        ) {

            $("timerStatus").textContent =
                "Enter a valid time.";

            return;
        }

        timerRemaining = minutes * 60 + seconds;
        timerTotal = timerRemaining;
    }

    timerEnd = Date.now() + timerRemaining * 1000;

    timerRunning = true;

    $("timerStatus").textContent = "Timer running";

    tickTimer();

    timerInterval = setInterval(tickTimer, 200);
});

$("timerPause").addEventListener("click", function() {

    if (!timerRunning) return;

    timerRemaining = Math.max(
        0,
        Math.ceil((timerEnd - Date.now()) / 1000)
    );

    stopTimer();
    drawTimer();

    $("timerStatus").textContent = "Timer paused";
});

$("timerReset").addEventListener("click", function() {

    stopTimer();

    timerRemaining = 0;
    timerTotal = 0;

    $("timerMinutes").value = "";
    $("timerSeconds").value = "";

    $("timerStatus").textContent = "Timer reset";

    drawTimer();
});

drawTimer();


// =====================================
// 9. PWA INSTALL
// =====================================

let installPrompt = null;

window.addEventListener("beforeinstallprompt", function(event) {

    event.preventDefault();

    installPrompt = event;

    $("installBtn").hidden = false;
});

$("installBtn").addEventListener("click", async function() {

    if (!installPrompt) return;

    installPrompt.prompt();

    const result = await installPrompt.userChoice;

    $("installStatus").textContent =
        result.outcome === "accepted"
            ? "Installation accepted!"
            : "Installation cancelled.";

    installPrompt = null;

    $("installBtn").hidden = true;
});

window.addEventListener("appinstalled", function() {

    $("installStatus").textContent =
        "NEO CLOCK installed!";

    $("installBtn").hidden = true;
});


// =====================================
// 10. SERVICE WORKER
// =====================================

if (
    "serviceWorker" in navigator &&
    location.protocol !== "file:"
) {

    window.addEventListener("load", function() {

        navigator.serviceWorker.register("./sw.js")
            .catch(error => console.log(error));

    });
}

// =====================================
// NEO CLOCK V4 READY
// =====================================

console.log("NEO CLOCK V4 Loaded Successfully!");
