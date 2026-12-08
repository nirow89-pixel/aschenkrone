// =====================================================================
// hof.js · Abschluss des Hof-Abschnitts (08.12.2026, Freigabe Nico zu Akt-1-Konzept v3.1)
// Wächst auf den Bestand auf (wachsen statt neu): eigene Datei nach debug.js, keine Änderung an app.js/systeme.js/delta.js.
// Inhalt: Sammelbitte „Hilfe auf dem Hof“ + fünf Hof-Bitten (Puppe, Steine, Herdholz, Eier, Tor), Warnzeichen der Hofwoche,
// Hannes' Satz „Morgen früh …“, die Nacht auf dem Hof (Wehren/Ducken/Verhandeln, Schuldstufen A/B/C), der zerstörte Hof
// und die Folgebitte „Der Gürtel“ (Spur nach Aschenstadt). Spielstand: state.hofab (lazy, keine neue Migration).
// =====================================================================
const HA_FUENF = ["hof_puppe", "hof_steine", "hof_herdholz", "hof_eier", "hof_tor"];
const HA_GEBER = { hof_puppe: "hannes", hof_steine: "oke", hof_herdholz: "ailsa", hof_eier: "lene", hof_tor: "brannoc" };
const HA_KERRICK = { id: "kerrick", name: "Kerrick Dahl", title: "Söldner aus Rika Stahls Truppe", art: "monsters/raeuber.jpg",
  text: "Ein Mann mit einer Narbe über dem Mund. Er redet ruhig, auch wenn er schreit." };  // Bildlücke: eigenes Kerrick-Bild fehlt (Platzhalter Räuber)
const HA_NACHT_ART = "ereignisse/ereignis_bauernhaus_innen.jpg";
const HA_HOFORTE = ["lotfild", "bauernhaus_innen"];
const haT = (...z) => z.filter(Boolean).join(" ");

// ---- Gegenstände (Bilder nur aus dem Bestand; Lücken siehe Abschluss-Dokument) ----
Object.assign(D.ITEMS, {
  knueppel: { id: "knueppel", img: "items/slot_waffeL.jpg", name: "Knüppel", type: "waffe", slot: "waffeL", atk: 1, dmgMin: 1, dmgMax: 3, speed: 2.0, price: 4, sell: 2,
    text: "Eschenholz, der Griff mit Leder umwickelt. Brannoc hat ihn gemacht. Er sagt, der hält mehr aus als du." },
  kiepe: { id: "kiepe", img: "items/korb.jpg", name: "Kiepe", type: "quest", text: "Okes Tragekorb aus Weide, mehr Flicken als Riemen. Sechs Steine passen hinein." },
  eierkorb: { id: "eierkorb", img: "items/korb.jpg", name: "Eierkorb", type: "quest", text: "Ein flacher Korb mit Stroh am Boden. Lene sagt, wer ein Ei zerdrückt, isst es roh." },
  quest_gardeguertel: { id: "quest_gardeguertel", img: "ui/siegelband.jpg", name: "Gardegürtel", type: "quest",
    text: "Breites, altes Leder, an den Rändern verbrannt. Die Schnalle zeigt eine Krone. Er gehörte deinem Großvater." },
  quest_schuldbrief: { id: "quest_schuldbrief", img: "ui/schriftrolle.jpg", name: "Schuldbrief", type: "quest",
    text: "Eine Abschrift, mit einem Nagel an die Haustür geschlagen. Unten ein Siegel in rotem Wachs." },
  quest_pachtbuch: { id: "quest_pachtbuch", img: "ui/schriftrolle.jpg", name: "Pachtbuch", type: "quest",
    text: "Das Pachtbuch vom Nagel am Kamin. Rußflecken auf dem Einband. Jede Zahlung steht drin, mit Datum." }
});
// ---- Holzpuppe: Kampffenster, schlägt nie zurück ----
D.MONSTER.holzpuppe = { id: "holzpuppe", name: "Holzpuppe", hp: 24, atk: 0, def: 0, speed: 9999, crit: 0, gold: [0, 0], loot: [], minutes: 20, kniff: "keiner", kniffText: "Schlägt nie zurück",
  art: "locations/lotfild_scheune_innen.jpg", text: "Ein Sack voll Stroh auf einem Pfahl, mit Kohle ein Gesicht drauf. Es grinst." };  // Bildlücke: Holzpuppe

// ---- Bitten (gleiche Struktur wie wasser_kueche/hof_aepfel; Gesprächsführung hier in hof.js, daher sofortStart) ----
const haAngebot = (id) => () => !!(state && haHilfeAktiv() && !bittenState()[id] && !haS().nachtFertig);
Object.assign(D.BITTEN, {
  hof_hilfe: { id: "hof_hilfe", title: "Hilfe auf dem Hof", giver: "hannes", voraus: "hof_aepfel", sofortStart: true,
    where: "Ganzer Hof", goal: "Frag alle auf dem Hof, ob sie Hilfe brauchen: deinen Vater, deine Mutter, Lene, Oke und Brannoc. Hilf ihnen.",
    schritte: [ { art: "hof_sammel", label: "Hof-Bitten erledigt", zaehler: { label: "Hof-Bitten erledigt", ziel: 5 } },
      { art: "hof_melden", npc: "hannes", label: "Zu deinem Vater" } ],
    lohn: {}, folge: { hinweis: "Mit deinem Vater reden", bitte: null } },
  hof_puppe: { id: "hof_puppe", title: "Die Holzpuppe", giver: "hannes", sofortStart: true, angebot: haAngebot("hof_puppe"),
    where: "In der Scheune", goal: "Leg den Knüppel an, hau in der Scheune die Holzpuppe um und erzähl deinem Vater davon.",
    schritte: [ { art: "hof_anlegen", label: "Knüppel anlegen" },
      { art: "hof_tun", label: "Holzpuppe umhauen", zaehler: { label: "Holzpuppe umgehauen", ziel: 1 } },
      { art: "hof_abgabe", npc: "hannes", label: "Zu deinem Vater" } ],
    lohn: { bond: { hannes: 2 }, uebung: { beweg: 1 } }, folge: { hinweis: null, bitte: null } },
  hof_steine: { id: "hof_steine", title: "Steine vom Feld", giver: "oke", sofortStart: true, angebot: haAngebot("hof_steine"),
    where: "Feld", goal: "Lies mit Okes Kiepe zwölf Steine vom Feld. Kipp die Kiepe am Feldrand aus, wenn sie voll ist. Dann bring Oke die Kiepe zurück.",
    schritte: [ { art: "hof_tun", label: "Steine lesen", zaehler: { label: "Steine gelesen", ziel: 12 } },
      { art: "hof_tun", label: "Kiepe am Feldrand auskippen" },
      { art: "hof_abgabe", npc: "oke", label: "Kiepe zurück zu Oke" } ],
    lohn: { bond: { oke: 2 }, uebung: { def: 2, will: 1 } }, folge: { hinweis: null, bitte: null } },
  hof_herdholz: { id: "hof_herdholz", title: "Holz für den Herd", giver: "ailsa", sofortStart: true, angebot: haAngebot("hof_herdholz"),
    where: "Holzstapel bei der Werkstatt, Küche", goal: "Hol vom Stapel bei der Werkstatt einen Arm voll Holz und bring es deiner Mutter.",
    schritte: [ { art: "hof_tun", label: "Holz vom Stapel nehmen" }, { art: "hof_abgabe", npc: "ailsa", label: "Holz zu deiner Mutter" } ],
    lohn: { bond: { ailsa: 2 }, uebung: { atk: 1, will: 1 } }, folge: { hinweis: null, bitte: null } },
  hof_eier: { id: "hof_eier", title: "Eier suchen", giver: "lene", sofortStart: true, angebot: haAngebot("hof_eier"),
    where: "In der Scheune", goal: "Such in der Scheune die Eier. Die Hennen legen, wo sie wollen. Bring Lene den Korb.",
    schritte: [ { art: "hof_tun", label: "Nester absuchen", zaehler: { label: "Nester abgesucht", ziel: 6 } },
      { art: "hof_abgabe", npc: "lene", label: "Korb zu Lene" } ],
    lohn: { bond: { lene: 2 }, uebung: { beweg: 1, fortune: 1 } }, folge: { hinweis: null, bitte: null } },
  hof_tor: { id: "hof_tor", title: "Das Scheunentor", giver: "brannoc", sofortStart: true, angebot: haAngebot("hof_tor"),
    where: "In der Werkstatt, Scheune", goal: "Hol die zwei Torangeln aus der Kiste unter Brannocs Werkbank. Bring sie ihm nachmittags ans Scheunentor und halt das Tor.",
    schritte: [ { art: "hof_tun", label: "Torangeln holen", zaehler: { label: "Torangeln", ziel: 2 } },
      { art: "hof_abgabe", npc: "brannoc", label: "Nachmittags zu Brannoc ans Scheunentor" } ],
    lohn: { bond: { brannoc: 2 }, uebung: { atk: 1, will: 1 } }, folge: { hinweis: null, bitte: null } },
  hof_nacht: { id: "hof_nacht", title: "Die Nacht auf dem Hof", giver: "hannes", sofortStart: true,
    where: "Lotfild", goal: "Söldner kamen in der Nacht und nahmen deinen Vater mit.", schritte: [ { art: "hof_tun", label: "Die Nacht" } ], lohn: {}, folge: { hinweis: null, bitte: null } },
  hof_guertel: { id: "hof_guertel", title: "Der Gürtel", giver: "anselm", sofortStart: true,
    where: "Elternzimmer, Haustür, Wohnzimmer, Die Straße, Ratshalle in Unterorten",
    goal: "Sammel, was die Söldner zurückgelassen haben: den Gürtel deines Großvaters, den Schuldbrief an der Tür und das Pachtbuch. Zeig Gürtel und Brief Bruder Anselm an der Straße. Dann zeig Rorik im Dorfrat das Pachtbuch.",
    schritte: [ { art: "hof_tun", label: "Spuren sichern", zaehler: { label: "Spuren gesichert", ziel: 3 } },
      { art: "hof_abgabe", npc: "anselm", label: "Bruder Anselm an der Straße fragen" },
      { art: "hof_abgabe", npc: "rorik", label: "Rorik in der Ratshalle das Pachtbuch zeigen" } ],
    lohn: { bond: { anselm: 2 } }, folge: { hinweis: "Maeras Schenke in Unterorten, danach Aschenstadt: der Schuldturm in der Garnison", bitte: null } }
});

