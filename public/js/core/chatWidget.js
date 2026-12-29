// ============================================================
//  „Kérdezz” – a segítő ablaka a jobb alsó sarokban
//  (a szerver oldala: server/routes/chat.js, server/services/segito/)
//
//  - Az admin kapcsolhatja ki (Admin → Webhely adatai → Funkciók).
//  - A válasz alatti gombok odavisznek, ahol a dolog elintézhető
//    (oldal, súgótéma, belépés, vagy a kereső a beállított szűréssel).
//  - Alattuk a felkínált kérdések: ezeknél a szerver pontosan tudja, melyik témáról van
//    szó (tema). „Nem erre gondoltál?”: a következő legjobb válaszok.
//  - Az ablak ahhoz az oldalhoz illő kérdésekkel nyit, amelyiken épp van.
//  - A beszélgetés csak ebben a böngészőlapban marad meg (sessionStorage);
//    a szerver nem tárolja.
//  - A talált hirdetések kis kártyákként jelennek meg a válasz alatt,
//    kattintásra ugyanúgy nyílnak, mint a listában.
// ============================================================

class ChatWidget {

    static uzenetek = [];          // [{ role, content, tema?, hirdetesek?, kereses?, gombok?, valaszok?, valaszokCim? }]
    static nyito = {};             // oldalanként a szerver ajánlotta nyitó kérdések
    static udvozlo = "chatWelcome";
    static nyitva = false;
    static fut = false;
    static TAROLO = "ipChat";

    static be() {
        const c = AuthManager.config || {};
        const f = c.funkciok || {};
        return !!c.chatbot && f.chatbot !== false;
    }

    static indit() {
        if (!ChatWidget.be()) { ChatWidget.eltuntet(); return; }
        if (document.getElementById("ipChatFab")) return;
        try { ChatWidget.uzenetek = JSON.parse(sessionStorage.getItem(ChatWidget.TAROLO) || "[]") || []; } catch (e) { ChatWidget.uzenetek = []; }
        ChatWidget.epit();
        I18n.onChange(() => ChatWidget.szovegek());
    }

    static eltuntet() {
        ["ipChatFab", "ipChat"].forEach(id => { const el = document.getElementById(id); if (el) el.remove(); });
    }

    static ment() {
        try {
            // a kártyák adatai közül csak az azonosítók (kevés hely)
            sessionStorage.setItem(ChatWidget.TAROLO, JSON.stringify(ChatWidget.uzenetek.slice(-20)));
        } catch (e) { /* privát mód: nem baj */ }
    }

