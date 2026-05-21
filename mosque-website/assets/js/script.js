// =========================================
// 1. القائمة الجانبية (Sidebar)
// =========================================
const menuBtn = document.getElementById('menu-btn');
const closeBtn = document.getElementById('close-btn');
const sidebar = document.getElementById('sidebar');
const overlay = document.getElementById('sidebar-overlay');

function toggleSidebar(show) {
    if(!sidebar || !overlay) return;
    if(show) { sidebar.classList.add('active'); overlay.classList.add('active'); }
    else { sidebar.classList.remove('active'); overlay.classList.remove('active'); }
}

if(menuBtn) menuBtn.addEventListener('click', () => toggleSidebar(true));
if(closeBtn) closeBtn.addEventListener('click', () => toggleSidebar(false));
if(overlay) overlay.addEventListener('click', () => toggleSidebar(false));

// =========================================
// 2. مواقيت الصلاة مع التعديل الدقيق (Offsets)
// =========================================
function getPrayerTimes() {
    // تعديل الدقائق هنا (مرة واحدة للأبد)
    const offsets = {
        fajr: 8,      
        sunrise: 0,   
        dhuhr: 2,     
        asr: 1,       
        maghrib: 1,   
        isha: -23      
    };

    const apiUrl = 'https://api.aladhan.com/v1/timingsByCity?city=Aden&country=Yemen&method=4';

    fetch(apiUrl)
        .then(res => res.json())
        .then(data => {
            const timings = data.data.timings;
            const prayers = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];

            prayers.forEach(p => {
                const apiTime = timings[p.charAt(0).toUpperCase() + p.slice(1)];
                const element = document.getElementById(p);
                if (element) {
                    element.innerText = adjustAndFormat(apiTime, offsets[p]);
                }
            });

            highlightNextPrayer(timings, offsets);
        })
        .catch(err => console.error("خطأ في جلب المواقيت:", err));
}

function adjustAndFormat(apiTime, offsetMinutes) {
    if (!apiTime) return "--:--";
    let cleanTime = apiTime.split(' ')[0];
    let [hours, minutes] = cleanTime.split(':').map(Number);
    let totalMinutes = (hours * 60) + minutes + offsetMinutes;
    let newHours = Math.floor(totalMinutes / 60) % 24;
    let newMinutes = totalMinutes % 60;
    if (newMinutes < 0) { newMinutes += 60; newHours -= 1; }
    let ampm = newHours >= 12 ? 'م' : 'ص';
    let displayHours = newHours % 12 || 12;
    let displayMinutes = newMinutes < 10 ? '0' + newMinutes : newMinutes;
    return displayHours + ':' + displayMinutes + ' ' + ampm;
}

function highlightNextPrayer(timings, offsets) {
    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();
    const prayerIDs = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
    let next = null;

    for (let id of prayerIDs) {
        let apiTime = timings[id.charAt(0).toUpperCase() + id.slice(1)].split(' ')[0];
        let [h, m] = apiTime.split(':').map(Number);
        let adjustedTime = (h * 60) + m + offsets[id];
        if (adjustedTime > currentTime) { next = id; break; }
    }
    if (!next) next = 'fajr';

    document.querySelectorAll('.prayer-card-v3').forEach(c => c.classList.remove('next-prayer-v3'));
    const nextCard = document.getElementById('card-' + next);
    if (nextCard) nextCard.classList.add('next-prayer-v3');
}

// =========================================
// 3. التاريخ الهجري والميلادي
// =========================================
function updateDates() {
    const gregE = document.getElementById('gregorian-date');
    const hijrE = document.getElementById('hijri-date');
    if(!gregE) return;

    const today = new Date();
    gregE.innerText = today.toLocaleDateString('ar-SA', { year: 'numeric', month: 'long', day: 'numeric' });
    
    fetch('https://api.aladhan.com/v1/gToH?date=' + today.getDate() + '-' + (today.getMonth()+1) + '-' + today.getFullYear())
        .then(res => res.json())
        .then(data => {
            const h = data.data.hijri;
            hijrE.innerText = h.day + ' ' + h.month.ar + ' ' + h.year + ' هـ';
        });
}