// ---- Zustand ----
function haS() {
  if (!state.hofab || typeof state.hofab !== "object" || Array.isArray(state.hofab)) state.hofab = {};
  const h = state.hofab;
  if (!h.hinweise || typeof h.hinweise !== "object") h.hinweise = {};
  if (!h.steine) h.steine = { runde: 1, liegt: [true, true, true, true, true, true], ausgekippt: 0, gross: false };
  if (!h.eier) h.eier = { offen: [true, true, true, true, true, true], henne: "", schlafplatz: false };
  if (!h.puppe) h.puppe = { tag: 0, punkte: 0, mal: 0 };
  return h;
}
function haHilfeAktiv() { return bitteAktiv("hof_hilfe") || ((bittenState().hof_hilfe || {}).status === "abgeschlossen"); }
function haErledigt() { return HA_FUENF.filter((id) => (bittenState()[id] || {}).status === "abgeschlossen").length; }
function haHinweise() { return Object.keys(haS().hinweise).filter((k) => haS().hinweise[k]).length; }
function haNacht() { return state.phase === "nacht"; }
function haAufHof() { const l = D.LOCATIONS[state.location]; return !!l && HA_HOFORTE.includes(l.region); }
function haWoche() { return !!(state && bittenState().hof_hilfe && !haS().nachtFertig); }  // Hofwoche: ab „Hilfe auf dem Hof“ bis zur Nacht
function haNachtBereit() { const h = haS(); return !!(h.vaterMorgen && !h.nachtFertig); }
function haWerktagNachmittag() { const w = weekday(state.day).id; return state.phase === "nachmittag" && !["mittwend", "aschtag", "sonnrast"].includes(w); }
function haHinweis(k) { const h = haS(); if (!h.hinweise[k]) { h.hinweise[k] = true; log("Du merkst dir etwas."); } }

// ---- Gesprächs-Engine (Präfix hofd:) ----
const HA_DLG = {};
const HA_OPT = [];  // { npc, label, wenn, ziel }
CHOOSE_HOOKS.hofd = (go) => {
  const id = go.slice(5), f = HA_DLG[id]; if (!f || !state) return "";
  const r = f() || {};
  const w = (r.wahl || []).filter(Boolean).map(([label, ziel]) => ({ label, go: ziel === "leave" || ziel === "clear" ? ziel : "hofd:" + ziel }));
  if (state.dialogue) naechsteWahl = w.length ? w : [{ label: "Weiter", go: "leave" }];
  persist();
  return textVars(r.text || "", "eltern");
};
TALK_HOOKS.push((npc, c) => { if (!state || !npc) return; HA_OPT.forEach((o) => { try { if (o.npc === npc.id && o.wenn()) c.push({ label: o.label, go: "hofd:" + o.ziel }); } catch (e) { console.error(e); } }); });
function haOpt(npc, label, wenn, ziel) { HA_OPT.push({ npc, label, wenn, ziel }); }
// Fenster ohne NPC (Szene am Ort) oder mit eigenem Gesicht (Kerrick)
function haOeffne(face, ziel) {
  state.dialogue = { npcId: face.id, node: "start" }; lastTalk = face; state.talkMin = 0;
  const line = CHOOSE_HOOKS.hofd("hofd:" + ziel);
  render(); showFace(lastTalk); showLine(line, talkChoices());
}
function haSzene(titel, ziel, art) { haOeffne({ id: "ha_szene", name: titel, title: D.LOCATIONS[state.location].name, art: art || D.LOCATIONS[state.location].art, text: "" }, ziel); }
function haFertig(id) {
  const b = bittenState()[id]; if (!b || b.status !== "aktiv") return;
  b.schritt = D.BITTEN[id].schritte.length; finishBitte(id, true);
}
// Abschluss einer Hof-Bitte zählt in der Sammelbitte
const _finishBitteHA = finishBitte;
finishBitte = function (id, ok) {
  const r = _finishBitteHA.apply(this, arguments);
  if (ok !== false && HA_FUENF.includes(id) && bitteAktiv("hof_hilfe")) setTimeout(() => { if (state && bitteAktiv("hof_hilfe")) bitteZaehlen("hof_hilfe", 0, 1); }, 1200);
  return r;
};
function haNachtsText(npc) {
  return { hannes: "*Dein Vater hebt den Kopf vom Kissen.* Die Tür war zu. Aus gutem Grund. Komm morgen wieder.",
    ailsa: "Nicht jetzt, mein Schatz. Komm morgen wieder, und klopf lauter.",
    oke: "*Oke dreht sich im Heu um und murmelt was, das wie „morgen“ klingt.* Komm morgen wieder. Ich schlaf." }[npc] || "Komm morgen wieder.";
}

// ---- Übergang: nach den Äpfeln „Hilfe auf dem Hof“ (2,4 s nach dem Abschluss) ----
const _aepfelFertigHA = CHOOSE_HOOKS.aepfel_fertig;
CHOOSE_HOOKS.aepfel_fertig = function (go, npc) {
  const r = _aepfelFertigHA.apply(this, arguments);
  setTimeout(() => { if (state && (bittenState().hof_aepfel || {}).status === "abgeschlossen") giveBitte("hof_hilfe"); }, 2400);
  return r;
};

// =====================================================================
// Hannes · Die Holzpuppe
// =====================================================================
haOpt("hannes", "Brauchst du Hilfe?", () => haHilfeAktiv() && !bittenState().hof_puppe && !haS().nachtFertig, "hp_01");
HA_DLG.hp_01 = () => {
  if (haNacht()) return { text: haNachtsText("hannes") };
  giveBitte("hof_puppe"); state.inventory.push("knueppel"); log("Knüppel erhalten.");
  const ort = { bauernhaus_kueche: "*Dein Vater stellt die Schale ab.*", lotfild_feld: "*Dein Vater lehnt sich auf den Pflug.*", bauernhaus_wohnzimmer: "*Dein Vater legt das Messer weg, mit dem er geschnitzt hat.*" }[state.location] || "";
  return { text: haT(ort, "Hilfe? Ich brauch, dass du dich wehren kannst.", "*Er holt einen Knüppel hinter der Tür hervor und drückt ihn dir in die Hand.*",
    "Den hat Brannoc gemacht. In der Scheune steht eine Puppe aus Stroh. Hau sie um. Einmal reicht für heute.", "Und nimm den Knüppel vorher richtig in die Hand. Nicht im Beutel lassen."),
    wahl: [["Gegen eine Puppe?", "hp_a"], ["Warum soll ich das lernen?", "hp_b"], ["Mach ich.", "hp_c"]] };
};
HA_DLG.hp_a = () => ({ text: "Gegen eine Puppe. Die schlägt nicht zurück, also lernst du erst mal treffen. Zurückschlagen lernst du später. Hoffentlich nicht hier." });
HA_DLG.hp_b = () => ({ text: haT("*Er schaut zur Straße.*", "Weil nicht jeder, der da vorbeikommt, nur vorbeikommt.", "Dein Großvater hat mir das auch beigebracht. Ich hab damals auch gefragt, warum.") });
HA_DLG.hp_c = () => ({ text: "Gut. *Er nickt zur Scheune.* Sie steht hinten, beim Heu." });
haOpt("hannes", "Die Puppe liegt.", () => bitteAktiv("hof_puppe") && bitteSchritt("hof_puppe") >= 2, "hp_04");
HA_DLG.hp_04 = () => {
  if (haNacht()) return { text: haNachtsText("hannes") };
  return { text: haT("*Dein Vater sieht auf den Knüppel und dann auf deine Hände.*", "Blasen? Gut. Die gehen weg. Was du gelernt hast, bleibt."),
    wahl: [["Sie hat nicht zurückgeschlagen.", "hp_04a"], ["Es war leichter als gedacht.", "hp_04b"], ["Kann ich wieder üben?", "hp_04c"]] };
};
HA_DLG.hp_04a = () => { haFertig("hof_puppe"); return { text: "Nein. Darum fängt man mit ihr an. Wer zurückschlägt, sucht man sich nicht aus." }; };
HA_DLG.hp_04b = () => { haFertig("hof_puppe"); return { text: "*Er brummt.* Puppen sind leicht. Menschen ducken sich. Merk dir das." }; };
HA_DLG.hp_04c = () => { haFertig("hof_puppe"); return { text: "Einmal am Tag. Öfter bringt nichts, dann haust du nur noch schief. Die Puppe bleibt stehen." }; };
function haPuppeKlick() {
  const h = haS();
  if (haNacht()) { log("Zu dunkel. Du triffst die Puppe nicht, nur den Pfahl."); render(); return; }
  if (!weaponOf("waffeL") && !weaponOf("schild")) { bitteToast("Erst eine Waffe anlegen"); log("Mit bloßen Händen? Leg erst den Knüppel an."); render(); return; }
  if (h.puppe.tag === state.day) { bitteToast("Für heute genug geübt"); log("Für heute reicht's. Die Arme zittern noch."); render(); return; }
  startCombat("holzpuppe"); render();
}
const _combatVictoryHA = combatVictory;
combatVictory = function (c) {
  if (!c || c.id !== "holzpuppe") return _combatVictoryHA.apply(this, arguments);
  // Eigener Abschluss (ohne Gold/Beute/Totbild): Übung Kraft wie im normalen Kampf, Deckel 20 Punkte, einmal am Tag
  stopTimer();
  const h = haS(); let x = 0;
  if (h.puppe.punkte < 20) { x = combatXp("atk", Math.min(2, 20 - h.puppe.punkte)); h.puppe.punkte += x; }
  h.puppe.tag = state.day; h.puppe.mal += 1;
  state.inCombat = false; state.combat = null;
  advanceMin(D.MONSTER.holzpuppe.minutes);
  if (bitteAktiv("hof_puppe")) { if (bitteSchritt("hof_puppe") < 1) bitteSchrittSetzen("hof_puppe", 1); bitteZaehlen("hof_puppe", 1, 1); }
  endSnap(c, "sieg", "Die Puppe liegt", x ? "Übung: Kraft +" + x : "Keine Übung mehr");
  log("Die Holzpuppe kippt ins Heu.");
  persist(); render(); renderCombatWin(); renderFightHero();
  lastTalk = null;
  showFace({ id: "holzpuppe", name: "Holzpuppe", title: "Umgehauen", art: "locations/lotfild_scheune_innen.jpg" });
  showLine(haT("*Die Puppe kippt nach hinten ins Heu und bleibt liegen. Das Kohlegesicht grinst weiter.*", h.puppe.mal === 1 ? "Deine Hände brennen." : "",
    x ? "" : (h.puppe.punkte >= 20 ? "Mehr lernst du an der Puppe nicht." : "Für heute hast du genug Kampfübung.")), [{ label: "Weiter", go: "clear" }]);
};
const _sysFleeHA = sysFlee;
sysFlee = function () {
  const c = state && state.combat;
  if (!c || c.id !== "holzpuppe" || !state.inCombat) return _sysFleeHA.apply(this, arguments);
  stopTimer(); state.inCombat = false; state.combat = null; advanceMin(10);
  endSnap(c, "flucht", "Du hörst auf", "Zählt nicht als Übung"); renderCombatWin(); renderFightHero();
  log("Du lässt den Knüppel sinken. Die Puppe grinst weiter.");
  persist(); render();
};
const _foeSwingHA = foeSwing;
foeSwing = function (c) { if (c && c.id === "holzpuppe") { combatLine(c, "Die Puppe wackelt."); c.nextFoe = 9999; return; } return _foeSwingHA.apply(this, arguments); };