    static epit() {
        const t = I18n.t.bind(I18n);

        const fab = document.createElement("button");
        fab.type = "button";
        fab.id = "ipChatFab";
        fab.className = "ipChatFab";
        fab.setAttribute("aria-controls", "ipChat");
        fab.setAttribute("aria-expanded", "false");
        fab.innerHTML = `<span class="ipChatFabIcon"><i class="fa-solid fa-comments" aria-hidden="true"></i></span><span class="ipChatFabText" data-chat-t="chatFab">${t("chatFab")}</span>`;
        fab.addEventListener("click", () => ChatWidget.nyitva ? ChatWidget.zar() : ChatWidget.nyit());
        document.body.appendChild(fab);

        const p = document.createElement("section");
        p.id = "ipChat";
        p.className = "ipChat";
        p.hidden = true;
        p.setAttribute("role", "dialog");
        p.tabIndex = -1;
        p.setAttribute("aria-labelledby", "ipChatTitle");
        p.innerHTML = `
            <header class="ipChatHead">
                <span class="ipChatAvatar" aria-hidden="true"><i class="fa-solid fa-house-chimney-window"></i></span>
                <div class="ipChatHeadText">
                    <h2 id="ipChatTitle" data-chat-t="chatTitle">${t("chatTitle")}</h2>
                    <small data-chat-t="chatSubtitle">${t("chatSubtitle")}</small>
                </div>
                <button type="button" class="ipChatIconBtn" id="ipChatNew" data-chat-title="chatNew" title="${Utils.escape(t("chatNew"))}" aria-label="${Utils.escape(t("chatNew"))}"><i class="fa-solid fa-rotate-left" aria-hidden="true"></i></button>
                <button type="button" class="ipChatIconBtn" id="ipChatClose" data-chat-title="chatClose" title="${Utils.escape(t("chatClose"))}" aria-label="${Utils.escape(t("chatClose"))}"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>
            </header>
            <div class="ipChatBody" id="ipChatBody" aria-live="polite"></div>
            <form class="ipChatForm" id="ipChatForm">
                <label class="visually-hidden" for="ipChatInput" data-chat-t="chatPlaceholder">${t("chatPlaceholder")}</label>
                <textarea id="ipChatInput" rows="1" maxlength="1500" autocomplete="off" data-chat-ph="chatPlaceholder" placeholder="${Utils.escape(t("chatPlaceholder"))}"></textarea>
                <button type="submit" class="ipChatSend" id="ipChatSend" data-chat-title="chatSend" aria-label="${Utils.escape(t("chatSend"))}" title="${Utils.escape(t("chatSend"))}"><i class="fa-solid fa-arrow-up" aria-hidden="true"></i></button>
            </form>
            <p class="ipChatNote"><span data-chat-t="chatNote">${t("chatNote")}</span> <a href="#jogi/adatvedelem" data-chat-t="chatPrivacy">${t("chatPrivacy")}</a></p>`;
        document.body.appendChild(p);

        const inp = p.querySelector("#ipChatInput");
        p.querySelector("#ipChatClose").addEventListener("click", () => ChatWidget.zar());
        p.querySelector("#ipChatNew").addEventListener("click", () => ChatWidget.uj());
        p.querySelector("#ipChatForm").addEventListener("submit", e => { e.preventDefault(); ChatWidget.kuld(inp.value); });
        inp.addEventListener("keydown", e => {
            if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); ChatWidget.kuld(inp.value); }
        });
        inp.addEventListener("input", () => ChatWidget.magassag());
        p.addEventListener("keydown", e => { if (e.key === "Escape") { e.stopPropagation(); ChatWidget.zar(); } });
        p.addEventListener("click", e => {
            const a = e.target.closest("a[href^='#']");
            if (a && ChatWidget.telefon()) ChatWidget.zar();
        });

        // Az admin felületen és a hirdetésfeladáson (ott alul a mentés-sáv) nem kell
        const lathato = () => {
            const oldal = document.body.dataset.page;
            fab.hidden = oldal === "admin" || oldal === "new";
            if (fab.hidden && ChatWidget.nyitva) ChatWidget.zar();
        };
        new MutationObserver(lathato).observe(document.body, { attributes: true, attributeFilter: ["data-page"] });
        lathato();

        ChatWidget.rajzol();
    }

    static szovegek() {
        const t = I18n.t.bind(I18n);
        document.querySelectorAll("[data-chat-t]").forEach(el => { el.textContent = t(el.dataset.chatT); });
        document.querySelectorAll("[data-chat-title]").forEach(el => { el.title = t(el.dataset.chatTitle); el.setAttribute("aria-label", t(el.dataset.chatTitle)); });
        document.querySelectorAll("[data-chat-ph]").forEach(el => { el.placeholder = t(el.dataset.chatPh); });
        if (!ChatWidget.uzenetek.length) ChatWidget.rajzol();
    }

    static nyit(kerdes) {
        const p = document.getElementById("ipChat");
        const fab = document.getElementById("ipChatFab");
        if (!p) return;
        ChatWidget.nyitva = true;
        p.hidden = false;
        requestAnimationFrame(() => p.classList.add("isOn"));
        fab.setAttribute("aria-expanded", "true");
        fab.classList.add("isOpen");
        document.body.classList.add("ipChatOpen");
        ChatWidget.nyitoToltes();
        ChatWidget.rajzol();
        // érintőképernyőn ne ugorjon fel a billentyűzet: eltakarná a felkínált kérdéseket
        setTimeout(() => (ChatWidget.erintos() ? p : document.getElementById("ipChatInput")).focus({ preventScroll: true }), 60);
        if (kerdes) ChatWidget.kuld(kerdes);
    }

    static erintos() { return window.matchMedia("(pointer: coarse)").matches; }
    static telefon() { return window.matchMedia("(max-width: 575.98px)").matches; }

    static zar() {
        const p = document.getElementById("ipChat");
        const fab = document.getElementById("ipChatFab");
        if (!p || !ChatWidget.nyitva) return;
        ChatWidget.nyitva = false;
        p.classList.remove("isOn");
        fab.setAttribute("aria-expanded", "false");
        fab.classList.remove("isOpen");
        document.body.classList.remove("ipChatOpen");
        setTimeout(() => { if (!ChatWidget.nyitva) p.hidden = true; }, 220);
        fab.focus();
    }

    static uj() {
        ChatWidget.uzenetek = [];
        ChatWidget.ment();
        ChatWidget.nyitoToltes();
        ChatWidget.rajzol();
        if (!ChatWidget.erintos()) document.getElementById("ipChatInput").focus();
    }

    static magassag() {
        const inp = document.getElementById("ipChatInput");
        inp.style.height = "auto";
        inp.style.height = Math.min(140, inp.scrollHeight) + "px";
    }

    // Melyik oldalon van épp; „/kulso”: a máshonnan átvett hirdetés rövid lapja (nincs rajta
    // térkép és leírás, csak a gomb az eredetihez), így a segítő is azt írja, ami ott látszik
    static oldal() {
        const h = location.hash.slice(0, 80);
        return /^#listing\/\d+$/.test(h) && document.querySelector("#listingContent .extInfo") ? h + "/kulso" : h;
    }

    // ---------- nyitó kérdések ----------

    static nyitoKulcs() {
        return [I18n.current, location.hash.split("/").slice(0, 2).join("/"), AuthManager.loggedIn() ? 1 : 0].join("|");
    }

    // Az oldalhoz illő kérdések a szerverről; ha nem jönnek meg, az általánosak maradnak
    static nyitoToltes() {
        const k = ChatWidget.nyitoKulcs();
        if (ChatWidget.uzenetek.length || ChatWidget.nyito[k]) return;
        ChatWidget.nyito[k] = "tolt";
        const kesz = l => {
            ChatWidget.nyito[k] = Array.isArray(l) ? l : [];
            if (ChatWidget.nyitva && !ChatWidget.uzenetek.length && !ChatWidget.fut) ChatWidget.rajzol();
        };
        fetch(`/api/chat/javaslatok?lang=${I18n.current}&oldal=${encodeURIComponent(ChatWidget.oldal())}`)
            .then(r => (r.ok ? r.json() : [])).then(kesz).catch(() => kesz([]));
    }

    // Egy keresési példa (az épp kiválasztott várossal), utána az oldalhoz illő kérdések;
    // egy hirdetés oldalán az arról szólók
    static javaslatok() {
        const v = CityManager.displayName(DataManager.currentCity);
        const sajat = k => ({ cim: I18n.f(k, { v }) });
        const elso = /^#listing\//.test(location.hash) ? [] : [sajat("chatSug1")];
        const l = ChatWidget.nyito[ChatWidget.nyitoKulcs()];
        if (l === "tolt") return elso;
        return [...elso, ...(l && l.length ? l : ["chatSug2", "chatSug3", "chatSug4"].map(sajat))];
    }

    // Biztonságos, egyszerű formázás: **félkövér**, *dőlt*, [szöveg](#oldal | mailto: | tel:),
    // "- " és "1. " felsorolás, bekezdések
    static formaz(szoveg) {
        // a „53 439 €” ne törjön ketté a keskeny buborékban
        const esc = Utils.escape(String(szoveg || "")).replace(/(\d) (?=(?:\d{3}(?!\d)|€|m²|RON|EUR|%))/g, "$1\u00a0");
        const sor = s => s
            .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
            .replace(/(^|[\s(„“"])\*([^*\s](?:[^*]*[^*\s])?)\*(?=$|[\s.,;:!?)”"])/g, "$1<i>$2</i>")
            .replace(/\[([^\]]{1,80})\]\((#[a-z0-9/_-]{1,60}|mailto:[a-z0-9._%+-]{1,64}@[a-z0-9.-]{1,80}|tel:\+?[0-9]{5,16})\)/gi, '<a href="$2">$1</a>');
        const blokkok = esc.split(/\n{2,}/);
        return blokkok.map(b => {
            const sorok = b.split("\n");
            if (sorok.every(s => /^\s*[-•*]\s+/.test(s))) {
                return `<ul>${sorok.map(s => `<li>${sor(s.replace(/^\s*[-•*]\s+/, ""))}</li>`).join("")}</ul>`;
            }
            if (sorok.every(s => /^\s*\d+\.\s+/.test(s))) {
                return `<ol>${sorok.map(s => `<li>${sor(s.replace(/^\s*\d+\.\s+/, ""))}</li>`).join("")}</ol>`;
            }
            return `<p>${sorok.map(sor).join("<br>")}</p>`;
        }).join("");
    }

    static kartyak(lista, kereses) {
        if (!lista || !lista.length) return "";
        DataManager.prepare(lista);
        lista.forEach(i => CardsView.objektumok.set(i.id, i));
        const t = I18n.t.bind(I18n);
        const kartya = i => {
            const kep = Utils.photoUrl(i);
            const hely = CityManager.helyReszLabel(i) || CityManager.displayName(i.varos);
            const adat = [i.nm ? Utils.nm(i.nm) : "", i.szobak ? I18n.f("chatRooms", { n: i.szobak }) : ""].filter(Boolean).join(" · ");
            return `<button type="button" class="ipChatCard" data-chat-open="${i.id}">
                <span class="ipChatCardImg${kep ? "" : " noImg"}">${kep ? `<img src="${Utils.escape(kep)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.parentElement.classList.add('noImg');this.remove()">` : ""}<i class="${Types.get(i.tipus).icon}" aria-hidden="true"></i></span>
                <span class="ipChatCardText">
                    <b>${Utils.price(i)}</b>
                    <span>${Utils.escape(Types.label(i.tipus))} · ${Utils.escape(hely)}</span>
                    ${adat ? `<small>${Utils.escape(adat)}</small>` : ""}
                </span>
            </button>`;
        };
        const tobb = kereses && kereses.db > lista.length
            ? `<button type="button" class="ipChatAll" data-chat-all='${Utils.escape(JSON.stringify({ varos: kereses.varos, tipus: kereses.tipus, ugylet: kereses.ugylet }))}'>${Utils.escape(I18n.f("chatSeeAll", { n: Utils.num(kereses.db) }))} <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></button>`
            : "";
        return `<div class="ipChatCards" role="list" aria-label="${Utils.escape(t("chatCardsAria"))}">${lista.map(kartya).join("")}</div>${tobb}`;
    }

    // A válasz alatti gombok (m: az üzenet sorszáma)
    static gombok(lista, m) {
        if (!Array.isArray(lista) || !lista.length) return "";
        return `<div class="ipChatBtns">${lista.map((g, n) => `<button type="button" class="ipChatBtn${n === 0 ? " fo" : ""}" data-chat-gomb="${m}:${n}">${Utils.escape(g.cim)}</button>`).join("")}</div>`;
    }

    // A felkínált kérdések és a „Nem erre gondoltál?” – csak a legutóbbi válasz alatt
    static valaszok(m, n) {
        const t = I18n.t.bind(I18n);
        const l = Array.isArray(m.valaszok) ? m.valaszok : [];
        const chipek = l.length ? `
            <div class="ipChatNext" role="group" aria-label="${Utils.escape(m.valaszokCim || t("chatNextAria"))}">
                ${m.valaszokCim ? `<span class="ipChatNextCim">${Utils.escape(m.valaszokCim)}</span>` : ""}
                ${l.map((v, i) => `<button type="button" class="ipChatSug" data-chat-valasz="${n}:${i}">${Utils.escape(v.cim)}</button>`).join("")}
            </div>` : "";
        const nemEz = m.nemEz ? `<button type="button" class="ipChatNot" data-chat-nem>${Utils.escape(t("chatNotThis"))}</button>` : "";
        return chipek + nemEz;
    }

    static gombMenj(g) {
        if (!g) return;
        if (ChatWidget.telefon() || g.hova === "belepes") ChatWidget.zar();
        if (g.szuro) SavedSearches.alkalmaz(g.szuro);
        else if (g.hova === "belepes") { if (AuthManager.loggedIn()) PageManager.show("fiok"); else AuthManager.open("login"); }
        else if (/^[a-z][a-z0-9/_-]{0,60}$/i.test(g.hova || "")) PageManager.show(g.hova);
    }

    static rajzol() {
        const body = document.getElementById("ipChatBody");
        if (!body) return;
        const t = I18n.t.bind(I18n);

        // egy hirdetésnél nyitva meg: arról is lehet kérdezni
        if (!ChatWidget.uzenetek.length) ChatWidget.udvozlo = /^#listing\//.test(location.hash) ? "chatWelcomeListing" : "chatWelcome";
        let html = `<div class="ipChatMsg isBot"><div class="ipChatBubble">${ChatWidget.formaz(t(ChatWidget.udvozlo))}</div></div>`;

        if (!ChatWidget.uzenetek.length) {
            html += `<div class="ipChatSugs">${ChatWidget.javaslatok().map((s, i) => `<button type="button" class="ipChatSug" data-chat-sug="${i}">${Utils.escape(s.cim)}</button>`).join("")}</div>`;
        }

        const vege = ChatWidget.fut ? -1 : ChatWidget.uzenetek.length - 1;
        ChatWidget.uzenetek.forEach((m, n) => {
            if (m.role === "user") {
                html += `<div class="ipChatMsg isUser"><div class="ipChatBubble">${Utils.escape(m.content).replace(/\n/g, "<br>")}</div></div>`;
            } else {
                html += `<div class="ipChatMsg isBot${m.hiba ? " isError" : ""}"><div class="ipChatBubble">${ChatWidget.formaz(m.content)}</div>${ChatWidget.kartyak(m.hirdetesek, m.kereses)}${ChatWidget.gombok(m.gombok, n)}${n === vege ? ChatWidget.valaszok(m, n) : ""}</div>`;
            }
        });

        if (ChatWidget.fut) html += `<div class="ipChatMsg isBot"><div class="ipChatBubble ipChatTyping" aria-label="${Utils.escape(t("chatThinking"))}"><span></span><span></span><span></span></div></div>`;

        body.innerHTML = html;

        const nyito = ChatWidget.uzenetek.length ? [] : ChatWidget.javaslatok();
        body.querySelectorAll("[data-chat-sug]").forEach(b => b.addEventListener("click", () => { const s = nyito[Number(b.dataset.chatSug)]; if (s) ChatWidget.kuld(s.cim, s.tema); }));
        body.querySelectorAll("[data-chat-valasz]").forEach(b => b.addEventListener("click", () => {
            const [m, i] = b.dataset.chatValasz.split(":").map(Number);
            const v = ((ChatWidget.uzenetek[m] || {}).valaszok || [])[i];
            if (v) ChatWidget.kuld(v.cim, v.tema);
        }));
        body.querySelectorAll("[data-chat-nem]").forEach(b => b.addEventListener("click", () => ChatWidget.kuld(t("chatNotThisMsg"), "nem-ez")));
        body.querySelectorAll("[data-chat-open]").forEach(b => b.addEventListener("click", () => {
            const id = Number(b.dataset.chatOpen);
            if (ChatWidget.telefon()) ChatWidget.zar();
            ListingPage.open(id, CardsView.objektumok.get(id));
        }));
        body.querySelectorAll("[data-chat-gomb]").forEach(b => b.addEventListener("click", () => {
            const [m, n] = b.dataset.chatGomb.split(":").map(Number);
            ChatWidget.gombMenj(((ChatWidget.uzenetek[m] || {}).gombok || [])[n]);
        }));
        body.querySelectorAll("[data-chat-all]").forEach(b => b.addEventListener("click", () => {
            let k = {};
            try { k = JSON.parse(b.dataset.chatAll); } catch (e) { /* */ }
            if (ChatWidget.telefon()) ChatWidget.zar();
            HomePage.go({ varos: k.varos, tipus: k.tipus, ugylet: k.ugylet });
        }));

        ChatWidget.gorget(body);
    }

    // Ha a kérdés és a válasz együtt elfér, a kérdés áll felül; ha csak a válasz fér el, az
    // látszik végig, a gombjaival együtt; hosszabb válasznál az eleje, ne a vége
    static gorget(body) {
        const kerdesek = body.querySelectorAll(".ipChatMsg.isUser"), kerdes = kerdesek[kerdesek.length - 1], valasz = body.lastElementChild;
        if (!kerdes) { body.scrollTop = 0; return; }
        const teto = el => el.offsetTop - body.offsetTop - 12;
        const alja = valasz.offsetTop + valasz.offsetHeight - body.offsetTop + 10;
        body.scrollTop = alja - teto(kerdes) <= body.clientHeight ? teto(kerdes) : Math.min(teto(valasz), Math.max(teto(kerdes), alja - body.clientHeight));
    }

    // tema: a felkínált kérdések témája (a szerver pontosan arra válaszol)
    static kuld(szoveg, tema) {
        szoveg = String(szoveg || "").trim();
        if (!szoveg || ChatWidget.fut) return;

        const inp = document.getElementById("ipChatInput");
        inp.value = "";
        ChatWidget.magassag();

        // érintőképernyőn a billentyűzet ne takarja el a választ
        if (ChatWidget.erintos()) inp.blur();

        ChatWidget.uzenetek.push({ role: "user", content: szoveg.slice(0, 1500), ...(tema ? { tema } : {}) });
        ChatWidget.fut = true;
        document.getElementById("ipChatSend").disabled = true;
        ChatWidget.rajzol();

        // A szervernek csak a szöveg megy (a kártyák nem)
        const kuldendo = ChatWidget.uzenetek.filter(m => !m.hiba).slice(-12).map(m => ({ role: m.role, content: m.content, ...(m.tema ? { tema: m.tema } : {}) }));

        fetch("/api/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ uzenetek: kuldendo, lang: I18n.current, varos: DataManager.helyErtek(), oldal: ChatWidget.oldal() })
        })
            .then(r => r.json().then(v => ({ ok: r.ok, status: r.status, v })).catch(() => ({ ok: false, status: r.status, v: {} })))
            .then(({ ok, status, v }) => {
                if (!ok) {
                    const kod = v && v.error;
                    const kulcs = kod === "tul_sok" ? "chatErrTooMany" : kod === "napi_keret" ? "chatErrDaily" : kod === "ai_busy" ? "chatErrBusy" : kod === "chat_off" ? "chatErrOff" : kod === "login_required" ? "chatErrLogin" : "chatErrGeneric";
                    ChatWidget.uzenetek.push({ role: "assistant", content: I18n.t(kulcs), hiba: true });
                    if (status === 503) setTimeout(() => ChatWidget.eltuntet(), 4000);
                    return;
                }
                ChatWidget.uzenetek.push({
                    role: "assistant",
                    content: v.valasz || I18n.t("chatErrGeneric"),
                    tema: v.tema || undefined,
                    hirdetesek: Array.isArray(v.hirdetesek) ? v.hirdetesek : [],
                    gombok: Array.isArray(v.gombok) ? v.gombok : [],
                    valaszok: Array.isArray(v.valaszok) ? v.valaszok : [],
                    valaszokCim: v.valaszokCim || null,
                    nemEz: !!v.nemEz,
                    kereses: v.kereses || null
                });
            })
            .catch(() => ChatWidget.uzenetek.push({ role: "assistant", content: I18n.t("chatErrNetwork"), hiba: true }))
            .finally(() => {
                ChatWidget.fut = false;
                document.getElementById("ipChatSend").disabled = false;
                ChatWidget.ment();
                ChatWidget.rajzol();
                if (ChatWidget.nyitva && !ChatWidget.erintos()) inp.focus();
            });
    }

}