// =========================================
// 4. الصوتيات والمحتوى المرئي
// =========================================
function toggleAudioPro(id, btn) {
    const audio = document.getElementById(id);
    const card = document.getElementById('card-' + id);
    const icon = btn.querySelector('i');

    document.querySelectorAll('audio').forEach(a => {
        if (a.id !== id && !a.paused) {
            a.pause();
            let otherCard = document.getElementById('card-' + a.id);
            if(otherCard) {
                otherCard.classList.remove('active-playing');
                let otherBtn = otherCard.querySelector('.main-play-btn i');
                if(otherBtn) otherBtn.className = 'fa-solid fa-play';
            }
        }
    });

    if (audio.paused) {
        audio.play();
        card.classList.add('active-playing');
        icon.className = 'fa-solid fa-pause';
    } else {
        audio.pause();
        card.classList.remove('active-playing');
        icon.className = 'fa-solid fa-play';
    }
}

function updateProgressPro(id, audio) {
    const card = document.getElementById('card-' + id);
    if(!card) return;
    const seekBar = card.querySelector('.seek-bar-pro');
    const currentTimeEl = card.querySelector('.current-time');
    const durationEl = card.querySelector('.duration');

    const percent = (audio.currentTime / audio.duration) * 100;
    seekBar.value = percent || 0;
    currentTimeEl.innerText = formatTimeAudio(audio.currentTime);
    if (audio.duration) durationEl.innerText = formatTimeAudio(audio.duration);
}

function seekAudio(id, slider) {
    const audio = document.getElementById(id);
    audio.currentTime = (slider.value / 100) * audio.duration;
}

function formatTimeAudio(seconds) {
    let min = Math.floor(seconds / 60);
    let sec = Math.floor(seconds % 60);
    return (min < 10 ? '0' + min : min) + ':' + (sec < 10 ? '0' + sec : sec);
}

// =========================================
// 5. الحركات والخدمات العامة (Reveal, Scroll, Copy)
// =========================================
function reveal() {
    document.querySelectorAll(".reveal").forEach(el => {
        if (el.getBoundingClientRect().top < window.innerHeight - 50) el.classList.add("active");
    });
}

window.onscroll = function() {
    const btn = document.getElementById("backToTop");
    if (btn) {
        if (document.documentElement.scrollTop > 300) btn.style.display = "block";
        else btn.style.display = "none";
    }
    reveal();
};

if(document.getElementById("backToTop")) {
    document.getElementById("backToTop").onclick = () => window.scrollTo({top: 0, behavior: 'smooth'});
}

function copyToClipboard(elementId) {
    var copyText = document.getElementById(elementId).innerText;
    navigator.clipboard.writeText(copyText).then(() => alert("تم نسخ الرقم: " + copyText));
}

// =========================================
// 6. نظام عرض الصور (Lightbox)
// =========================================
const lightbox = document.createElement('div');
lightbox.className = 'lightbox';
lightbox.innerHTML = '<i class="fa-solid fa-xmark close-lightbox"></i><img src="" alt="عرض مكبر">';
document.body.appendChild(lightbox);

const lightboxImg = lightbox.querySelector('img');
const closeLightbox = lightbox.querySelector('.close-lightbox');

document.querySelectorAll('.gallery-item img').forEach(img => {
    img.addEventListener('click', () => {
        lightboxImg.src = img.src;
        lightbox.classList.add('active');
    });
});

if(closeLightbox) closeLightbox.addEventListener('click', () => lightbox.classList.remove('active'));
lightbox.addEventListener('click', (e) => { if (e.target !== lightboxImg) lightbox.classList.remove('active'); });

// =========================================
// 7. التشغيل النهائي عند التحميل
// =========================================
document.addEventListener("DOMContentLoaded", () => {
    const path = window.location.pathname.split("/").pop() || "index.html";
    document.querySelectorAll('.sidebar ul li a').forEach(link => {
        if(link.getAttribute('href') === path) link.classList.add('active-link');
    });

    updateDates();
    if(document.getElementById('fajr')) getPrayerTimes();
    setTimeout(reveal, 100); 
});