// =====================================================================
// Oke · Steine vom Feld
// =====================================================================
haOpt("oke", "Brauchst du Hilfe?", () => haHilfeAktiv() && !bittenState().hof_steine && !haS().nachtFertig, "os_01");
HA_DLG.os_01 = () => {
  if (haNacht()) return { text: haNachtsText("oke") };
  if (weekday(state.day).id === "sonnrast") return { text: "Heute? *Oke klopft auf die Bank.* Sonnrast. Heute arbeiten nur die Steine, und die liegen bloß rum. Frag mich morgen." };
  giveBitte("hof_steine"); state.inventory.push("kiepe"); log("Kiepe erhalten.");
  return { text: haT("*Oke reibt sich das Knie.*", "Hilfe? Ich brauch ein neues Knie. Kannst du nicht. Aber du kannst dich bücken.",
    "*Er nimmt die Kiepe vom Rücken und hält sie dir hin.*", "Auf dem Feld liegen Steine. Jedes Jahr neue, keiner weiß, woher. Zwölf Stück, dann bricht dem Pflug die Schar nicht.",
    "Sechs passen rein, dann kippst du sie am Feldrand aus. Aus den Knien heben, nicht aus dem Kreuz."),
    wahl: [["Was ist mit deinem Knie?", "os_a"], ["Woher kommen die Steine?", "os_b"], ["Mach ich.", "os_c"]] };
};
HA_DLG.os_a = () => { haS().okeKnie = true; return { text: haT("Das Knie? *Er lacht kurz.* Das hab ich auf dem Feld deines Großvaters gelassen. Vierzig Jahre Steine.", "Einer davon war so groß wie ein Schaf. Den haben wir liegen lassen. Liegt immer noch da hinten.") }; };
HA_DLG.os_b = () => ({ text: "Der Frost drückt sie hoch. Sagt dein Vater. Ich sag, der Boden will sie loswerden. Kommt aufs Gleiche raus: du bückst dich." });
HA_DLG.os_c = () => ({ text: "Gut. Und wenn einer groß ist, lass ihn liegen. Ich will dich nicht auch noch tragen." });
function haSteinKlick(i) {
  const h = haS(), s = h.steine;
  if (!bitteAktiv("hof_steine") || bitteSchritt("hof_steine") !== 0 || !s.liegt[i] || haVoll()) return;
  s.liegt[i] = false; advanceMin(5);
  log(["Ein Stein, flach wie ein Brot.", "Ein Stein mit einer Kante, an der schon mal eine Schar zerbrochen ist.", "Ein runder Stein, kalt von unten.", "Ein Stein voll Erde. Du klopfst ihn ab.", "Ein Stein, schwerer als er aussieht.", "Ein spitzer Stein. Gut, dass der weg ist."][i]);
  bitteZaehlen("hof_steine", 0, 1);
  if (haVoll()) bitteToast(s.runde === 1 ? "Kiepe voll: am Feldrand auskippen" : "Kiepe voll");
  persist(); render();
}
function haVoll() { return haS().steine.liegt.every((x) => !x); }
function haAuskippen() {
  const h = haS(), s = h.steine; if (!haVoll()) return;
  advanceMin(5);
  if (s.runde === 1) { s.runde = 2; s.liegt = [true, true, true, true, true, true]; log("Du kippst die Kiepe am Feldrand aus. Der Haufen dort ist älter als du."); }
  else if (bitteSchritt("hof_steine") === 1) { s.ausgekippt = 2; bitteSchrittSetzen("hof_steine", 2); log("Die zweite Ladung liegt auf dem Haufen. Das Feld sieht nicht anders aus. Der Pflug wird es merken."); }
  persist(); render();
}
HA_DLG.os_gross = () => ({ text: haT("*Zwischen den Furchen liegt ein Stein, so groß wie ein Schaf. Moos auf der einen Seite, Kratzer von Pflugscharen auf der anderen.*",
  "Oke hat gesagt, du sollst ihn liegen lassen."), wahl: [["Den Stein wegrollen.", "os_gross_a"], ["Liegen lassen.", "os_gross_b"]] });
HA_DLG.os_gross_a = () => { const s = haS().steine; s.gross = true; advanceMin(20); gain("atk", 1);
  return { text: haT("*Du stemmst dich dagegen. Erst nichts, dann ein Ruck. Der Stein rollt zwei Längen bis an den Feldrand und bleibt dort liegen.*", "Darunter ist die Erde hell und voller Würmer. Dein Rücken meldet sich.") }; };
HA_DLG.os_gross_b = () => { haS().steine.grossGesehen = true; return { text: "*Du lässt ihn liegen. Er liegt da seit vierzig Jahren. Ein Jahr mehr macht ihm nichts.*" }; };
haOpt("oke", "Die Steine sind vom Feld.", () => bitteAktiv("hof_steine") && bitteSchritt("hof_steine") >= 2, "os_04");
HA_DLG.os_04 = () => {
  if (haNacht()) return { text: haNachtsText("oke") };
  const s = haS().steine;
  return { text: haT("*Oke nimmt die Kiepe und schaut hinein, als läge noch einer drin.*", "Zwölf? Gut. Der Pflug wird's dir nicht danken, aber dein Vater."),
    wahl: [s.gross ? ["Den großen hab ich auch weggerollt.", "os_04a"] : null, ["Mein Rücken tut weh.", "os_04b"], ["Morgen liegen wieder welche da.", "os_04c"]] };
};
HA_DLG.os_04a = () => { haFertig("hof_steine"); nimmItem("kiepe"); bumpBond("oke", 1, { source: "bitte" });
  return { text: haT("*Oke starrt dich an.*", "Den Schafstein? Den hat dein Großvater nicht bewegt. Und der hat einmal einen Wagen aus dem Graben gehoben.", haS().okeKnie ? "*Er reibt sich das Knie und grinst.* Dann war's das Knie doch wert." : "Na sieh mal an.") }; };
HA_DLG.os_04b = () => { haFertig("hof_steine"); nimmItem("kiepe"); return { text: "Aus den Knien, hab ich gesagt. Morgen weißt du's. Übermorgen machst du's richtig." }; };
HA_DLG.os_04c = () => { haFertig("hof_steine"); nimmItem("kiepe"); return { text: "Liegen wieder welche da. Darum gibt's Bauern. Wenn die Steine aufhören, hören wir auch auf." }; };

// =====================================================================
// Ailsa · Holz für den Herd
// =====================================================================
haOpt("ailsa", "Brauchst du Hilfe?", () => haHilfeAktiv() && !bittenState().hof_herdholz && !haS().nachtFertig, "ah_01");
HA_DLG.ah_01 = () => {
  if (haNacht()) return { text: haNachtsText("ailsa") };
  giveBitte("hof_herdholz");
  return { text: haT("*Deine Mutter wischt sich die Hände an der Schürze ab.*", "Fragst du das, oder hat dein Vater dich geschickt? Egal.",
    "Der Herd frisst mehr als wir alle zusammen. Am Stapel bei der Werkstatt liegt Holz. Bring mir einen Arm voll.",
    "Nimm das gerade. Das krumme raucht."), wahl: [["Warum raucht das krumme?", "ah_a"], ["Immer ich mit dem Holz.", "ah_b"], ["Bin gleich zurück.", "ah_c"]] };
};
HA_DLG.ah_a = () => ({ text: "Weil es noch nass ist. Brannoc legt das gerade nach hinten, damit er's für sich hat. Er meint, ich merk das nicht." });
HA_DLG.ah_b = () => ({ text: "Immer du, ja. Weil du's kannst. Lene trägt das Wasser, Oke die Steine, und ich trag euch alle. Geh." });
HA_DLG.ah_c = () => ({ text: "*Sie lächelt kurz.* Das sagt dein Vater auch immer." });
function haHolzKlick(art) {
  if (!bitteAktiv("hof_herdholz") || bitteSchritt("hof_herdholz") !== 0 || haNacht()) return;
  const h = haS(); h.holz = art; advanceMin(5); bitteSchrittSetzen("hof_herdholz", 1);
  const brannoc = npcHere(D.NPCs.brannoc);
  if (art === "gerade") { if (!brannoc) h.brannocHolz = "offen"; }
  haSzene("Holzstapel", art === "gerade" ? "ah_gerade" : "ah_krumm");
}
HA_DLG.ah_krumm = () => ({ text: "*Du nimmst einen Arm voll vom vorderen Stapel. Krumme Scheite, manche noch grün an der Rinde. Sie stechen dir in die Arme.*" });
HA_DLG.ah_gerade = () => ({ text: haT("*Hinten, unter einer Plane, liegt das gerade Holz. Trocken, gespalten, sauber gestapelt.*",
  npcHere(D.NPCs.brannoc) ? "*Brannoc sieht von der Werkbank auf.* Das ist meins. *Er sieht dich an, dann das Holz.* Für deine Mutter? Na gut. Einmal." : "*Du nimmst einen Arm voll. Irgendwer hat jedes Scheit gleich lang gesägt.*") });
haOpt("ailsa", "Hier ist das Holz.", () => bitteAktiv("hof_herdholz") && bitteSchritt("hof_herdholz") >= 1, "ah_03");
HA_DLG.ah_03 = () => {
  if (haNacht()) return { text: haNachtsText("ailsa") };
  const g = haS().holz === "gerade";
  return { text: g ? "*Deine Mutter hebt ein Scheit hoch und dreht es.* Das gerade. Von hinten unter der Plane? Brannoc wird dich ansehen, als hättest du ihm die Werkbank geklaut." : "*Deine Mutter nimmt das Holz und seufzt.* Das krumme. Dann riecht heute alles nach Rauch. Auch das Brot.",
    wahl: [["Brannoc hat's erlaubt.", g ? "ah_03a" : null], ["Nächstes Mal nehm ich anderes.", "ah_03b"], ["Holz ist Holz.", "ah_03c"]].filter((x) => x[1]) };
};
HA_DLG.ah_03a = () => { haFertig("hof_herdholz"); bumpBond("brannoc", 1, { source: "bitte" }); return { text: "Erlaubt? Brannoc? *Sie lacht, zum ersten Mal heute.* Dann mag er dich. Sag's ihm nicht, sonst hört er auf damit." }; };
HA_DLG.ah_03b = () => { haFertig("hof_herdholz"); return { text: "Mach das. Und jetzt raus aus meiner Küche, bevor ich dir noch was gebe." }; };
HA_DLG.ah_03c = () => { haFertig("hof_herdholz"); return { text: "*Sie legt nach und hustet.* Sag das dem Brot." }; };

// =====================================================================
// Lene · Eier suchen (die fehlende Henne bleibt Warnzeichen: daneben ein fremder Schlafplatz)
// =====================================================================
const HA_NESTER = [
  { name: "Heuballen", x: 18, y: 72, ei: true, text: "*Zwischen zwei Heuballen, in einer Mulde: ein Ei, noch warm.*" },
  { name: "Leiter", x: 34, y: 44, ei: true, text: "*Auf der dritten Sprosse der Leiter liegt ein Ei. Keiner weiß, wie es da hingekommen ist.*" },
  { name: "Heuboden", x: 52, y: 26, ei: true, text: "*Oben auf dem Heuboden, ganz vorn an der Kante: zwei Eier. Eins hat einen Sprung.*" },
  { name: "Okes Kuhle", x: 76, y: 74, ei: true, text: "*In der Kuhle, in der Oke schläft, liegt ein Ei. Die Henne hat es sich warm gemacht, wo es warm ist.*" },
  { name: "Box", x: 89, y: 60, ei: false, text: "*In der leeren Box nur altes Stroh und eine Feder. Kein Ei.*" },
  { name: "Hintere Ecke", x: 64, y: 58, henne: true }
];
haOpt("lene", "Brauchst du Hilfe?", () => haHilfeAktiv() && !bittenState().hof_eier && !haS().nachtFertig, "le_01");
HA_DLG.le_01 = () => {
  giveBitte("hof_eier"); state.inventory.push("eierkorb"); log("Eierkorb erhalten.");
  return { text: haT("Hilfe? Von dir? *Lene grinst.* Na gut.", "*Sie drückt dir einen flachen Korb in die Hand.*",
    "Die Hennen legen in der Scheune, wo sie wollen. Ich krieg die Hälfte nicht, weil ich nicht überall hochkomme. Such alles ab. Sechs Stellen, ich weiß nur nicht, welche.",
    "Und eine Henne fehlt immer noch. Wenn du sie findest, sag's mir."),
    wahl: [["Welche Henne?", "le_a"], ["Warum suchst du nicht selbst?", "le_b"], ["Mach ich.", "le_c"]] };
};
HA_DLG.le_a = () => ({ text: "Die Graue mit dem krummen Zeh. Seit drei Tagen weg. Ich hab keine Federn gefunden. Darum glaub ich nicht an den Fuchs." });
HA_DLG.le_b = () => ({ text: "Weil ich gestern von der Leiter gefallen bin und du nicht. Noch nicht." });
HA_DLG.le_c = () => ({ text: "Und nicht drauftreten. Ein zertretenes Ei riecht man drei Tage." });
function haNestKlick(i) {
  const h = haS(), e = h.eier, n = HA_NESTER[i];
  if (!bitteAktiv("hof_eier") || bitteSchritt("hof_eier") !== 0 || !e.offen[i]) return;
  if (n.henne) { haSzene("Hintere Ecke", "le_henne"); return; }
  e.offen[i] = false; advanceMin(5); log(n.ei ? "Ei in den Korb." : "Hier ist nichts.");
  bitteZaehlen("hof_eier", 0, 1);
  haSzene(n.name, "le_nest:" + i);
}
// Nest-Texte (dynamisch je Index)
HA_NESTER.forEach((n, i) => { HA_DLG["le_nest:" + i] = () => ({ text: n.text || "" }); });
HA_DLG.le_henne = () => ({ text: haT("*In der hinteren Ecke, hinter dem alten Wagenrad, sitzt die graue Henne auf einem Gelege. Sie plustert sich auf und faucht wie eine Katze.*",
  "*Daneben ist das Heu flachgedrückt, lang wie ein Mensch. Eine Brotrinde liegt da und ein abgeschnittener Riemen aus schwarzem Leder. Hier hat einer geschlafen. Nicht Oke, der schläft vorn.*"),
  wahl: [["Die Henne in Ruhe lassen.", "le_henne_a"], ["Unter die Henne greifen.", "le_henne_b"]] });
HA_DLG.le_henne_a = () => { const e = haS().eier; e.offen[5] = false; e.henne = "gelassen"; e.schlafplatz = true; advanceMin(5); bitteZaehlen("hof_eier", 0, 1);
  return { text: "*Du lässt sie sitzen. Sie behält dich im Auge, bis du weg bist. Der Riemen geht dir nicht aus dem Kopf.*" }; };
HA_DLG.le_henne_b = () => { const e = haS().eier; e.offen[5] = false; e.henne = "gegriffen"; e.schlafplatz = true; advanceMin(5); bitteZaehlen("hof_eier", 0, 1);
  state.hero.hp = Math.max(1, state.hero.hp - 1);
  return { text: "*Du greifst unter sie. Sie hackt dir in den Handrücken, zweimal, und es blutet. Drei Eier, warm. Du legst sie in den Korb. Der Riemen liegt immer noch da.*" }; };
haOpt("lene", "Hier sind die Eier.", () => bitteAktiv("hof_eier") && bitteSchritt("hof_eier") >= 1, "le_04");
HA_DLG.le_04 = () => {
  const e = haS().eier;
  return { text: haT("*Lene zählt die Eier, zweimal.*", e.henne === "gegriffen" ? "Mehr als sonst. Und du blutest. Du hast unter die Graue gegriffen, oder?" : "Ganz gut. Für den Anfang.", "Und die Henne?"),
    wahl: [["Sie brütet in der hinteren Ecke.", "le_04a"], ["Erst das Gerücht, dann die Henne.", "le_04b"], e.schlafplatz ? ["Da hat einer im Heu geschlafen.", "le_04c"] : null] };
};
function haEierFertig() { haFertig("hof_eier"); nimmItem("eierkorb"); haS().henneGefunden = true; }
HA_DLG.le_04a = () => { haEierFertig(); return { text: "Sie brütet? Die Graue? *Lene lacht.* Dann war's kein Fuchs und keiner von der Straße. Dann lass ich sie. In drei Wochen haben wir Küken." }; };
HA_DLG.le_04b = () => { haEierFertig(); bumpBond("lene", 1, { source: "bitte" });
  return { text: haT("*Lene beugt sich vor.* Na gut. Das Gerücht: Der Verwalter war gestern in der Schenke in Unterorten. Er hat mit Männern getrunken, die keiner kennt. Er hat bezahlt.",
    "Jetzt du. *Du erzählst von der Henne.* Brütet? Dann lass ich sie.") }; };
HA_DLG.le_04c = () => { haEierFertig(); haHinweis("henne");
  return { text: haT("*Lene hört auf zu zählen.*", "Im Heu? Hinten? *Sie sieht zur Scheune.* Oke schläft vorn. Und ein Riemen aus schwarzem Leder? So was trägt hier keiner.",
    "*Sie stellt den Korb ab.* Dann war's doch einer von der Straße. Sag's deinem Vater. Mir glaubt er so was nicht.") }; };

// =====================================================================
// Brannoc · Das Scheunentor
// =====================================================================
haOpt("brannoc", "Brauchst du Hilfe?", () => haHilfeAktiv() && !bittenState().hof_tor && !haS().nachtFertig, "bt_01");
HA_DLG.bt_01 = () => {
  giveBitte("hof_tor");
  return { text: haT("*Brannoc schaut auf deine Stiefel, dann auf deine Hände.*", "Hilfe. Hm.",
    "Das Scheunentor hängt durch. Ich hab neue Angeln geschmiedet, die liegen in der Kiste unter der Werkbank, drinnen. Zwei Stück.",
    "Bring sie mir nachmittags ans Scheunentor. Dann hältst du das Tor, und ich schlag sie ein. Nicht mittwends, da hab ich mit deinem Vater zu tun. Nicht am Aschtag, da fährt der Karren."),
    wahl: [["Warum hängt das Tor durch?", "bt_a"], ["Warum nachmittags?", "bt_b"], ["Mach ich.", "bt_c"]] };
};
HA_DLG.bt_a = () => ({ text: haT("Weil einer jeden Morgen dranlehnt. *Er zeigt auf die Kerben im Torbalken.* Ich hab mitgezählt. Neben jedem Strich steht ein O.", "Sag ihm nichts. Er braucht das Tor mehr als ich.") });
HA_DLG.bt_b = () => ({ text: "Weil dann die Sonne aufs Tor steht und ich seh, ob es gerade hängt. Morgens lügt das Licht." });
HA_DLG.bt_c = () => ({ text: "Und lass den Rest in der Kiste liegen. Alles in der Kiste hat seinen Platz." });
function haKisteKlick() {
  if (!bitteAktiv("hof_tor") || bitteSchritt("hof_tor") !== 0) return;
  advanceMin(5); bitteZaehlen("hof_tor", 0, 2);
  haSzene("Kiste unter der Werkbank", "bt_kiste");
}
HA_DLG.bt_kiste = () => ({ text: "*In der Kiste liegen Nägel nach Größe sortiert, ein Lappen mit Öl und zwei Torangeln, frisch geschmiedet, noch schwarz vom Feuer. Du nimmst die Angeln. Sie sind schwerer als sie aussehen.*" });
haOpt("brannoc", "Hier sind die Angeln.", () => bitteAktiv("hof_tor") && bitteSchritt("hof_tor") >= 1, "bt_03");
HA_DLG.bt_03 = () => {
  if (!(state.location === "lotfild_scheune" && haWerktagNachmittag())) return { text: "Nicht hier. Nachmittags, am Scheunentor. Sonst seh ich nicht, ob's gerade hängt." };
  advanceMin(30);
  return { text: haT("*Brannoc nimmt die Angeln und nickt zum Tor.* Halten. Mit beiden Händen. Nicht mit dem Kopf.",
    "*Du stemmst das Tor hoch. Es ist schwer wie ein Ochse. Brannoc schlägt die Angeln ein, sechs Schläge je Stück. Dann lässt du los. Das Tor schwingt und bleibt gerade.*",
    "Hält. *Er fährt mit dem Daumen über die Kerben im Balken.* Bis einer wieder dranlehnt."),
    wahl: [["Wer lehnt sich dran?", "bt_03a"], ["Gute Arbeit.", "bt_03b"]] };
};
HA_DLG.bt_03a = () => { haFertig("hof_tor"); return { text: haT("*Brannoc tippt auf ein O im Holz.*", "Oke. Jeden Morgen, bevor er aufs Feld geht. Er steht da und schaut zur Straße. Seit dein Großvater tot ist.", "Das Tor hält ihn, und er hält das Tor. Lass ihn.") }; };
HA_DLG.bt_03b = () => { haFertig("hof_tor"); return { text: "*Brannoc sieht dir zum ersten Mal ins Gesicht. Kurz.* Hm. Deine auch." }; };
// Brannoc merkt das gerade Holz (einmal, wenn er nicht dabei war)
const _talkHA = talk;
talk = function (id) {
  const r = _talkHA.apply(this, arguments);
  if (!state || !state.dialogue || state.dialogue.npcId !== id) return r;
  const h = haS(); let extra = "";
  if (id === "brannoc" && h.brannocHolz === "offen") { h.brannocHolz = "gesagt"; extra = "*Brannoc sieht zum Holzstapel.* Hinten fehlt was. Das gerade. Deine Mutter, oder? *Er seufzt.* Für sie ist es in Ordnung."; }
  if (extra) { const l = document.getElementById("talk-line"); showLine((l ? l.textContent + "\n" : "") + textVars(extra, "eltern"), talkChoices()); }
  return r;
};

// =====================================================================
// Warnzeichen der Hofwoche (Schuldmodul)
// =====================================================================
haOpt("ailsa", "Was will der Verwalter?", () => haWoche() && !haNacht() && !haS().hinweise.verwalter, "w_verwalter");
HA_DLG.w_verwalter = () => { haHinweis("verwalter");
  return { text: haT("*Deine Mutter knetet weiter, aber langsamer.*", "Er war dreimal da diese Woche. Er bleibt auf dem Pferd, schaut sich den Hof an und reitet wieder.",
    "Wer nur schauen will, steigt ab und trinkt was. Wer zählt, bleibt oben.", "Dein Vater sagt, die Pacht ist bezahlt. Ich glaub ihm. Ich weiß nur nicht, ob der Verwalter ihm glaubt.") }; };
haOpt("oke", "Erzähl mir vom Großvater.", () => haWoche() && !haNacht() && !haS().hinweise.oke, "w_oke");
HA_DLG.w_oke = () => { haHinweis("oke");
  return { text: haT("*Oke setzt sich auf den nächsten Stein.*", "Dein Großvater war bei der Garde, bevor er Bauer wurde. In der Stadt. Er hat nie davon geredet.",
    "Er kam zurück und fasste den Pflug an, als hätte er Schuld daran.", "Jeden Herbst ging er allein zum Knochenfeld. Mähen, hat er gesagt. Da wächst nichts, was man mähen kann.",
    "*Er sieht zur Straße.* Vor ein paar Tagen hat einer am Zaun nach ihm gefragt. Nach dem Namen. Ich hab gesagt, der ist tot. Er hat genickt, als wüsste er das schon.") }; };
haOpt("anselm", "Ihr schaut oft zum Hof herüber.", () => haWoche() && !haS().hinweise.anselm, "w_anselm");
HA_DLG.w_anselm = () => { haHinweis("anselm");
  return { text: haT("*Bruder Anselm legt die Hand an die Glocke ohne Klöppel.*", "Ich schaue auf alles, was an der Straße liegt. Euer Hof liegt an der Straße.",
    "*Er schweigt einen Moment.* Vorgestern kamen Reiter vorbei. Keine Wappen, gute Pferde. Sie fragten nach dem Hof des alten Gardisten.",
    "Ich hab gesagt, hier wohnen Bauern. Sag deinem Vater, er soll die Tür nachts verriegeln. Und dass ich für euch bete. Das Erste hilft mehr.") }; };
haOpt("hannes", "Vater, da stimmt was nicht.", () => haWoche() && !haNacht() && !haS().gewarnt && haHinweise() >= 2, "w_vater");
HA_DLG.w_vater = () => {
  const h = haS(), z = [];
  if (h.hinweise.verwalter) z.push("der Verwalter, der nicht absteigt");
  if (h.hinweise.henne) z.push("der Schlafplatz im Heu");
  if (h.hinweise.anselm) z.push("die Reiter an der Straße");
  if (h.hinweise.oke) z.push("der Fremde, der nach Großvater gefragt hat");
  h.gewarnt = true;
  return { text: haT("*Du erzählst es ihm: " + z.join(", ") + ".*", "*Dein Vater hört zu, ohne dich zu unterbrechen. Dann legt er die Hand an den Hals, wo der Schlüssel hängt.*",
    "Die Pacht ist bezahlt. Jede Münze. Es steht im Buch.", "*Er sieht lange zur Straße.* Ich verriegel heute die Tür. Und deine Mutter schläft, bis das vorbei ist, bei Brannoc in der Werkstatt. Sag ihr nichts, ich sag's ihr.") };
};

// =====================================================================
// HB-10 · „Morgen früh …“ (Auslöser der Nacht)
// =====================================================================
haOpt("hannes", "Ich hab allen geholfen.", () => !haS().vaterMorgen && ((bittenState().hof_hilfe || {}).status === "abgeschlossen" || (bitteAktiv("hof_hilfe") && bitteSchritt("hof_hilfe") >= 1)), "hb10");
haOpt("hannes", "Ich hab fast allen geholfen.", () => !haS().vaterMorgen && bitteAktiv("hof_hilfe") && bitteSchritt("hof_hilfe") === 0 && haErledigt() >= 4, "hb10");
HA_DLG.hb10 = () => {
  if (haNacht()) return { text: haNachtsText("hannes") };
  if (bitteAktiv("hof_hilfe")) { haS().schwelle = haErledigt(); haFertig("hof_hilfe"); }
  else if (haS().schwelle === undefined) haS().schwelle = haErledigt();
  const ort = { lotfild_feld: "*Dein Vater lässt den Pflug stehen.*", bauernhaus_kueche: "*Dein Vater schiebt die Schale weg.*", bauernhaus_wohnzimmer: "*Dein Vater klappt das Messer zu.*" }[state.location] || "";
  return { text: haT(ort, "Hab ich gehört. Oke redet, deine Mutter redet, sogar Brannoc hat was gesagt. Das kommt selten vor.",
    "*Er sieht dich an, länger als sonst.*", "Morgen früh kommst du zu mir, bevor die anderen wach sind. Dann reden wir. Nicht über Steine."),
    wahl: [["Worüber dann?", "hb10_a"], ["Ich komme.", "hb10_b"]] };
};
HA_DLG.hb10_a = () => { haS().vaterMorgen = true; return { text: "Über deinen Großvater. Und darüber, was in der Kiste liegt. *Er legt die Hand auf den Schlüssel am Hals.* Morgen." }; };
HA_DLG.hb10_b = () => { haS().vaterMorgen = true; return { text: "*Er nickt.* Gut. Und schlaf heute in deinem Zimmer, nicht in der Scheune." }; };

// =====================================================================
// Die Nacht
// =====================================================================
// Uhr: Ist die Nacht fällig und man ist auf dem Hof, hält jede Zeitspanne (Rasten, Wege) um 23:00 an.
const _advanceMinHA = advanceMin;
advanceMin = function (m) {
  if (state && haNachtBereit() && haAufHof()) {
    bindClock(state);
    const bis = state.phase === "nacht" ? 0 : ((1380 - state.min) % 1440 + 1440) % 1440;
    m = Math.min(Math.max(0, Math.round(m || 0)), bis);
  }
  return _advanceMinHA.call(this, m);
};
let haNachtTimer = null;
function haNachtStufe() { const h = haS(); return h.gewarnt ? "C" : haHinweise() >= 2 ? "B" : "A"; }
function haNachtPruefen() {
  if (!state || haNachtTimer) return;
  const h = haS();
  if (!haNachtBereit() || state.narrator || state.inCombat || state.dialogue || state.trading || state.combatEnd) return;
  if (h.nachtLaeuft) { haNachtTimer = setTimeout(() => { haNachtTimer = null; if (state && haNachtBereit() && !state.dialogue && !state.narrator) { state.location = "bauernhaus_elternzimmer"; haOeffne(HA_KERRICK, "n_kerrick"); } }, 30); return; }
  if (state.phase !== "nacht" || !haAufHof()) return;
  haNachtTimer = setTimeout(() => { haNachtTimer = null; if (state && haNachtBereit() && state.phase === "nacht" && haAufHof() && !state.dialogue && !state.narrator && !state.inCombat) haNachtStart(); }, 30);
}
function haNachtStart() {
  const h = haS(); if (h.nachtFertig) return;
  h.nachtLaeuft = true; h.stufe = haNachtStufe(); h.okeTot = h.stufe === "A"; h.ailsaVerletzt = h.stufe !== "C";
  state.narrator = { id: "ha_nacht1", title: "Die Nacht", art: HA_NACHT_ART,
    text: haT("Das Haus schläft. Im Kamin glimmt noch Glut.", "Dann bellen die Hunde und hören mitten im Bellen auf.", "Draußen Hufe, viele. Fackeln am Gatter.",
      h.gewarnt ? "Die Haustür ist verriegelt. Sie halten sie drei Schläge lang aus. Beim vierten bricht das Holz." : "Jemand tritt die Haustür ein, bevor einer sie öffnen kann.",
      "Oben schreit dein Vater etwas. Du rennst die Treppe hoch.") };
  persist(); render();
}
HA_DLG.n_kerrick = () => {
  const h = haS();
  return { text: haT("*Im Elternzimmer stehen fünf Männer mit Fackeln und Schwertern. Keine Wappen. Der Verwalter steht in der Tür und sieht auf seine Stiefel.*",
    "*Zwei Söldner drücken deinen Vater auf den Boden.*", h.ailsaVerletzt ? "*Deine Mutter steht an der Wand, eine Hand vor dem Mund.*" : "*Das Bett deiner Mutter ist leer. Dein Vater hat sie fortgeschickt.*",
    "*Ein Mann mit einer Narbe über dem Mund hält ein Papier ins Licht. Unten ein rotes Siegel.*",
    "Hannes von Lotfild. Schuldbrief vom Zahlhaus in Aschenstadt, gestempelt und gesiegelt. Du zahlst nicht, also zahlst du anders.",
    "*Er nickt zur Kiste.* Aufmachen.", "*Einer reißt deinem Vater den Schlüssel vom Hals. Ein anderer hebelt mit der Axt die Dielen auf.*",
    "*Der Mann mit der Narbe dreht sich zu dir um.* Und du bleibst, wo du bist."),
    wahl: [["Dich wehren.", "n_wehren"], ["Dich ducken.", "n_ducken"], ["Verhandeln.", "n_verhandeln"]] };
};
HA_DLG.n_wehren = () => {
  const h = haS(); h.wahl = "wehren"; state.flags.narbe = true; state.flags.kerrick_kennt = true;
  state.hero.hp = Math.max(1, Math.round(maxHp() * 0.25));
  return { text: haT("*Du springst den Ersten an, der deinen Vater hält. Er fällt gegen die Kiste. Der Zweite schlägt dir den Schwertknauf ins Gesicht.*",
    "*Du liegst auf den Dielen. Blut im Mund. Über dir das Gesicht mit der Narbe.*", "Mut. *Er wischt seinen Handschuh an deinem Hemd ab.* Den merk ich mir. Dich auch.",
    "*Er tritt zu. Danach ist es dunkel.*"), wahl: [["Weiter", "n_ende"]] };
};
HA_DLG.n_ducken = () => {
  const h = haS(); h.wahl = "ducken"; state.flags.hof_zeuge = true; state.flags.dorian_name = true; state.flags.zahlhaus_siegel = true;
  return { text: haT("*Du drückst dich an die Wand und rührst dich nicht. Keiner schaut dich mehr an.*",
    "*Die Kiste ist fast leer. Ein breiter alter Gürtel, ein zerlesenes Soldbuch. Der Mann mit der Narbe hebt den Gürtel hoch und dreht die Schnalle ins Licht. Eine Krone.*",
    "Das ist alles? *Er steckt das Soldbuch ein und wirft den Gürtel in die Dielen zurück.* Dorian wird nicht froh sein.",
    "*Du siehst das Siegel auf dem Brief jetzt genau: eine Waage über einem Turm. Das Zahlhaus.*", "*Sie ziehen deinen Vater hoch. Er sieht dich an. Er sagt nichts.*"),
    wahl: [["Weiter", "n_scheune"]] };
};
HA_DLG.n_verhandeln = () => {
  const h = haS(); h.wahl = "verhandeln"; h.schuld = 80; state.flags.schuld_eigen = true;
  return { text: haT("Wie viel? *Deine Stimme zittert. Der Mann mit der Narbe hebt eine Braue.*",
    "Achtzig Gold, Zins eingerechnet. Hast du achtzig Gold?", "*Du hast keine achtzig Gold. Er lacht nicht. Er nimmt eine Feder vom Gürtel und schreibt etwas unter das Siegel.*",
    "Dann stehst du jetzt auch drin. Zweiter Schuldner. Wenn er stirbt, zahlst du. *Er bläst über die Tinte.* Kerrick Dahl, falls du fragst, wer dich eingetragen hat.",
    "*Er steckt das Soldbuch aus der Kiste ein. Dein Vater wird trotzdem hochgezogen.* Verhandeln heißt nicht, dass du was kriegst."),
    wahl: [["Weiter", "n_scheune"]] };
};
HA_DLG.n_scheune = () => {
  const h = haS();
  return { text: haT("*Draußen brennt die Scheune. Einer hat die Fackel ins Heu geworfen, einfach so.*",
    "*Oke steht im Scheunentor, mit der Mistgabel, und schreit, dass keiner reingeht. Das Tor, das Brannoc gestern gerichtet hat.*",
    h.okeTot ? "*Ein Söldner reitet ihn um. Oke steht nicht wieder auf. Das Tor brennt über ihm.*" : "*Ein Söldner schlägt ihn mit dem Schwert flach über den Kopf. Oke fällt. Brannoc zieht ihn aus dem Feuer, bevor das Tor einstürzt.*",
    h.ailsaVerletzt ? "*Deine Mutter läuft hinter dem Pferd her, an das sie deinen Vater gebunden haben. Einer stößt sie weg. Sie fällt auf die Steine am Brunnen.*" : "*Deine Mutter kommt aus der Werkstatt gerannt, als die Pferde schon am Gatter sind. Brannoc hält sie fest.*",
    "*Dann sind sie weg. Nur noch das Feuer und das Vieh, das schreit.*"),
    wahl: [["Weiter", "n_ende"]] };
};
HA_DLG.n_ende = () => {
  const h = haS();
  h.nachtFertig = true; h.nachtLaeuft = false; h.nachtTag = state.day;
  state.talkMin = 0; state.dialogue = null; lastTalk = null;
  advanceMin(bisMorgenMin());
  state.location = h.wahl === "wehren" ? "lotfild_strasse" : "lotfild_bauernhaus";
  if (h.wahl === "ducken") { bumpBond("ailsa", -3, { source: "nacht" }); bumpBond("lene", -3, { source: "nacht" }); }
  if (h.wahl === "wehren") { bumpBond("ailsa", 2, { source: "quest_story" }); bumpBond("lene", 2, { source: "quest_story" }); }
  // Abschlusskarte „Die Nacht“
  giveBitte("hof_nacht"); haFertig("hof_nacht");
  haNachherAnwenden();
  state.narrator = { id: "ha_morgen", title: "Der Morgen danach", text: haMorgenText() };
  log("Die Söldner haben deinen Vater mitgenommen.");
  persist(); render();
  return "";
};
function haMorgenText() {
  const h = haS();
  return haT(h.wahl === "wehren" ? "Du wachst an der Straße auf, im nassen Gras. Bruder Anselm kniet neben dir und wischt dir das Blut aus dem Gesicht. Er sagt, er hat dich aus dem Haus getragen, als das Feuer übergriff." : "Der Morgen ist grau. Es riecht nach nassem Rauch.",
    "Die Scheune ist eingestürzt. Das Elternzimmer ist aufgerissen, die Dielen liegen im Flur.",
    h.okeTot ? "Oke ist tot. Er liegt unter einer Decke vor dem verbrannten Tor. Brannoc hebt am Feldrand ein Grab aus." : "Oke lebt. Er liegt in der Stube auf der Bank, den Kopf verbunden, und redet nicht.",
    h.ailsaVerletzt ? "Deine Mutter hat sich den Arm aufgeschlagen. Sie räumt trotzdem." : "Deine Mutter ist unverletzt. Sie räumt und sagt kein Wort.",
    "Dein Vater ist fort. An die Haustür haben sie ein Papier genagelt.",
    h.wahl === "ducken" ? "Lene ist früh gekommen. Sie hat gehört, dass du nur dagestanden hast. Sie sagt es nicht. Sie sieht dich nur an." : "",
    h.wahl === "verhandeln" ? "Auf dem Papier steht jetzt auch dein Name." : "");
}
// Erzählrolle schließen → nächster Schritt
(() => {
  const btn = document.getElementById("narr-close"); if (!btn) return;
  const basis = btn.onclick;
  btn.onclick = function () {
    const id = state && state.narrator && state.narrator.id;
    const r = basis && basis.apply(this, arguments);
    if (id === "ha_nacht1" && state) { state.location = "bauernhaus_elternzimmer"; haOeffne(HA_KERRICK, "n_kerrick"); }
    if (id === "ha_morgen" && state) setTimeout(() => { if (state && !bittenState().hof_guertel) { giveBitte("hof_guertel"); render(); } }, 400);
    return r;
  };
})();

// =====================================================================
// Nach der Nacht: zerstörter Hof (Daten-Tausch mit Originalen; Neues Spiel/Laden stellt zurück)
// =====================================================================
const HA_ORIG = { npcs: {}, locs: {} };
["hannes", "ailsa", "lene", "oke", "brannoc", "anselm"].forEach((id) => { const n = D.NPCs[id]; HA_ORIG.npcs[id] = JSON.parse(JSON.stringify({ schedule: n.schedule || null, slotTalk: n.slotTalk || null, ortTalk: n.ortTalk || null, talk: n.talk, text: n.text, lines: n.lines })); });
["lotfild_scheune", "lotfild_scheune_innen", "bauernhaus_elternzimmer", "lotfild_bauernhaus", "lotfild_feld", "bauernhaus_wohnzimmer"].forEach((id) => { HA_ORIG.locs[id] = D.LOCATIONS[id].blurb; });
function haZurueck() {
  Object.entries(HA_ORIG.npcs).forEach(([id, o]) => { const n = D.NPCs[id], c = JSON.parse(JSON.stringify(o));
    ["schedule", "slotTalk", "ortTalk"].forEach((k) => { if (c[k]) n[k] = c[k]; else delete n[k]; }); n.talk = c.talk; n.text = c.text; n.lines = c.lines; });
  Object.entries(HA_ORIG.locs).forEach(([id, b]) => { D.LOCATIONS[id].blurb = b; });
}
const HA_LEER = { morgen: null, vormittag: null, mittag: null, nachmittag: null, abend: null, nacht: null };
function haNachherAnwenden() {
  if (!state) return;
  haZurueck();
  const h = haS(); if (!h.nachtFertig) return;
  const N = D.NPCs, L = D.LOCATIONS, alle = (o) => ({ default: Object.assign({}, HA_LEER, o) });
  N.hannes.schedule = alle({}); delete N.hannes.ortTalk; delete N.hannes.slotTalk;
  if (h.okeTot) { N.oke.schedule = alle({}); delete N.oke.slotTalk; }
  else { N.oke.schedule = alle({ morgen: "bauernhaus_wohnzimmer", vormittag: "bauernhaus_wohnzimmer", mittag: "bauernhaus_wohnzimmer", nachmittag: "bauernhaus_wohnzimmer", abend: "bauernhaus_wohnzimmer", nacht: "bauernhaus_wohnzimmer" });
    N.oke.text = "Oke liegt auf der Bank in der Stube, den Kopf in Leinen gewickelt. Ein Auge ist zugeschwollen.";
    N.oke.slotTalk = { morgen: "Das Tor hat gehalten. Bis es gebrannt hat. *Er dreht den Kopf weg.*", vormittag: "Ich hab sie gesehen. Einer hatte einen Riemen aus schwarzem Leder am Arm. Der war schon mal hier.",
      mittag: "Deine Mutter füttert mich wie ein Kind. Sag ihr, ich kann das allein. Sag's ihr nicht.", nachmittag: "Dein Großvater hat gesagt, irgendwann kommt einer und holt es zurück. Ich hab gedacht, er meint den Tod.",
      abend: "Geh nach Aschenstadt. Ich hätte es an deiner Stelle auch getan. Vor vierzig Jahren.", nacht: "*Oke schläft. Er atmet schwer.*" }; }
  N.ailsa.schedule = alle({ morgen: "bauernhaus_kueche", vormittag: "lotfild_scheune", mittag: "bauernhaus_kueche", nachmittag: "lotfild_bauernhaus", abend: "bauernhaus_wohnzimmer", nacht: "bauernhaus_elternzimmer" });
  N.ailsa.text = h.ailsaVerletzt ? "Deine Mutter, den linken Arm in einer Schlinge. Sie arbeitet mit dem rechten, schneller als vorher." : "Deine Mutter. Sie hat seit der Nacht nicht geweint. Sie hat auch nicht geschlafen.";
  N.ailsa.slotTalk = { morgen: "Iss. Du brauchst Kraft für den Weg. Ich weiß, dass du gehst. Ich seh's dir an.", vormittag: h.okeTot ? "Wir räumen. Oke hätte das nicht liegen lassen. *Sie wirft ein verkohltes Brett auf den Haufen.*" : "Wir räumen. Was noch brennt, kommt auf den Haufen. Was noch gut ist, auch.",
    mittag: "Lene bleibt erst mal hier. Brannoc auch. Wir halten den Hof. Du holst deinen Vater.", nachmittag: h.wahl === "ducken" ? "Du hast nichts getan. Ich weiß. Dann wärst du jetzt tot. *Sie sieht dich nicht an.* Ich weiß das alles." : "Der Verwalter ist heute vorbeigeritten. Er ist nicht stehengeblieben.",
    abend: "Das Pachtbuch. Dein Vater hat jede Münze eingetragen. Zeig es Rorik. Die Ratsleute glauben Papier mehr als uns.", nacht: "Ich schlaf nicht. Geh du schlafen." };
  N.lene.schedule = alle({ morgen: "lotfild_brunnen", vormittag: "lotfild_scheune", mittag: "bauernhaus_kueche", nachmittag: "lotfild_apfelbaeume", abend: "lotfild_brunnen" });
  N.lene.slotTalk = { morgen: "Ich bin gerannt, als ich den Rauch gesehen hab. Da war schon alles vorbei.", vormittag: "Die Graue lebt. Sie saß im Wagenrad, als alles brannte. Hennen sind schlauer als wir.",
    mittag: h.wahl === "ducken" ? "Du hast nur dagestanden, sagt Brannoc. *Sie zuckt mit den Schultern.* Vielleicht war das das Klügste. Ich weiß es nicht." : "Deine Mutter sagt, du gehst nach Aschenstadt. Nimm Brot mit. Und frag in den Gassen, nicht auf dem Markt.",
    nachmittag: "In der Stadt gibt's ein Haus, die Gütigen Hände. Die helfen Leuten, die alles verloren haben. Sagt man. Vielleicht geh ich da auch mal hin.",
    abend: "Auf dem Heimweg komm ich an drei Höfen vorbei. Keiner redet mehr mit mir. Die haben Angst, dass es ansteckt." };
  N.brannoc.schedule = { default: Object.assign({}, HA_LEER, { morgen: "lotfild_scheune", vormittag: "lotfild_scheune", mittag: "lotfild_werkstatt", nachmittag: "lotfild_scheune", abend: "lotfild_werkstatt" }), sonnrast: Object.assign({}, HA_LEER) };
  N.brannoc.slotTalk = { morgen: "Die Balken sind hin. Die Angeln liegen noch in der Asche. Gutes Eisen brennt nicht.", vormittag: h.okeTot ? "Ich hab das Grab gemacht. Am Feldrand, beim Steinhaufen. Da stand er gern." : "Ich hab Oke aus dem Feuer gezogen. Er hat mich angebrüllt dafür.",
    mittag: "Ich bleib. Deine Mutter kann die Scheune nicht allein wieder aufbauen. Ich auch nicht, aber zu zweit dauert's nur länger.", nachmittag: "Wenn du gehst, nimm den Knüppel mit. Ich hab ihn gemacht. Er hält mehr aus als du.",
    abend: "Ich putz das Werkzeug. Was soll ich sonst tun." };
  N.anselm.talk = { start: h.wahl === "wehren" ? "Du lebst. Gut. Ich hab dich aus dem Rauch gezogen, mehr konnte ich nicht. *Er sieht zum Hof.* Der Tempel hat mich hergeschickt, damit einer zuhört. Heute hör ich zu." : "Ich hab das Feuer von hier gesehen. Ich bin gerannt, aber barfuß ist man langsam. *Er senkt den Kopf.* Wenn du etwas lesen musst, ich kann lesen." };
  L.lotfild_scheune.blurb = "Vom Tor stehen nur noch die Pfosten, schwarz und nass. Das Dach ist eingebrochen. Es riecht nach verbranntem Heu.";
  L.lotfild_scheune_innen.blurb = "Asche bis zu den Knöcheln. Die Balken liegen kreuz und quer. Von der Holzpuppe ist nur der Pfahl übrig.";
  L.bauernhaus_elternzimmer.blurb = "Die Dielen sind aufgerissen, die Kiste liegt aufgebrochen daneben. Das Bett ist umgeworfen. Keiner hat es wieder hingestellt.";
  L.lotfild_bauernhaus.blurb = "Die Haustür hängt schief in den Angeln. Daneben ist ein Papier mit einem Nagel ins Holz geschlagen. Über dem Hof liegt Rauch.";
  L.bauernhaus_wohnzimmer.blurb = (h.okeTot ? "" : "Auf der Bank liegt Oke, den Kopf verbunden. ") + (hatItem("quest_pachtbuch") || (bittenState().hof_guertel || {}).status === "abgeschlossen" ? "Der Nagel am Kamin ist leer." : "Am Kamin hängt das Pachtbuch am Nagel, Ruß auf dem Einband.");
  L.lotfild_feld.blurb = h.okeTot ? "Das Korn steht, als wäre nichts gewesen. Am Feldrand, beim Steinhaufen, ist frische Erde aufgeworfen. Ein Brett steckt darin, mit einem O." : HA_ORIG.locs.lotfild_feld;
}
// Laden / Neues Spiel: Zustand normalisieren, Hof-Zustand anwenden
const _loadHA = load;
load = function () {
  const r = _loadHA.apply(this, arguments);
  if (r !== false && state) {
    haS();
    if ((bittenState().hof_aepfel || {}).status === "abgeschlossen" && !bittenState().hof_hilfe) { bittenState().hof_hilfe = { status: "aktiv", schritt: 0, tag: state.day }; }
    haNachherAnwenden();
  }
  return r;
};
const _newGameHA = newGame;
newGame = function () { haZurueck(); const r = _newGameHA.apply(this, arguments); if (state) { haS(); persist(); } return r; };

// =====================================================================
// Bitte „Der Gürtel“ (Quest 2 im Konzept)
// =====================================================================
const HA_SPUREN = [
  { key: "guertel", ort: "bauernhaus_elternzimmer", item: "quest_gardeguertel", label: "Gürtel in den Dielen", bild: "ui/siegelband.jpg", x: 46, y: 76,
    text: "*Zwischen den aufgerissenen Dielen liegt der Gürtel. Breites Leder, an einer Seite angekohlt. Die Schnalle zeigt eine Krone. Du hast ihn nie gesehen. Dein Vater schon.*" },
  { key: "brief", ort: "lotfild_bauernhaus", item: "quest_schuldbrief", label: "Papier an der Tür", bild: "ui/schriftrolle.jpg", x: 54, y: 58,
    text: "*Du ziehst den Nagel aus der Tür. Eine Abschrift des Schuldbriefs. Viele Zahlen, ein Name, unten ein rotes Siegel.*" },
  { key: "pacht", ort: "bauernhaus_wohnzimmer", item: "quest_pachtbuch", label: "Pachtbuch vom Nagel", bild: "ui/schriftrolle.jpg", x: 30, y: 46,
    text: "*Du nimmst das Pachtbuch vom Nagel. Die letzte Seite in der Schrift deines Vaters: Pacht bezahlt. Datum. Sein Zeichen.*" }
];
function haSpurKlick(i) {
  const s = HA_SPUREN[i], h = haS(); h.spuren = h.spuren || {};
  if (!bitteAktiv("hof_guertel") || h.spuren[s.key]) return;
  h.spuren[s.key] = true; state.inventory.push(s.item); advanceMin(5); log(D.ITEMS[s.item].name + " eingesteckt.");
  bitteZaehlen("hof_guertel", 0, 1); haNachherAnwenden();
  haSzene(s.label, "g_spur:" + i);
}
HA_SPUREN.forEach((s, i) => { HA_DLG["g_spur:" + i] = () => ({ text: s.text }); });
haOpt("anselm", "Könnt Ihr das lesen?", () => bitteAktiv("hof_guertel") && bitteSchritt("hof_guertel") === 1, "g_anselm");
HA_DLG.g_anselm = () => {
  const h = haS(); bitteSchrittSetzen("hof_guertel", 2);
  return { text: haT("*Bruder Anselm nimmt den Brief und hält ihn schräg ins Licht.*", "Ein Schuldbrief vom Zahlhaus. Das Siegel ist echt, Waage über Turm. Hundertvierzig Gold auf Hannes von Lotfild, fällig seit einem Jahr.",
    h.wahl === "verhandeln" ? "*Er tippt auf die frische Tinte.* Und hier steht dein Name. Zweiter Schuldner, achtzig Gold. Das ist keine Kleinigkeit." : "",
    "*Dann sieht er den Gürtel. Er wird still.*", "Das ist eine Schnalle der Leibgarde. Die Krone mit drei Zacken. Die tragen nur die, die den Fürsten selbst bewachen. Oder bewacht haben.",
    "Schuldner vom Zahlhaus bringen sie in den Schuldturm. Der steht in der Garnison in Aschenstadt.",
    h.wahl === "ducken" ? "Du sagst, er hat Dorian gesagt? *Er schweigt.* Den Namen sag in der Stadt nicht laut." : "",
    "*Er gibt dir den Brief zurück.* Aber ob die Schuld echt ist, weiß nur einer, der das Pachtbuch lesen kann und es auch darf. Geh zu Rorik in den Dorfrat."),
    wahl: [["Warum sollte der Brief falsch sein?", "g_anselm_a"], ["Ich gehe zu Rorik.", "g_anselm_b"]] };
};
HA_DLG.g_anselm_a = () => ({ text: "Weil dein Vater keine Schulden hatte. Ich hab ihn jede Woche gesehen. Ein Mann mit Schulden schaut auf die Straße. Dein Vater hat aufs Feld geschaut." });
HA_DLG.g_anselm_b = () => ({ text: "Die Ratshalle ist in Unterorten. Rorik redet langsam. Lass ihn. Was er langsam sagt, gilt." });
haOpt("rorik", "Das Pachtbuch von Lotfild.", () => bitteAktiv("hof_guertel") && bitteSchritt("hof_guertel") === 2 && hatItem("quest_pachtbuch"), "g_rorik");
HA_DLG.g_rorik = () => ({ text: haT("*Rorik nimmt das Pachtbuch, schlägt die letzte Seite auf und legt den Schuldbrief daneben. Er liest beides zweimal. Selene sieht ihm über die Schulter.*",
  "Lotfild hat bezahlt. Jedes Jahr, bis zur letzten Ernte. Der Verwalter hat es gegengezeichnet, hier.",
  "*Er tippt auf das Siegel.* Und das hier ist ein Stempel vom Zahlhaus. Echt. Auf einer Schuld, die es nicht gibt.", "Eine Lüge mit einem echten Stempel. So was macht keiner aus Versehen.",
  "*Er schiebt dir das Buch zurück.* Der Rat kann darüber reden. Das dauert. Wenn du schneller sein willst, musst du in die Stadt. Frag in Maeras Schenke nach den Söldnern, die da Wein bezahlt haben. Dann zur Garnison."),
  wahl: [["Dann gehe ich in die Stadt.", "g_rorik_a"], ["Der Rat soll reden. Ich gehe trotzdem.", "g_rorik_b"]] });
HA_DLG.g_rorik_a = () => { haGuertelFertig(); return { text: "Dann geh über die Kreuzung und den Nebelpfad. Und zeig das Buch dort keinem, der ein Siegel trägt." }; };
HA_DLG.g_rorik_b = () => { haGuertelFertig(); bumpBond("rorik", 2, { source: "bitte" }); return { text: "*Rorik nickt langsam.* Gut. Ich schreib es auf. Was aufgeschrieben ist, kann man später nicht mehr wegreden." }; };
function haGuertelFertig() { const h = haS(); h.spurStadt = true; state.flags.spur_aschenstadt = true; haFertig("hof_guertel"); log("Neue Spur: Maeras Schenke in Unterorten, dann der Schuldturm in der Garnison von Aschenstadt."); }
haOpt("ailsa", "Ich gehe nach Aschenstadt.", () => haS().nachtFertig && haS().spurStadt && !haS().abschied && !haNacht(), "g_abschied");
HA_DLG.g_abschied = () => { haS().abschied = true; state.inventory.push("glutphiole");
  return { text: haT("*Deine Mutter wickelt Brot in ein Tuch und legt eine Phiole dazu.*", "Ich weiß. *Sie hält dir das Bündel hin.* Komm nicht ohne ihn zurück. Und komm nicht tot zurück. Beides, hörst du?",
    "*Sie dreht sich weg, bevor du antworten kannst.*") }; };

// =====================================================================
// Orts-Knöpfe (Runden im Ortsbild)
// =====================================================================
function haRunde(scene, { x, y, label, bild, klein, klick, cls }) {
  const b = document.createElement("button");
  b.className = "act-round ha-runde" + (klein ? " ha-klein" : "") + (cls ? " " + cls : ""); b.title = label || ""; b.setAttribute("aria-label", label || "");
  b.style.left = x + "%"; b.style.top = y + "%";
  b.innerHTML = '<span class="ring">' + (bild ? '<img alt="">' : "") + "</span>" + (label && !klein ? '<span class="tag">' + esc(label) + "</span>" : "");
  if (bild) onImg(b.querySelector("img"), bild);
  b.onclick = (e) => { e.stopPropagation(); klick(); };
  scene.appendChild(b);
}
const HA_STEINE = [[[20, 78], [36, 86], [52, 80], [68, 88], [82, 76], [44, 70]], [[26, 70], [40, 80], [58, 74], [74, 82], [88, 70], [62, 90]]];
SCENE_ROUND_HOOKS.push((scene) => {
  if (!state) return;
  const h = haS(), loc = state.location, tag = !haNacht();
  // Puppe (bis zur Nacht)
  if (loc === "lotfild_scheune_innen" && bittenState().hof_puppe && !h.nachtFertig) haRunde(scene, { x: 42, y: 80, label: "Holzpuppe", bild: "locations/lotfild_scheune_innen.jpg", klick: haPuppeKlick, cls: "ha-puppe" });
  // Steine
  if (loc === "lotfild_feld" && bitteAktiv("hof_steine") && hatItem("kiepe") && tag) {
    if (bitteSchritt("hof_steine") === 0) h.steine.liegt.forEach((l, i) => { if (l && !haVoll()) { const p = HA_STEINE[h.steine.runde - 1][i]; haRunde(scene, { x: p[0], y: p[1], label: "Stein", klein: true, klick: () => haSteinKlick(i), cls: "ha-stein" }); } });
    if (haVoll() && (h.steine.runde === 1 || bitteSchritt("hof_steine") === 1)) haRunde(scene, { x: 10, y: 60, label: "Kiepe auskippen", bild: "items/korb.jpg", klick: haAuskippen, cls: "ha-kippen" });
    if (h.steine.runde === 2 && !h.steine.gross && !h.steine.grossGesehen) haRunde(scene, { x: 90, y: 54, label: "Großer Stein", klick: () => haSzene("Der große Stein", "os_gross"), cls: "ha-gross" });
  }
  // Holz
  if (loc === "lotfild_werkstatt" && bitteAktiv("hof_herdholz") && bitteSchritt("hof_herdholz") === 0 && tag) {
    haRunde(scene, { x: 36, y: 66, label: "Krummes Holz", klick: () => haHolzKlick("krumm"), cls: "ha-holz" });
    haRunde(scene, { x: 60, y: 66, label: "Gerades Holz", klick: () => haHolzKlick("gerade"), cls: "ha-holz" });
  }
  // Eier (auch nachts erlaubt)
  if (loc === "lotfild_scheune_innen" && bitteAktiv("hof_eier") && bitteSchritt("hof_eier") === 0 && hatItem("eierkorb") && !h.nachtFertig)
    HA_NESTER.forEach((n, i) => { if (h.eier.offen[i]) haRunde(scene, { x: n.x, y: n.y, label: n.name, klein: true, klick: () => haNestKlick(i), cls: "ha-nest" }); });
  // Torangeln
  if (loc === "lotfild_werkstatt_innen" && bitteAktiv("hof_tor") && bitteSchritt("hof_tor") === 0) haRunde(scene, { x: 50, y: 78, label: "Kiste unter der Werkbank", klick: haKisteKlick, cls: "ha-kiste" });
  // Nach der Nacht: Spuren, Grab
  if (h.nachtFertig) {
    HA_SPUREN.forEach((s, i) => { if (s.ort === loc && bitteAktiv("hof_guertel") && !(h.spuren || {})[s.key]) haRunde(scene, { x: s.x, y: s.y, label: s.label, bild: s.bild, klick: () => haSpurKlick(i), cls: "ha-spur" }); });
    if (loc === "lotfild_feld" && h.okeTot) haRunde(scene, { x: 86, y: 78, label: "Okes Grab", klick: () => haSzene("Okes Grab", "grab"), cls: "ha-grab" });
  }
});
HA_DLG.grab = () => ({ text: haT("*Frische Erde, ein Brett mit einem eingeritzten O. Brannoc hat es gemacht. Daneben liegt der Steinhaufen, den Oke vierzig Jahre lang aufgeschichtet hat.*",
  haS().steine && haS().steine.gross ? "*Der Schafstein liegt am Kopfende. Jemand hat ihn dorthin gerollt.*" : "") });

// ---- Marker: „?“ für laufende Hof-Bitten beim Geber, „fertig“ bei Abgabe ----
const _questMarkerHA = questMarker;
questMarker = function (npcId) {
  const m = _questMarkerHA.apply(this, arguments);
  if (!state || m === "fertig") return m;
  let r = m;
  ["hof_hilfe"].concat(HA_FUENF, ["hof_guertel"]).forEach((id) => {
    const b = bittenState()[id], q = D.BITTEN[id]; if (!b || b.status !== "aktiv") return;
    const st = q.schritte[b.schritt];
    if (st && st.art === "hof_abgabe" && st.npc === npcId) r = "fertig";
    else if (st && st.art === "hof_melden" && st.npc === npcId) r = "fertig";
    else if (q.giver === npcId && r !== "fertig") r = r || "offen";
  });
  return r;
};

// ---- Darstellung: verbrannte Orte dunkler, „Aufhören“ statt Fliehen an der Puppe, Nacht-Auslöser ----
(() => { const s = document.createElement("style"); s.textContent =
  "#scene.ha-verbrannt #scene-art{filter:sepia(.45) brightness(.5) contrast(1.2) saturate(.55)}" +
  ".act-round.ha-klein{width:34px;height:34px;gap:0;z-index:7}" +
  ".act-round.ha-klein .ring{width:30px;height:30px;border:2px solid rgba(255,214,120,.95);outline:1px solid rgba(58,38,20,.8);outline-offset:1px;background:radial-gradient(circle,rgba(255,220,140,.35),rgba(255,200,90,.08) 70%);box-shadow:0 0 10px rgba(255,200,90,.85);animation:apfelGlimmen 1.8s ease-in-out infinite}" +
  ".act-round.ha-runde:not(.ha-klein) .ring:empty{background:radial-gradient(circle,rgba(255,220,140,.25),rgba(26,16,16,.9) 70%)}";
  document.head.appendChild(s); })();
const HA_VERBRANNT = ["lotfild_scheune", "lotfild_scheune_innen"];
let haFleeText = null;
const _renderHA = render;
render = function () {
  const r = _renderHA.apply(this, arguments);
  if (!state) return r;
  const sc = document.getElementById("scene"); if (sc) sc.classList.toggle("ha-verbrannt", !!(state.hofab && state.hofab.nachtFertig && HA_VERBRANNT.includes(state.location)));
  const fb = document.getElementById("btn-flee");
  if (fb) { if (haFleeText === null) haFleeText = fb.textContent; fb.textContent = state.inCombat && state.combat && state.combat.id === "holzpuppe" ? "Aufhören" : haFleeText; }
  if (state.hofab) {
    const h = state.hofab;
    if (bitteAktiv("hof_puppe") && bitteSchritt("hof_puppe") === 0 && (weaponOf("waffeL") || weaponOf("schild"))) bitteSchrittSetzen("hof_puppe", 1);
    if (h.vaterMorgen && !h.nachtFertig) haNachtPruefen();
  }
  return r;
};
