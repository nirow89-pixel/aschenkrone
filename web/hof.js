// =====================================================================
// hof.js · Abschluss des Hof-Abschnitts (08.12.2026, Freigabe Nico zu Akt-1-Konzept v3.1)
// Wächst auf den Bestand auf (wachsen statt neu): eigene Datei nach debug.js, keine Änderung an app.js/systeme.js/delta.js.
// Inhalt: Sammelbitte „Hilfe auf dem Hof“ + fünf Hof-Bitten (Puppe, Steine, Herdholz, Eier, Tor),
// Hannes' Satz „Morgen früh …“, die Nacht auf dem Hof (Kämpfen→Gefangennahme, Verstecken, Fliehen mit Entscheidungen; Hofstufen 1–4, sechs Landeorte, Lene lebt immer), der zerstörte Hof
// die Flucht aus der Burg Kaltmauer (nach dem Kampf) und die Folgebitte „Der Gürtel“ (Spur nach Aschenstadt: Hehler und Stempel). Spielstand: state.hofab (lazy, keine neue Migration).
// =====================================================================
const HA_FUENF = ["hof_puppe", "hof_steine", "hof_herdholz", "hof_eier", "hof_tor"];
const HA_GEBER = { hof_puppe: "hannes", hof_steine: "oke", hof_herdholz: "ailsa", hof_eier: "lene", hof_tor: "brannoc" };
const HA_KERRICK = { id: "kerrick", name: "Kerrick Dahl", title: "Söldner aus Rika Stahls Truppe", art: "npcs/kerrick_dahl.jpg",
  text: "Ein Mann mit einer Narbe über dem Mund. Er redet ruhig, auch wenn er schreit." };
const HA_NACHT_ART = "ereignisse/ereignis_bauernhaus_innen.jpg";
const HA_HOFORTE = ["lotfild", "bauernhaus_innen"];
const haT = (...z) => z.filter(Boolean).join(" ");

// ---- Gegenstände (Bilder nur aus dem Bestand; Lücken siehe Abschluss-Dokument) ----
Object.assign(D.ITEMS, {
  knueppel: { id: "knueppel", img: "items/slot_waffeL.jpg", name: "Knüppel", type: "waffe", slot: "waffeL", atk: 1, dmgMin: 1, dmgMax: 3, speed: 2.0, price: 4, sell: 2,
    text: "Eschenholz, der Griff mit Leder umwickelt. Brannoc hat ihn gemacht. Er sagt, der hält mehr aus als du." },
  kiepe: { id: "kiepe", img: "items/korb.jpg", name: "Kiepe", type: "quest", text: "Okes Tragekorb aus Weide, mehr Flicken als Riemen. Sechs Steine passen hinein." },
  eierkorb: { id: "eierkorb", img: "items/korb.jpg", name: "Eierkorb", type: "quest", text: "Ein flacher Korb mit Stroh am Boden. Lene sagt, wer ein Ei zerdrückt, isst es roh." },
  quest_gardeguertel: { id: "quest_gardeguertel", img: "items/guertel_abzeichen.jpg", name: "Gürtel mit Abzeichen", type: "quest",  // Item-ID bleibt wegen alter Spielstände
    text: "Breites, altes Leder, an den Rändern verbrannt. Auf der Schnalle ein Speer zwischen zwei Flügeln. Er gehörte deinem Großvater." },
  quest_schuldbrief: { id: "quest_schuldbrief", img: "ui/schriftrolle.jpg", name: "Schuldbrief", type: "quest",
    text: "Eine Abschrift, mit einem Nagel an die Haustür geschlagen. Unten ein Siegel in rotem Wachs." },
  quest_pachtbuch: { id: "quest_pachtbuch", img: "ui/schriftrolle.jpg", name: "Pachtbuch", type: "quest",
    text: "Das Pachtbuch vom Nagel am Kamin. Rußflecken auf dem Einband. Jede Zahlung steht drin, mit Datum." }
});
// Bestandszeile „Eine Henne fehlt …“ entfällt (Nico 08.12.): kein Vorzeichen, keine fehlende Henne
D.NPCs.lene.slotTalk.vormittag = "Die Hühner legen, wo sie wollen. Ich such jeden Tag und finde nie dieselben Nester.";
// ---- Holzpuppe: Kampffenster, schlägt nie zurück ----
D.MONSTER.holzpuppe = { id: "holzpuppe", name: "Holzpuppe", hp: 24, atk: 0, def: 0, speed: 9999, crit: 0, gold: [0, 0], loot: [], minutes: 20, kniff: "keiner", kniffText: "Schlägt nie zurück",
  art: "items/holzpuppe.jpg", text: "Ein Sack voll Stroh auf einem Pfahl, mit Kohle ein Gesicht drauf. Es grinst." };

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
    where: "Elternzimmer (nach dem Brand: Haus), Haustür, Wohnzimmer, Die Straße, Ratshalle in Unterorten",
    goal: "Sammel, was die Angreifer zurückgelassen haben: den Gürtel deines Großvaters, das Papier an der Tür und das Pachtbuch. Zeig Gürtel und Papier Bruder Anselm an der Straße. Dann zeig Rorik im Dorfrat das Pachtbuch.",
    schritte: [ { art: "hof_tun", label: "Spuren sichern", zaehler: { label: "Spuren gesichert", ziel: 3 } },
      { art: "hof_abgabe", npc: "anselm", label: "Bruder Anselm an der Straße fragen" },
      { art: "hof_abgabe", npc: "rorik", label: "Rorik in der Ratshalle das Pachtbuch zeigen" } ],
    lohn: { bond: { anselm: 2 } }, folge: { hinweis: "Maeras Schenke in Unterorten, danach Aschenstadt: wer dort Zahlhaus-Stempel verleiht", bitte: null } }
});

// ---- Zustand ----
function haS() {
  if (!state.hofab || typeof state.hofab !== "object" || Array.isArray(state.hofab)) state.hofab = {};
  const h = state.hofab;
  if (!h.steine) h.steine = { runde: 1, liegt: [true, true, true, true, true, true], ausgekippt: 0, gross: false };
  if (!h.eier) h.eier = { offen: [true, true, true, true, true, true] };
  if (!h.puppe) h.puppe = { tag: 0, punkte: 0, mal: 0 };
  return h;
}
function haHilfeAktiv() { return bitteAktiv("hof_hilfe") || ((bittenState().hof_hilfe || {}).status === "abgeschlossen"); }
function haErledigt() { return HA_FUENF.filter((id) => (bittenState()[id] || {}).status === "abgeschlossen").length; }
function haNacht() { return state.phase === "nacht"; }
function haAufHof() { const l = D.LOCATIONS[state.location]; return !!l && HA_HOFORTE.includes(l.region); }
function haWoche() { return !!(state && bittenState().hof_hilfe && !haS().nachtFertig); }  // Hofwoche: ab „Hilfe auf dem Hof“ bis zur Nacht
function haNachtBereit() { const h = haS(); return !!(h.vaterMorgen && !h.nachtFertig); }
function haWerktagNachmittag() { const w = weekday(state.day).id; return state.phase === "nachmittag" && !["mittwend", "aschtag", "sonnrast"].includes(w); }

// ---- Gesprächs-Engine (Präfix hofd:) ----
const HA_DLG = {};
const HA_OPT = [];  // { npc, label, wenn, ziel }
CHOOSE_HOOKS.hofd = (go) => {
  const id = go.slice(5), f = HA_DLG[id]; if (!f || !state) return "";
  const r = f() || {};
  if (r.face) lastTalk = r.face;
  const hh = state.hofab;
  if (hh && /^n_/.test(id) && id !== "n_ende" && hh.nachtLaeuft) hh.node = id;
  if (hh && /^f_/.test(id) && !/^f_ende/.test(id) && hh.fluchtLaeuft) { const w1 = (r.wahl || []).filter(Boolean); hh.node = r.node || (w1.length === 1 && w1[0][0] === "Weiter" && /^f_/.test(w1[0][1]) ? w1[0][1] : id); }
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
// Lene · Eier suchen
// =====================================================================
const HA_NESTER = [
  { name: "Heuballen", x: 18, y: 72, ei: true, text: "*Zwischen zwei Heuballen, in einer Mulde: ein Ei, noch warm.*" },
  { name: "Leiter", x: 34, y: 44, ei: true, text: "*Auf der dritten Sprosse der Leiter liegt ein Ei. Keiner weiß, wie es da hingekommen ist.*" },
  { name: "Heuboden", x: 52, y: 26, ei: true, text: "*Oben auf dem Heuboden, ganz vorn an der Kante: zwei Eier. Eins hat einen Sprung.*" },
  { name: "Okes Kuhle", x: 76, y: 74, ei: true, text: "*In der Kuhle, in der Oke schläft, liegt ein Ei. Die Henne hat es sich warm gemacht, wo es warm ist.*" },
  { name: "Box", x: 89, y: 60, ei: false, text: "*In der leeren Box nur altes Stroh und eine Feder. Kein Ei.*" },
  { name: "Hintere Ecke", x: 64, y: 58, ei: true, text: "*Hinter dem alten Wagenrad liegen zwei Eier im Stroh, eins davon schon kalt.*" }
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
  e.offen[i] = false; advanceMin(5); log(n.ei ? "Ei in den Korb." : "Hier ist nichts.");
  bitteZaehlen("hof_eier", 0, 1);
  haSzene(n.name, "le_nest:" + i);
}
// Nest-Texte (dynamisch je Index)
HA_NESTER.forEach((n, i) => { HA_DLG["le_nest:" + i] = () => ({ text: n.text || "" }); });
haOpt("lene", "Hier sind die Eier.", () => bitteAktiv("hof_eier") && bitteSchritt("hof_eier") >= 1, "le_04");
HA_DLG.le_04 = () => ({ text: haT("*Lene zählt die Eier, zweimal.*", "Ganz gut. Für den Anfang."),
  wahl: [["Alle Nester abgesucht.", "le_04a"], ["Erst das Gerücht, dann die Eier.", "le_04b"]] });
function haEierFertig() { haFertig("hof_eier"); nimmItem("eierkorb"); }
HA_DLG.le_04a = () => { haEierFertig(); return { text: "Sechs Stellen und du findest sie alle. *Lene grinst.* Das spart mir die Leiter. Den Rest erzähl ich dir ein andermal." }; };
HA_DLG.le_04b = () => { haEierFertig(); bumpBond("lene", 1, { source: "bitte" });
  return { text: haT("*Lene beugt sich vor.* Na gut. Das Gerücht: In Maeras Schenke in Unterorten sitzt ein Gast, der den Wein nur riecht und nie trinkt. Keiner weiß, warum.", "Jetzt du. *Du erzählst, wo die Eier lagen.* Okes Kuhle? Natürlich. Dort schläft er auch.") }; };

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
  const ah = haAhnung(id); if (ah) extra = ah;
  if (id === "brannoc" && h.brannocHolz === "offen") { h.brannocHolz = "gesagt"; extra = "*Brannoc sieht zum Holzstapel.* Hinten fehlt was. Das gerade. Deine Mutter, oder? *Er seufzt.* Für sie ist es in Ordnung."; }
  if (extra) { const l = document.getElementById("talk-line"); showLine((l ? l.textContent + "\n" : "") + textVars(extra, "eltern"), talkChoices()); }
  return r;
};

// =====================================================================
// HB-10 · „Morgen früh …“ (Auslöser der Nacht) + leise Ahnung am letzten Abend (nur Text, ohne Flag)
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
HA_DLG.hb10_b = () => { haS().vaterMorgen = true; return { text: "*Er nickt.* Gut. Und schlaf heute in deinem Zimmer, nicht in der Scheune. *Draußen ist es ungewöhnlich still.*" }; };
// Ahnung: nur ein, zwei Zeilen am letzten Abend, keine Mechanik
function haAhnung(id) {
  const h = state && state.hofab; if (!h || !h.vaterMorgen || h.nachtFertig || state.phase !== "abend") return "";
  if (id === "ailsa") return "*Unter der Bank liegt der Hund und hebt bei jedem Geräusch den Kopf.* Er hat den ganzen Tag nicht gefressen.";
  if (id === "lene") return "Ich schlaf heute in der Scheune. Zu Hause ist es mir zu still.";
  return "";
}

// =====================================================================
// Die Nacht (Kanon Nico 08.12.): Die Angreifer wollen alle töten, nur Hannes nicht. Kein Verhandeln.
// Kämpfen endet in Gefangenschaft auf der Burg Kaltmauer (Verlies); von dort Flucht in eigenen Entscheidungen. Verstecken oder Fliehen in mehreren Stufen. Lene überlebt immer.
// =====================================================================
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
function haNachtPruefen() {
  if (!state || haNachtTimer) return;
  const h = haS();
  if (!haNachtBereit() || state.narrator || state.inCombat || state.dialogue || state.trading || state.combatEnd) return;
  if (h.nachtLaeuft) { haNachtTimer = setTimeout(() => { haNachtTimer = null; if (state && haNachtBereit() && !state.dialogue && !state.narrator) { if (!D.LOCATIONS[state.location] || !haAufHof()) state.location = "bauernhaus_meinzimmer"; haSzene("Die Nacht", h.node || "n_start"); } }, 30); return; }
  if (state.phase !== "nacht" || !haAufHof()) return;
  haNachtTimer = setTimeout(() => { haNachtTimer = null; if (state && haNachtBereit() && state.phase === "nacht" && haAufHof() && !state.dialogue && !state.narrator && !state.inCombat) haNachtStart(); }, 30);
}
function haNachtStart() {
  const h = haS(); if (h.nachtFertig) return;
  h.nachtLaeuft = true; h.n = {}; h.node = "n_start";
  state.location = "bauernhaus_meinzimmer";
  state.narrator = { id: "ha_nacht1", title: "Die Nacht", art: HA_NACHT_ART,
    text: haT("Du liegst in deinem Zimmer, halb im Schlaf. Im Kamin unten glimmt noch Glut.", "Die Hunde bellen und hören mitten im Bellen auf.", "Draußen Hufe, viele. Fackellicht wandert über die Decke.") };
  persist(); render();
}
const haSF = (titel) => ({ id: "ha_szene", name: titel, title: D.LOCATIONS[state.location].name, art: D.LOCATIONS[state.location].art, text: "" });
const haWeiter = (z) => [["Weiter", z]];
// Hofwoche-Wissen (Entscheidungen in der Nacht dürfen davon abhängen, wem man geholfen hat)
const haGeholfen = (id) => (bittenState()[id] || {}).status === "abgeschlossen";
HA_DLG.n_start = () => { const h = haS(); h.n = {};
  return { text: haT("*Etwas kracht gegen die Haustür. Holz splittert. Unten rufen Männer, nicht laut, eher wie Leute bei der Arbeit. Hufe im Hof.*",
    "*Im Flur Stiefel. Eine ruhige Stimme: „Alle, die ihr findet. Den Bauern lebend.“*",
    "*Dein Vater schreit in der Kammer, kurz, dann nicht mehr. Du hast ein Bett, ein Fenster und eine Tür.*"),
    wahl: [["Zur Kammer deiner Eltern rennen.", "n_kampf"], ["Dich verstecken.", "n_versteck"], ["Fliehen.", "n_flucht"]] }; };
HA_DLG.n_kampf = () => { haS().n = { wie: "kampf" };
  return { face: HA_KERRICK, text: haT("*Du reißt die Tür zur Kammer auf. Fünf Männer, Schwerter, Fackeln. Zwei knien auf deinem Vater. Deine Mutter steht an der Wand, eine Hand vor dem Mund. Der Verwalter steht in der Tür und sieht auf seine Stiefel.*",
    "*Der Mann mit der Narbe über dem Mund dreht sich nicht einmal um.* Der gehört dazu.",
    "*Du schlägst zu. Der Erste lässt dich kommen, fängt dein Handgelenk und dreht es, bis etwas knackt. Du liegst auf den Dielen und siehst Stiefel. Du hast keinen von ihnen berührt.*",
    "*Er sagt es ohne Eile, wie einen Eintrag.* Der atmet noch. Ladet ihn auf den zweiten Wagen. Der Bauer fährt woandershin. Der hier kommt hinauf, bis jemand entscheidet.",
    "*Sie ziehen dich an den Armen hinaus. Im Hof brennt schon etwas. Hinter dir wird geschrien. Du erfährst nicht, von wem.*"),
    wahl: haWeiter("n_ende") }; };
HA_DLG.n_versteck = () => ({ text: "*Das Fenster ist zu hoch für ein leises Verschwinden, die Tür zu nah. Du hast zwei Orte, die du erreichst, bevor die Stiefel an der Treppe sind.*",
  wahl: [["Unter dem Bett bleiben.", "n_haus"], ["Über den Hof in die Scheune, ins Heu.", "n_scheune"]] });
HA_DLG.n_haus = () => { haS().n = { wie: "haus" };
  return { text: haT("*Du rollst dich unter das Bett und ziehst die Decke bis zum Boden. Staub in der Nase. Die Stiefel kommen die Treppe herauf. Jemand tritt deine Tür auf, sieht das leere Bett und geht weiter.*",
    "*Du hörst alles. Die Dielen im Elternzimmer, die Axt, das Splittern der Kiste. Eine ruhige Stimme: „Ein Gürtel und ein Buch. Dorian wird nicht froh sein.“ Deine Mutter spricht. Dann ein Geräusch, das du nicht benennen willst. Dann ist sie still.*",
    "*Draußen schreit jemand im Hof, lange. Dann knistert Feuer.*", "*Du zählst deine Atemzüge, um nicht zu schreien.*"), wahl: haWeiter("n_ende") }; };
HA_DLG.n_scheune = () => { const n = haS().n = { wie: "scheune" }, tor = haGeholfen("hof_tor"), eier = haGeholfen("hof_eier");
  return { text: haT("*Du rennst die Hintertreppe hinunter, durch die Küche, über den Hof in den Schatten der Scheune. Keiner sieht her, noch nicht. Im Heu sitzen Oke mit der Mistgabel und Lene, weiß im Gesicht.*",
    eier ? "*Du weißt, wo Okes Kuhle ist und dass dahinter ein Brett lose sitzt. Ihr kriecht hinein.*" : "*Ihr verkriecht euch im Heu. Einen zweiten Ausgang kennst du nicht.*",
    "*Sie kommen mit Fackeln. Oke stellt sich ans Tor.*",
    tor ? "*Das Tor, das Brannoc gerichtet hat, fällt in den Riegel. Sie brauchen lange, es einzutreten. Das Stroh fängt trotzdem.*" : "*Das Tor hängt schief. Zwei Tritte, und es ist offen. Oke schreit, dass keiner reingeht. Sie schlagen ihn nieder und lassen ihn liegen.*",
    eier ? "*Durch das lose Brett kommt ihr aufs Feld, alle drei.*" : "*Du und Lene zieht Oke durch die Flammen hinaus. Es versengt dir die Arme.*",
    "*Aus dem Haus hörst du deine Mutter. Du kannst nicht hin.*"), wahl: haWeiter("n_ende") }; };
HA_DLG.n_flucht = () => { haS().n = { wie: "flucht" };
  return { text: haT("*Du öffnest das Fenster. Unter dir das Vordach, darunter der Hof: drei Pferde am Gatter, ein Mann mit Fackel, der zur Haustür sieht. Hinter dir die Stiefel auf der Treppe. Du hast ein paar Atemzüge, nicht mehr.*"),
    wahl: [["Die Tiere im Stall losmachen.", "n_abl_tiere"], ["Die Scheune anzünden.", "n_abl_feuer"], ["Laut rufen.", "n_abl_ruf"], ["Still hinunter und weg.", "n_abl_lautlos"]] }; };
const haMitWahl = (abl) => [["Allein weiter.", "n_mit_niemand"], ["Oke und Lene aus der Scheune holen.", "n_mit_oke"], abl !== "lautlos" ? ["Deine Mutter aus der Kammer holen.", "n_mit_ailsa"] : null];
HA_DLG.n_abl_tiere = () => { haS().n.abl = "tiere";
  return { text: haT("*Du kletterst am Vordach hinunter und rennst im Schatten zum Stall. Der Riegel klemmt. Du reißt die Tür auf, schlägst der Kuh auf die Flanke, scheuchst die Ziegen hinaus. Die Pferde der Männer wiehern und reißen an den Stricken. Jemand brüllt. Sie rennen vom Haus zum Gatter.*", "*Du hast einen Moment.*"), wahl: haMitWahl("tiere") }; };
HA_DLG.n_abl_feuer = () => { haS().n.abl = "feuer"; const holz = haGeholfen("hof_herdholz");
  return { text: haT("*Du gleitest vom Vordach, reißt eine Fackel aus dem Gatterring.*",
    holz ? "*Du weißt, wo der Holzstapel hinter der Werkstatt liegt, trocken, unter der Plane, weit weg von jeder Wand. Ein Scheit, und er brennt hell genug, dass alle herschauen.*" : "*Du hältst sie ans Heu der Scheune. Es fängt sofort.*",
    "*Im Haus rufen sie. Die Männer rennen hinaus.*", "*Du hast einen Moment.*"), wahl: haMitWahl("feuer") }; };
HA_DLG.n_abl_ruf = () => { haS().n.abl = "ruf";
  return { text: haT("*Du lehnst dich aus dem Fenster und schreist: Feuer, Räuber, aufwachen. Du schreist, bis die Stimme bricht. Unten dreht sich der Mann mit der Fackel um. Aus der Scheune kommt Oke mit der Gabel. Im Haus werden die Stiefel schneller.*", "*Du springst aufs Vordach, ehe die Tür aufgeht.*"), wahl: haMitWahl("ruf") }; };
HA_DLG.n_abl_lautlos = () => { haS().n.abl = "lautlos";
  return { text: haT("*Du kletterst lautlos hinunter und drückst dich an die Wand. Der Mann mit der Fackel sieht nicht her. Im Haus fällt etwas Schweres um. Keiner weiß, dass du hier bist.*"), wahl: haMitWahl("lautlos") }; };
const haZielWahl = () => ({ wahl: [["Ins Kornfeld.", "n_ziel_feld"], ["Zum Teich.", "n_ziel_teich"], ["Die Straße hinab zu Bruder Anselm.", "n_ziel_strasse"], ["Nach Unterorten.", "n_ziel_dorf"]] });
HA_DLG.n_mit_niemand = () => { haS().n.mit = "niemand"; return Object.assign({ text: "*Du läufst allein los. Hinter dir wird nicht mehr gerufen, oder du hörst es nicht mehr.*" }, haZielWahl()); };
HA_DLG.n_mit_oke = () => { haS().n.mit = "oke"; return Object.assign({ text: haT("*Du rennst in die Scheune. Oke sitzt aufrecht im Heu, die Gabel in der Faust. Neben ihm Lene, die Augen weit offen, sie schweigt. Du sagst nur: Mit mir. Oke flucht, aber er kommt.*") }, haZielWahl()); };
HA_DLG.n_mit_ailsa = () => { haS().n.mit = "ailsa"; return Object.assign({ text: haT("*Du rennst zurück ins Haus, die Hintertreppe hoch. Deine Mutter steht im Flur, das Haar offen, eine Pfanne in der Hand. Sie sieht dich, nickt einmal und nimmt deine Hand. Hinter euch kommt jemand die Treppe herunter.*") }, haZielWahl()); };
HA_DLG.n_ziel_feld = () => { haS().n.ziel = "feld"; return { text: haGeholfen("hof_steine") ? "*Du läufst ins Korn. Du kennst jede Furche und den Steinhaufen am Rand. Du stolperst nicht.*" : "*Du läufst ins Korn und fällst über einen Stein, den du nicht kennst. Das Knie schlägt auf. Du kriechst weiter.*", wahl: haWeiter("n_ende") }; };
HA_DLG.n_ziel_teich = () => { haS().n.ziel = "teich"; return { text: "*Du läufst zum Teich und rutschst vom Steg ins Schilf. Das Wasser ist kalt bis zur Brust. Du hältst den Atem an und wartest.*", wahl: haWeiter("n_ende") }; };
HA_DLG.n_ziel_strasse = () => { haS().n.ziel = "strasse"; return { text: "*Du läufst zum Gatter und die Straße hinab. Im Dunkeln steht eine graue Gestalt mit einer Laterne: Bruder Anselm. Er sagt kein Wort, zieht dich hinter den Wegstein und löscht das Licht.*", wahl: haWeiter("n_ende") }; };
HA_DLG.n_ziel_dorf = () => { haS().n.ziel = "dorf"; return { text: "*Du läufst die Straße hinab, an der Kreuzung vorbei, den Nebelpfad entlang. Die Seite sticht, die Luft ist kalt. Als du die Dächer von Unterorten siehst, wird es hell.*", wahl: haWeiter("n_ende") }; };

// ---- Ergebnis: ergibt sich aus den Wahlen der Nacht und dem, was man in der Hofwoche gelernt hat ----
// oke/ailsa/brannoc: 0 tot, 1 verletzt, 2 heil. hof: 1 Haus aufgerissen, 2 + Scheune ab, 3 + Werkstatt ab, 4 + Haus brennt teils.
function haErgebnis(n) {
  const tor = haGeholfen("hof_tor"), eier = haGeholfen("hof_eier"), steine = haGeholfen("hof_steine"), holz = haGeholfen("hof_herdholz"), puppe = haGeholfen("hof_puppe");
  const cl = (x) => Math.max(0, Math.min(2, x));
  const r = { oke: 0, ailsa: 0, brannoc: 2, hof: 2, ort: "bauernhaus_meinzimmer", haft: false, stapel: false, lene: "allein", hp: 1, wie: n.wie, abl: n.abl || "", mit: n.mit || "", ziel: n.ziel || "" };
  if (n.wie === "kampf") { r.haft = true; r.ort = "kaltmauer_zelle"; r.ailsa = puppe ? 1 : 0; r.brannoc = 1; r.hof = 4; r.hp = 0.25; }
  else if (n.wie === "haus") { r.hof = 3; r.ort = "bauernhaus_meinzimmer"; }
  else if (n.wie === "scheune") { r.oke = tor ? 2 : 1; r.lene = "gerettet"; r.hof = 3; r.ort = "lotfild_feld"; r.hp = eier ? 1 : 0.5; }
  else {
    if (n.abl === "tiere") { r.ailsa += 1; r.hof = 1; }
    if (n.abl === "feuer") { r.ailsa += 1; r.hof = holz ? 1 : 3; r.brannoc = 1; r.stapel = !!holz; }
    if (n.abl === "ruf") { r.oke += 1 + (tor ? 1 : 0); r.hof = 3; }
    if (n.mit === "oke") { r.oke += 1; r.lene = "gerettet"; }
    if (n.mit === "ailsa") { r.ailsa += 1; r.hp = 0.5; }
    if (n.abl === "feuer" && r.hof === 3 && r.oke === 0) r.brannoc = 0;
    r.oke = cl(r.oke); r.ailsa = cl(r.ailsa);
    r.ort = { feld: "lotfild_feld", teich: "lotfild_teich", strasse: "lotfild_strasse", dorf: "dorfzentrum" }[n.ziel] || "lotfild_feld";
    if (n.ziel === "feld" && !steine) r.hp = Math.min(r.hp, 0.75);
  }
  r.fern = r.ort === "kaltmauer_zelle" || r.ort === "dorfzentrum";
  r.leneGegen = r.lene === "allein" && (r.oke === 0 || r.ailsa === 0);
  return r;
}
const HA_LAND = {
  kaltmauer_zelle: "Du wachst auf Stroh auf. Nasser Stein, ein Eimer, ein Eisengitter. Das Handgelenk ist dick, die Lippe aufgeplatzt, die Rippen stechen. Du weißt nicht, wo du bist.",
  bauernhaus_meinzimmer: "Es wird hell. Du kriechst unter dem Bett hervor. Im Haus ist es still.",
  lotfild_feld: "Du liegst im nassen Korn und siehst zu, wie das Feuer in der Scheune nachlässt.",
  lotfild_teich: "Im Morgengrauen kommst du aus dem Schilf. Die Finger sind blau.",
  lotfild_strasse: "Du sitzt hinter dem Wegstein. Bruder Anselm hat dir seine Kutte um die Schultern gelegt und sagt nichts.",
  dorfzentrum: "Du sitzt am Brunnen in Unterorten. Eine Frau reicht dir Wasser, ohne zu fragen. Nach Lotfild sind es Stunden zurück: Nebelpfad, Kreuzung, die Straße."
};
function haMorgenText(h) {
  const r = h.res, hofT = ["", haT("Das Haus ist aufgerissen, die Kammer ausgeräumt. Scheune und Werkstatt stehen.", r.abl === "tiere" ? "Das Vieh läuft frei im Hof." : "", r.stapel ? "Der Holzstapel hinter der Werkstatt ist ein schwarzer Haufen." : ""),
    "Die Scheune ist abgebrannt. Das Haus ist aufgerissen, die Kammer ausgeräumt.", "Scheune und Werkstatt sind abgebrannt. Das Haus ist aufgerissen.",
    "Scheune und Werkstatt sind abgebrannt. Vom Haus stehen nur noch die Außenmauern und der Kamin."][r.hof];
  const lene = r.lene === "gerettet" ? "Lene war bei dir. Sie hält sich an ihrem eigenen Ärmel fest." : (r.ort === "bauernhaus_meinzimmer" ? "Lene kommt mit Stroh im Haar aus den Trümmern. Sie hat alles gehört." : "Als du zum Hof zurückgehst, kommt Lene dir entgegen, Stroh im Haar. Sie hat alles gehört.");
  const einzel = r.haft ? "Wo dein Vater ist, weißt du nicht. Was vom Hof übrig ist, auch nicht." : r.fern ? "Dein Vater ist fort. Was vom Hof übrig ist, siehst du erst, wenn du zurück bist." :
    haT("Dein Vater ist fort.", hofT,
      r.oke === 0 ? "Oke ist tot." : r.oke === 1 ? "Oke lebt, schwer verletzt." : "Oke lebt.",
      r.ailsa === 0 ? "Deine Mutter ist tot." : r.ailsa === 1 ? "Deine Mutter lebt. Sie ist verletzt." : "Deine Mutter lebt.",
      r.brannoc === 0 ? "Brannoc ist tot." : "", lene);
  return haT(HA_LAND[r.ort], einzel, (r.fern || r.haft || (r.ort !== "bauernhaus_meinzimmer" && r.ort !== "lotfild_feld")) ? "" : "An der Haustür hängt ein Papier, mit einem Nagel festgeschlagen.");
}
HA_DLG.n_ende = () => {
  const h = haS(), r = h.res = haErgebnis(h.n || {});
  h.nachtFertig = true; h.nachtLaeuft = false; h.nachtTag = state.day; h.node = null;
  state.talkMin = 0; state.dialogue = null; lastTalk = null;
  state.hero.hp = Math.max(1, Math.min(state.hero.hp, Math.round(maxHp() * r.hp)));
  advanceMin(bisMorgenMin());
  state.location = r.ort;
  // Flags: was die Spielfigur gehört oder gesehen hat
  state.flags.hof_nacht = r.wie;
  if (r.wie === "haus" || r.wie === "kampf") state.flags.dorian_name = true;
  if (r.wie === "kampf") { state.flags.narbe = true; state.flags.kerrick_kennt = true; }
  // Haken für Lenes späteren Kult-Pfad (nur Vorbereitung, Pfad ist nicht gebaut)
  h.lenehaken = { nacht: r.lene, ailsaTot: r.ailsa === 0, okeTot: r.oke === 0, spielerGefangen: r.haft, spielerVersteckt: r.wie === "haus", gegenMoeglich: r.leneGegen };
  state.flags.lene_haken = true; state.flags.lene_nacht = r.lene; state.flags.lene_gegen_moeglich = !!r.leneGegen;
  // Beziehungen
  if (r.lene === "gerettet") bumpBond("lene", 3, { source: "quest_story" }); else bumpBond("lene", r.leneGegen ? -3 : -1, { source: "quest_story" });
  if (r.ailsa > 0) bumpBond("ailsa", r.mit === "ailsa" ? 4 : r.wie === "kampf" ? 2 : -2, { source: "quest_story" });
  giveBitte("hof_nacht"); haFertig("hof_nacht");
  haNachherAnwenden();
  state.narrator = { id: "ha_morgen", title: "Der Morgen danach", text: haMorgenText(h) };
  log(r.haft ? "Die Angreifer haben dich auf die Burg gebracht." : "Die Angreifer haben deinen Vater mitgenommen.");
  persist(); render();
  return "";
};
// =====================================================================
// Burg Kaltmauer: alte verfallene Burg im Wald, Vorposten der Angreifer (Nico 08.12.2026).
// Großer Nebenort (sideArea), versteckter Weg vom Knochenfeld (Schlachtfeld des alten Krieges, nahe am Nebelpfad).
// Erreichbar nur über Gefangenschaft nach dem Kampf; danach merkt sich das Spiel den Pfad (kaltmauer_pfad). Später Vorposten für Quests (Flag kaltmauer_zutritt).
// Bilder: burgruine_aussen / burgruine_verlies sind geliefert; alles andere ist Platzhalter, bis Ext Art liefert (haProbe schaltet auf die Zieldateien um, sobald sie im Repo liegen).
// =====================================================================
const HA_BURG_BILDER = {
  "locations/kaltmauer_hof.jpg": "locations/burgruine_aussen.jpg", "locations/kaltmauer_torhaus.jpg": "locations/burgruine_aussen.jpg",
  "locations/kaltmauer_mauer.jpg": "locations/gebirge_pfad.jpg", "locations/kaltmauer_verlies.jpg": "locations/garnison_kerker.jpg",
  "locations/kaltmauer_zelle.jpg": "locations/burgruine_verlies.jpg",
  "ui/pass_kaltmauer.jpg": "ui/pass_kata.jpg", "ui/pass_kaltmauer_zelle.jpg": "ui/pass_zelle.jpg",
  "maps/kaltmauer.jpg": "maps/garnison.jpg", "ui/wait_kaltmauer.jpg": "ui/wait_krypta.jpg", "ui/idle_kaltmauer.jpg": "ui/idle_krypta.jpg"
};
Object.assign(D.REGIONS, {
  kaltmauer: { id: "kaltmauer", name: "Burg Kaltmauer", hub: "kaltmauer_hof", back: "Zurück in den Burghof", map: HA_BURG_BILDER["maps/kaltmauer.jpg"], wait: HA_BURG_BILDER["ui/wait_kaltmauer.jpg"], idle: HA_BURG_BILDER["ui/idle_kaltmauer.jpg"], sideArea: true, pins: [
    { id: "kaltmauer_hof", label: "Burghof", x: 50, y: 50 }, { id: "kaltmauer_verlies", label: "Verlies", x: 16, y: 60 },
    { id: "kaltmauer_mauer", label: "Mauer", x: 50, y: 17 }, { id: "kaltmauer_torhaus", label: "Torhaus", x: 49, y: 87 } ] }
});
Object.assign(D.LOCATIONS, {
  kaltmauer_hof: { id: "kaltmauer_hof", name: "Burghof", region: "kaltmauer", blurb: "Karren unter Planen, Fässer, zwei Feuer am Tor. Die Mauern stehen noch, die Dächer nicht überall. Wer hier lebt, lebt wie auf einer Baustelle, die nie fertig wird.", art: HA_BURG_BILDER["locations/kaltmauer_hof.jpg"],
    exits: [ { id: "kaltmauer_verlies", label: "Verlies", x: 17, y: 74, arch: true }, { id: "kaltmauer_mauer", label: "Mauer", x: 50, y: 26, arch: true }, { id: "kaltmauer_torhaus", label: "Torhaus", x: 50, y: 90, arch: true } ] },
  kaltmauer_mauer: { id: "kaltmauer_mauer", name: "Mauer", region: "kaltmauer", blurb: "Der Wehrgang ist an einer Stelle eingebrochen, dahinter fällt der Hang ab. Von hier sieht man den Wald, das Feuer am Tor und weit unten einen hellen Streifen: den Pfad.", art: HA_BURG_BILDER["locations/kaltmauer_mauer.jpg"],
    exits: [ { id: "kaltmauer_hof", label: "Burghof", x: 50, y: 90, arch: true } ] },
  kaltmauer_torhaus: { id: "kaltmauer_torhaus", name: "Torhaus", region: "kaltmauer", pass: HA_BURG_BILDER["ui/pass_kaltmauer.jpg"], blurb: "Ein niedriger Torbau mit Wachstube. Draußen führt ein zugewachsener Fahrweg bergab. Wer hier hinaus will, muss an der Stube vorbei.", art: HA_BURG_BILDER["locations/kaltmauer_torhaus.jpg"],
    exits: [ { id: "kaltmauer_hof", label: "Burghof", x: 50, y: 90, arch: true }, { id: "knochenfeld", label: "Verwachsener Pfad", x: 84, y: 70, arch: true } ] },
  kaltmauer_verlies: { id: "kaltmauer_verlies", name: "Verlies", region: "kaltmauer", blurb: "Ein Gang unter dem Torhaus, Wasser zwischen den Steinen. Vier Zellen, zwei belegt. Am Ende eine Treppe nach oben und ein Abtritt mit Gitter. Darunter läuft eine Rinne zum Hang.", art: HA_BURG_BILDER["locations/kaltmauer_verlies.jpg"],
    exits: [ { id: "kaltmauer_hof", label: "Treppe zum Burghof", x: 50, y: 90, arch: true }, { id: "kaltmauer_zelle", label: "Zelle", x: 12, y: 66, arch: true } ] },
  kaltmauer_zelle: { id: "kaltmauer_zelle", name: "Zelle", region: "kaltmauer", parent: "kaltmauer_verlies", pass: HA_BURG_BILDER["ui/pass_kaltmauer_zelle.jpg"], back: "Zurück ins Verlies", blurb: "Faules Stroh, ein Eimer, ein Gitter statt einer Tür. Jemand vor dir hat Striche in die Wand gekratzt und irgendwann damit aufgehört.", art: HA_BURG_BILDER["locations/kaltmauer_zelle.jpg"],
    exits: [ { id: "kaltmauer_verlies", label: "Zurück ins Verlies" } ] }
});
// Bilder, die Ext Art noch liefert: Sobald die Datei im Repo liegt, hier eintragen (Pfad relativ zu assets/); dann ersetzt sie den Platzhalter. Keine Abfrage ins Leere (keine 404).
const HA_BILD_DA = [];   // z. B. "locations/kaltmauer_hof.jpg", "locations/lotfild_werkstatt_brand.jpg"
const HA_BILD_OK = {}; HA_BILD_DA.forEach((p) => { HA_BILD_OK[p] = true; });
function haBurgBilderPruefen() {
  const L = D.LOCATIONS, R = D.REGIONS.kaltmauer;
  HA_BILD_DA.forEach((pfad) => {
    const m = pfad.match(/^locations\/(kaltmauer_\w+)\.jpg$/); if (m && L[m[1]]) L[m[1]].art = pfad;
    if (pfad === "ui/pass_kaltmauer.jpg") L.kaltmauer_torhaus.pass = pfad;
    if (pfad === "ui/pass_kaltmauer_zelle.jpg") L.kaltmauer_zelle.pass = pfad;
    if (pfad === "maps/kaltmauer.jpg") R.map = pfad; if (pfad === "ui/wait_kaltmauer.jpg") R.wait = pfad; if (pfad === "ui/idle_kaltmauer.jpg") R.idle = pfad;
  });
}
// Versteckter Weg am Knochenfeld: erst sichtbar, wenn man ihn kennt; hinein nur mit Freigabe (später Quests: Flag kaltmauer_zutritt)
function haBurgPfad() {
  if (!state) return;
  const ex = D.LOCATIONS.knochenfeld.exits, i = ex.findIndex((e) => e.id === "kaltmauer_torhaus");
  const zeigen = !!state.flags.kaltmauer_pfad;
  if (!zeigen) { if (i >= 0) ex.splice(i, 1); return; }
  const e = { id: "kaltmauer_torhaus", label: "Verwachsener Pfad", x: 88, y: 62, arch: true };
  if (!state.flags.kaltmauer_zutritt) e.locked = "Der Pfad ist bewacht. Ohne Anlass und ohne Plan gehst du da nicht hinauf.";
  if (i >= 0) ex[i] = e; else ex.push(e);
}

// ---- Gefangenschaft und Flucht (Szenen am Ort; deterministisch, Folgen aus eigenen Entscheidungen) ----
// h.f: mann (Nachbar gesprochen), suche (Eisenstift), werkzeug, schluessel, offen (Schloss geöffnet), laut (Alarm), mit (Mann mitgenommen), fehl (Versuche)
const haF = () => { const h = haS(); if (!h.f) h.f = { mann: false, suche: false, werkzeug: false, schluessel: false, offen: false, laut: false, mit: false, fehl: 0, rinne: false, kiste: false };
  return h.f; };
function haWarteBis(min) { advanceMin(((min - state.min) % 1440 + 1440) % 1440); }
function haHpAb(anteil) { state.hero.hp = Math.max(1, state.hero.hp - Math.round(maxHp() * anteil)); }
const haBurgOrt = (id) => { state.location = id; if (typeof render === "function") render(); };
const haBF = () => haSF("Burg Kaltmauer");
function haSachenWeg() {   // Ausrüstung und Geld wandern in die Kiste im Torhaus
  const h = haS(); if (h.sachen) return;
  h.sachen = { equipped: Object.assign({}, state.equipped || {}), inventory: (state.inventory || []).filter((id) => !((D.ITEMS[id] || {}).type === "quest")), gold: state.hero.gold || 0 };
  state.equipped = {}; state.inventory = (state.inventory || []).filter((id) => ((D.ITEMS[id] || {}).type === "quest")); state.hero.gold = 0;
}
function haSachenZurueck() {
  const h = haS(), s = h.sachen; if (!s) return false;
  state.equipped = Object.assign({}, state.equipped || {}, s.equipped); state.inventory = (state.inventory || []).concat(s.inventory); state.hero.gold = (state.hero.gold || 0) + (s.gold || 0);
  h.sachen = null; state.flags.kaltmauer_kiste = false; return true;
}
const haZelleWahl = () => { const f = haF(), w = [];
  if (!f.mann) w.push(["Den Mann in der Nachbarzelle ansprechen.", "f_mann"]);
  if (!f.suche) w.push(["Die Zelle absuchen.", "f_suche"]);
  if (!f.offen) w.push(["Auf den Wärter warten.", "f_wache"]);
  if (haNacht() && f.werkzeug && !f.offen) w.push(["Am Schloss arbeiten.", "f_schloss"]);
  if (!haNacht() && !f.offen) w.push(["Warten, bis es dunkel ist.", "f_dunkel"]);
  if (f.offen) w.push(["Aus der Zelle treten.", "f_verlies"]);
  return w; };
HA_DLG.f_start = () => { haS().node = "f_start"; haBurgOrt("kaltmauer_zelle");
  return { face: haBF(), text: haT("*Du liegst auf Stroh. Die Zelle ist drei Schritte lang, statt der Tür ein Eisengitter. Dein Handgelenk ist dick und heiß, die Rippen stechen bei jedem Atemzug. Stiefel, Gürtel, Messer und Beutel sind weg.*",
    "*Im Gang steht Wasser zwischen den Steinen. Nebenan hustet jemand. Du weißt nicht, wo du bist, und niemand hat dir gesagt, wie lange du bleibst.*"), wahl: haZelleWahl() }; };
HA_DLG.f_zelle = () => { haBurgOrt("kaltmauer_zelle"); const f = haF();
  return { face: haBF(), text: f.fehl > 0 && !f.suche && !f.mann ? "*Du sitzt auf dem Stroh. Alles tut weh.*" : "*Du sitzt auf dem Stroh und zählst, was du weißt.*", wahl: haZelleWahl() }; };
HA_DLG.f_mann = () => { const f = haF(); f.mann = true; state.flags.kaltmauer_mithaeftling = false;
  return { face: haBF(), text: haT("*Der Mann in der Nachbarzelle sitzt mit dem Rücken zur Wand, die linke Hand in Lumpen gewickelt. Er sieht dich lange an, ehe er spricht.*",
    "Du bist in der Nacht gekommen, mit Fackeln. Das waren nicht die Wachen hier. Die Wachen hier sind drei, und einer trinkt.",
    "Kaltmauer heißt der Ort, wenn ihn jemand nennt. Eine Burg aus dem Krieg, die keiner mehr gebraucht hat. Bis vor ein paar Monaten.",
    "Morgens bringt einer allein das Wasser. Nachts wechseln sie am Tor, dann sitzen zwei am Feuer und sehen nicht her. Unter dem Abtritt im Gang läuft eine Rinne zum Hang. Ein Mann vor mir hat sie probiert. Ich weiß nicht, ob er durchgekommen ist."),
    wahl: [["Nach meinem Vater fragen.", "f_mann_b"], ["Genug.", "f_zelle"]] }; };
HA_DLG.f_mann_b = () => ({ face: haBF(), text: haT("Einen Bauern? *Er überlegt.* In der Nacht kamen zwei Wagen. Einer ist nicht hereingefahren. Mehr hab ich nicht gesehen.", "Frag nicht zu laut. Hier hört jeder alles."), wahl: haWeiter("f_zelle") });
HA_DLG.f_suche = () => { const f = haF(); if (!f.suche) haHpAb(0.03); f.suche = true; f.werkzeug = true;
  return { face: haBF(), text: haT("*Du kriechst die Wand ab. Striche von denen, die vor dir saßen, drei Namen, eine Zahl.*", "*Neben dem Strohlager steckt ein Eisenstift im Mauerwerk, der einmal ein Haken war. Er sitzt locker. Du drehst ihn heraus, bis die Hand blutet. Er ist so lang wie dein Unterarm und vorn flach.*"), wahl: haZelleWahl() }; };
HA_DLG.f_wache = () => { haWarteBis(480); haBurgOrt("kaltmauer_zelle");
  return { face: haBF(), text: haT("*Du wartest. Irgendwann Schritte. Ein einzelner Wärter, einen Eimer in der einen Hand, den Schlüsselring in der anderen. Er stellt den Eimer ab und sieht nicht auf. Der Ring hängt an seinem Gürtel, eine Armlänge vom Gitter.*"),
    wahl: [["Dich bewusstlos stellen.", "f_stell"], ["Nichts tun.", "f_nichts"]] }; };
HA_DLG.f_nichts = () => { haWarteBis(840); return { face: haBF(), text: "*Er schließt wieder ab und geht, ohne ein Wort. Du hörst seine Stiefel, bis sie nicht mehr zu hören sind. Der Tag zieht sich.*", wahl: haWeiter("f_zelle") }; };
HA_DLG.f_stell = () => { const f = haF(); f.schluessel = true; f.offen = true; haHpAb(0.1);
  const leise = f.mann; if (!leise) f.laut = true;
  return { face: haBF(), text: haT("*Du bleibst liegen, das Gesicht im Stroh. Er flucht, schließt auf und beugt sich herab. Du packst seinen Gürtel, ziehst ihn über dich und schlägst seinen Kopf gegen das Eisen. Er trifft dich vorher mit dem Ellbogen am Kinn. Dann liegt er still.*",
    leise ? "*Im Nebengang hustet der Mann laut, immer wieder, bis es still ist. Vom Tor kommt keine Frage.*" : "*Der Aufprall hallt durch den Gang. Von oben ruft jemand: Alles in Ordnung? Du hältst den Atem an. Keine Antwort mehr. Sie werden nachsehen.*",
    "*Du nimmst den Ring und dem Mann das Hemd, damit er dich nicht gleich erkennt.*"), wahl: haWeiter("f_verlies") }; };
HA_DLG.f_dunkel = () => { haWarteBis(1380); haBurgOrt("kaltmauer_zelle");
  return { face: haBF(), text: "*Du wartest, bis durch den Gang kein Licht mehr kommt. Der Wärter hat nur das Wasser gebracht. Vom Tor her Stimmen, dann Schweigen. Zwei sitzen am Feuer.*", wahl: haZelleWahl() }; };
HA_DLG.f_schloss = () => { const f = haF(); f.offen = true; haWarteBis((state.min + 60) % 1440);
  return { face: haBF(), text: haT("*Der Stift passt in den Riegelkasten, wenn man ihn flach hält. Es dauert eine Stunde, und die Hand zittert. Dann springt das Schloss. Du hörst es, aber das Feuer am Tor knackt lauter.*"), wahl: haWeiter("f_verlies") }; };
const haVerliesWahl = () => { const f = haF(), w = [];
  if (f.mann && f.schluessel && !f.mit) w.push(["Den Mann in der Nachbarzelle befreien.", "f_mit"]);
  if (f.mann) w.push(["Durch die Rinne unter dem Abtritt.", "f_rinne"]);
  w.push(["Die Treppe hinauf in den Burghof.", "f_hof"]);
  if (!haNacht()) w.push(["In einer leeren Zelle warten, bis es dunkel ist.", "f_verlies_dunkel"]);
  return w; };
HA_DLG.f_verlies = () => { haBurgOrt("kaltmauer_verlies"); const f = haF();
  return { face: haBF(), text: haT("*Der Gang ist kürzer, als er von der Zelle aus aussah. Vier Zellen, zwei belegt. Am Ende eine Treppe, von oben Licht oder Feuerschein. Neben der Treppe ein Abtritt: ein Loch im Boden, darunter fließt es.*", f.laut ? "*Oben Rufe. Sie suchen nach dem, der nicht antwortet.*" : ""), wahl: haVerliesWahl() }; };
HA_DLG.f_verlies_dunkel = () => { haWarteBis(1380); haBurgOrt("kaltmauer_verlies");
  return { face: haBF(), text: "*Du sitzt in der letzten Zelle im Dunkeln, die Tür angelehnt. Zwei Mal kommt jemand durch den Gang, ohne ein Licht. Dann wird es oben still. Draußen ist es Nacht.*", wahl: haVerliesWahl() }; };
HA_DLG.f_mit = () => { const f = haF(); f.mit = true;
  return { face: haBF(), text: "*Der Mann steht schon am Gitter. Linke Hand hin, Beine nicht, sagt er. Du schließt auf. Er fragt nichts. Er geht hinter dir.*", wahl: haWeiter("f_verlies") }; };
HA_DLG.f_rinne = () => { const f = haF(); f.rinne = true; haHpAb(0.1); haWarteBis((state.min + 60) % 1440);
  return { face: haBF(), text: haT("*Die Rinne ist breiter als ein Mann an den Schultern, aber nicht breit genug für einen mit gebrochenen Rippen. Du ziehst dich auf dem Bauch vor. Kaltes Wasser, Ratten, Dunkel. Nach einer Stunde Licht, und du fällst eine Armlänge tief in Farn.*", f.mit ? "*Der Mann kommt hinter dir, fluchend.*" : ""),
    wahl: haWeiter("f_pfad") }; };
HA_DLG.f_hof = () => { haBurgOrt("kaltmauer_hof"); const f = haF(), nacht = haNacht();
  return { face: haBF(), text: haT(nacht ? "*Zwei Feuer am Tor, dazwischen ein Mann auf einem Fass. Karren unter Planen, kein Licht im Hof. Rechts die Mauer, links die Treppe zum Wehrgang.*" : "*Im Hof sind Männer: zwei am Brunnen, einer an den Fässern, einer auf der Treppe zum Wehrgang. Wer hier unbemerkt über den Hof will, muss anders aussehen als du.*", f.laut ? "*Aus dem Verlies kommen Rufe. Sie haben es gemerkt.*" : ""),
    wahl: [["Quer über den Hof zum Torhaus.", "f_quer"], ["Im Schatten der Mauer zur eingestürzten Stelle.", "f_mauer"], !nacht ? ["Hinter den Karren warten, bis es dunkel ist.", "f_karren"] : null].filter(Boolean) }; };
HA_DLG.f_karren = () => { const f = haF(); if (f.laut) return HA_DLG.f_gefasst(); haWarteBis(1380);
  return { face: haBF(), text: "*Du liegst stundenlang zwischen zwei Karren unter einer Plane. Zweimal geht jemand vorbei. Der Hof wird leer, das Licht geht bis auf die Feuer am Tor aus.*", wahl: haWeiter("f_hof") }; };
HA_DLG.f_quer = () => { const f = haF(); if (f.laut || !haNacht()) return HA_DLG.f_gefasst();
  return { face: haBF(), text: "*Du gehst gebückt von Karren zu Karren. Der Mann auf dem Fass sieht zum Feuer. Du kommst an der Wand des Torhauses an, ohne dass jemand ruft.*", wahl: haWeiter("f_torhaus") }; };
HA_DLG.f_mauer = () => { const f = haF(); if (!haNacht()) return HA_DLG.f_gefasst(); haHpAb(0.15); haBurgOrt("kaltmauer_mauer");
  return { face: haBF(), text: haT("*Im Schatten der Mauer bis zur eingestürzten Stelle. Der Wehrgang endet im Nichts, darunter ein Hang mit Brombeeren. Du lässt dich fallen und rollst. Der Sturz presst dir die Luft aus den Rippen. Oben bleibt es still.*", f.mit ? "*Der Mann springt hinter dir, landet schlecht und steht trotzdem auf.*" : ""), wahl: haWeiter("f_pfad") }; };
HA_DLG.f_torhaus = () => { haBurgOrt("kaltmauer_torhaus");
  return { face: haBF(), text: "*Im Torhaus brennt kein Licht. Durch die offene Tür der Wachstube siehst du eine Kiste, aus der Leder hängt: dein Gürtel. Am Tisch schläft einer mit dem Kopf auf den Armen. Neben ihm ein Krug.*",
    wahl: [["Die Kiste öffnen.", "f_kiste"], ["Vorbei, ohne anzuhalten.", "f_pfad"]] }; };
HA_DLG.f_kiste = () => { const f = haF(); if (f.mit) { return { face: haBF(), text: haT("*Du beugst dich über die Kiste. Hinter dir stößt der Mann gegen den Krug. Der Krug fällt. Der Wächter hebt den Kopf.*"), wahl: haWeiter("f_gefasst") }; }
  haSachenZurueck(); advanceMin(20);
  return { face: haBF(), text: "*Dein Messer, dein Beutel, dein Geld, die Stiefel. Du nimmst es leise, Stück für Stück. Der Mann am Tisch dreht den Kopf zur Seite und schnarcht weiter.*", wahl: haWeiter("f_pfad") }; };
HA_DLG.f_gefasst = () => { const f = haF(); f.fehl++;  f.laut = false; f.schluessel = false; f.offen = false; f.mit = false;
  state.hero.hp = Math.max(1, Math.min(state.hero.hp, Math.round(maxHp() * 0.15)));
  haWarteBis(360); haBurgOrt("kaltmauer_zelle");
  return { node: "f_zelle", face: haBF(), text: haT("*Ein Ruf, dann Stiefel. Sie schlagen nicht lange, aber genau. Sie schleifen dich zurück ins Verlies und in die Zelle. Der Wärter, den du nicht ausgeschaltet hast, sieht dich an und sagt: Noch einmal, und es gibt keinen Eimer mehr.*", f.fehl > 1 ? "*Diesmal ist die Tür doppelt verriegelt. Der Eisenstift, den du hattest, ist weg.*" : ""), wahl: (f.fehl > 1 ? (f.werkzeug = false, f.suche = true) : 0, haZelleWahl()) }; };
HA_DLG.f_pfad = () => { haBurgOrt("kaltmauer_torhaus"); const f = haF();
  return { face: haBF(), text: haT("*Vor dir ein Hang mit Farn und Brombeeren, dahinter Wald. Zwischen den Stämmen ein alter Fahrweg, zugewachsen, die Spur frisch: Räder und Hufe. Von weit unten kommt Wind, der nach Gras und Knochen riecht.*"),
    wahl: [["Dem Fahrweg bergab folgen.", "f_ende_pfad"], ["Quer durch den Wald bergab, dem Wasser nach.", "f_ende_wald"]] }; };
function haFluchtEnde(art) {
  const h = haS(), f = haF();
  h.fluchtLaeuft = false; h.fluchtFertig = true; h.node = null;
  state.flags.kaltmauer_bekannt = true;
  state.flags.kaltmauer_pfad = art === "pfad" || !!f.mit;
  state.flags.kaltmauer_verfolgt = art === "pfad" && !!f.laut;
  state.flags.kaltmauer_mithaeftling = !!f.mit;
  state.flags.kaltmauer_kiste = !!h.sachen;
  if (f.mit) state.hero.hp = Math.min(maxHp(), state.hero.hp + Math.round(maxHp() * 0.1));
  if (art === "wald") { haHpAb(0.05); advanceMin(180); } else advanceMin(60);
  state.location = "knochenfeld"; haBurgPfad(); haNachherAnwenden(); persist(); if (typeof render === "function") render();
}
HA_DLG.f_ende_pfad = () => { const f = haF(); haFluchtEnde("pfad");
  return { face: haSF("Knochenfeld"), text: haT("*Der Fahrweg endet an einer Zaunreihe aus dünnen Stangen, die du erst für Äste hältst. Es sind Knochen. Du stehst am Rand des Knochenfeldes.*",
    f.mit ? "*Der Mann bindet dir mit zwei Streifen Hemd die Rippen. Er sagt: Ich geh nach Süden. Und dass er den Pfad kennt, falls du ihn wieder brauchst.*" : "", state.flags.kaltmauer_verfolgt ? "*Hinter dir, weit oben, ein Horn. Sie wissen, dass einer fehlt.*" : "",
    "*Von hier: Nebelpfad, dann die Kreuzung, dann die Straße nach Lotfild. Ein halber Tag zu Fuß.*", state.flags.kaltmauer_kiste ? "*Dein Messer, dein Geld und deine Rüstung liegen noch dort oben in der Kiste.*" : ""), wahl: haWeiter("leave") }; };
HA_DLG.f_ende_wald = () => { const f = haF(); haFluchtEnde("wald");
  return { face: haSF("Knochenfeld"), text: haT("*Du gehst bergab, dem Rauschen nach. Zweige schlagen dir ins Gesicht. Nach Stunden wird der Wald licht und das Gras hoch, und zwischen den Halmen liegt etwas Weißes. Du stehst am Rand des Knochenfeldes.*",
    f.mit ? "*Der Mann hat dich den Weg über gestützt. Er sagt, er kenne den Fahrweg nach oben, falls du ihn wieder brauchst. Dann geht er nach Süden.*" : "*Du weißt nicht, wie du zu der Burg zurückfindest. Du weißt nur, dass es sie gibt und wie sie heißt.*", "*Von hier: Nebelpfad, dann die Kreuzung, dann die Straße nach Lotfild.*", state.flags.kaltmauer_kiste ? "*Dein Messer, dein Geld und deine Rüstung liegen noch dort oben in der Kiste.*" : ""), wahl: haWeiter("leave") }; };

(() => {
  const btn = document.getElementById("narr-close"); if (!btn) return;
  const basis = btn.onclick;
  btn.onclick = function () {
    const id = state && state.narrator && state.narrator.id;
    const r = basis && basis.apply(this, arguments);
    if (id === "ha_nacht1" && state) haSzene("Die Nacht", "n_start");
    if (id === "ha_morgen" && state) {
      setTimeout(() => {
        if (!state) return;
        if (!bittenState().hof_guertel) { giveBitte("hof_guertel"); render(); }
        const h = haS();
        if (h.res && h.res.haft && !h.fluchtGestartet && !state.dialogue && !state.narrator) { h.fluchtGestartet = true; h.fluchtLaeuft = true; haSachenWeg(); haSzene("Die Zelle", "f_start"); }
      }, 400);
    }
    return r;
  };
})();

// =====================================================================
// Nach der Nacht: Hofzustand (Stufen 1–4), Überlebende, Zeilen. Daten-Tausch mit Originalen; Neues Spiel und Laden stellen zurück.
// =====================================================================
const HA_ORIG = { npcs: {}, locs: {}, guertel: { goal: D.BITTEN.hof_guertel.goal, where: D.BITTEN.hof_guertel.where } };
["hannes", "ailsa", "lene", "oke", "brannoc", "anselm"].forEach((id) => { const n = D.NPCs[id]; HA_ORIG.npcs[id] = JSON.parse(JSON.stringify({ schedule: n.schedule || null, slotTalk: n.slotTalk || null, ortTalk: n.ortTalk || null, talk: n.talk, text: n.text, lines: n.lines })); });
["lotfild_scheune", "lotfild_scheune_innen", "lotfild_werkstatt", "lotfild_werkstatt_innen", "bauernhaus_kueche", "bauernhaus_elternzimmer", "lotfild_bauernhaus", "lotfild_feld", "bauernhaus_wohnzimmer"].forEach((id) => { HA_ORIG.locs[id] = D.LOCATIONS[id].blurb; });
HA_ORIG.art = {}; ["lotfild_scheune", "lotfild_scheune_innen", "lotfild_werkstatt", "lotfild_werkstatt_innen", "lotfild_bauernhaus"].forEach((id) => { HA_ORIG.art[id] = D.LOCATIONS[id].art; });
const haTuer = () => D.LOCATIONS.lotfild_bauernhaus.exits.find((e) => e.id === "bauernhaus_diele");
function haZurueck() {
  Object.entries(HA_ORIG.npcs).forEach(([id, o]) => { const n = D.NPCs[id], c = JSON.parse(JSON.stringify(o));
    ["schedule", "slotTalk", "ortTalk"].forEach((k) => { if (c[k]) n[k] = c[k]; else delete n[k]; }); n.talk = c.talk; n.text = c.text; n.lines = c.lines; });
  Object.entries(HA_ORIG.locs).forEach(([id, b]) => { D.LOCATIONS[id].blurb = b; });
  Object.entries(HA_ORIG.art).forEach(([id, a]) => { D.LOCATIONS[id].art = a; });
  const t = haTuer(); if (t) delete t.locked;
  D.BITTEN.hof_guertel.goal = HA_ORIG.guertel.goal; D.BITTEN.hof_guertel.where = HA_ORIG.guertel.where;
}
const HA_LEER = { morgen: null, vormittag: null, mittag: null, nachmittag: null, abend: null, nacht: null };
function haNachherAnwenden() {
  if (!state) return;
  haZurueck();
  const h = haS(); if (!h.nachtFertig || !h.res) return;
  const R = h.res, N = D.NPCs, L = D.LOCATIONS, alle = (o) => ({ default: Object.assign({}, HA_LEER, o) });
  const wohn = R.hof >= 4 ? "lotfild_bauernhaus" : "bauernhaus_wohnzimmer", kueche = R.hof >= 4 ? "lotfild_bauernhaus" : "bauernhaus_kueche";
  N.hannes.schedule = alle({}); delete N.hannes.ortTalk; delete N.hannes.slotTalk;
  // Oke
  if (R.oke === 0) { N.oke.schedule = alle({}); delete N.oke.slotTalk; }
  else if (R.oke === 1) { N.oke.schedule = alle({ morgen: wohn, vormittag: wohn, mittag: wohn, nachmittag: wohn, abend: wohn, nacht: wohn });
    N.oke.text = "Oke liegt auf der Bank, den Kopf in Leinen gewickelt. Ein Auge ist zugeschwollen.";
    N.oke.slotTalk = { morgen: R.hof >= 2 ? "Das Tor hat gehalten. Bis es gebrannt hat. *Er dreht den Kopf weg.*" : "Sie haben mich nicht mal fertig gemacht. Das ist das Schlimmste daran.", vormittag: "Ich hab sie gesehen. Fünf, sechs, gute Pferde, kein Wappen. Einer redete, die anderen taten.",
      mittag: "Deine Mutter füttert mich wie ein Kind. Sag ihr, ich kann das allein. Sag's ihr nicht.", nachmittag: "Dein Großvater hat gesagt, irgendwann kommt einer und holt es zurück. Ich hab gedacht, er meint den Tod.",
      abend: "Geh nach Aschenstadt. Ich hätte es an deiner Stelle auch getan. Vor vierzig Jahren.", nacht: "*Oke schläft. Er atmet schwer.*" }; }
  else { N.oke.schedule = { default: Object.assign({}, HA_LEER, { morgen: "lotfild_bauernhaus", vormittag: "lotfild_feld", mittag: "lotfild_brunnen", nachmittag: "lotfild_feld", abend: wohn, nacht: wohn }) };
    N.oke.slotTalk = { morgen: "Heu im Kragen, Ruß auf den Stiefeln. Der Tag fängt trotzdem an, ob wir wollen oder nicht.", vormittag: "Ich zieh die Steine allein. Du hast mir gezeigt, dass das geht. Ich hab's trotzdem nicht gern.", mittag: "Wasser ist umsonst. Alles andere nicht mehr.",
      nachmittag: "Dein Großvater hat gesagt, irgendwann kommt einer und holt es zurück. Ich hab gedacht, er meint den Tod.", abend: "Geh nach Aschenstadt. Der Hof steht, solange wir drei hier sind.", nacht: "Hm? Ich schlaf. Was immer es ist, es war früher auch schon da." }; }
  // Ailsa
  if (R.ailsa === 0) { N.ailsa.schedule = alle({}); delete N.ailsa.slotTalk; }
  else { N.ailsa.schedule = alle({ morgen: kueche, vormittag: R.hof >= 2 ? "lotfild_scheune" : "lotfild_apfelbaeume", mittag: kueche, nachmittag: "lotfild_bauernhaus", abend: wohn, nacht: R.hof >= 4 ? "lotfild_bauernhaus" : "bauernhaus_elternzimmer" });
    N.ailsa.text = R.ailsa === 1 ? "Deine Mutter, den linken Arm in einer Schlinge. Sie arbeitet mit dem rechten, schneller als vorher." : "Deine Mutter. Sie hat seit der Nacht nicht geweint. Sie hat auch nicht geschlafen.";
    N.ailsa.slotTalk = { morgen: "Iss. Du brauchst Kraft für den Weg. Ich weiß, dass du gehst. Ich seh's dir an.", vormittag: R.oke === 0 ? "Wir räumen. Oke hätte das nicht liegen lassen. *Sie wirft ein verkohltes Brett auf den Haufen.*" : "Wir räumen. Was noch brennt, kommt auf den Haufen. Was noch gut ist, auch.",
      mittag: "Lene bleibt erst mal hier." + (R.brannoc ? " Brannoc auch." : "") + " Wir halten den Hof. Du holst deinen Vater.", nachmittag: R.wie === "haus" ? "Du hast unterm Bett gelegen. Ich hab dich nicht gesucht. Ich war froh, dass keiner dich gefunden hat. Ich weiß nicht, ob ich dir das verzeihen kann." : "Der Verwalter ist heute vorbeigeritten. Er ist nicht stehengeblieben.",
      abend: "Das Pachtbuch. Dein Vater hat jede Münze eingetragen. Zeig es Rorik. Die Ratsleute glauben Papier mehr als uns.", nacht: "Ich schlaf nicht. Geh du schlafen." }; }
  // Lene (lebt immer)
  const lg = R.lene === "gerettet";
  N.lene.schedule = alle({ morgen: "lotfild_brunnen", vormittag: R.hof >= 2 ? "lotfild_scheune" : "lotfild_scheune_innen", mittag: kueche, nachmittag: "lotfild_apfelbaeume", abend: "lotfild_brunnen" });
  N.lene.slotTalk = { morgen: lg ? "Ich bin gerannt, solange du gerannt bist. Ich hab nicht mehr gedacht." : "Ich hab im Heu gelegen und alles gehört. Du warst nicht da. Ich weiß nicht, wo du warst.",
    vormittag: R.ailsa === 0 ? "Deine Mutter ist tot, und ich hab nichts gemacht. Du auch nicht. Das ist jetzt das, was wir teilen." : "Deine Mutter hat mir einen Becher gegeben, ohne was zu sagen. Das war genug.",
    mittag: R.leneGegen ? "Ich helf hier, bis ich weiß, wohin. Frag nicht, wohin." : "Deine Mutter sagt, du gehst nach Aschenstadt. Nimm Brot mit. Und frag in den Gassen, nicht auf dem Markt.",
    nachmittag: "In der Stadt gibt's ein Haus, die Gütigen Hände. Die helfen Leuten, die alles verloren haben. Sagt man. Vielleicht geh ich da auch mal hin.", abend: "Auf dem Heimweg komm ich an drei Höfen vorbei. Keiner redet mehr mit mir. Die haben Angst, dass es ansteckt." };
  // Brannoc
  const bo = R.hof >= 3 ? "lotfild_brunnen" : R.hof === 2 ? "lotfild_scheune" : "lotfild_werkstatt";
  if (R.brannoc === 0) { N.brannoc.schedule = alle({}); delete N.brannoc.slotTalk; }
  else { N.brannoc.schedule = { default: Object.assign({}, HA_LEER, { morgen: bo, vormittag: bo, mittag: "lotfild_werkstatt", nachmittag: bo, abend: "lotfild_werkstatt" }), sonnrast: Object.assign({}, HA_LEER) };
    if (R.hof >= 3) N.brannoc.schedule.default.mittag = N.brannoc.schedule.default.abend = "lotfild_brunnen";
    N.brannoc.text = R.brannoc === 1 ? "Brannoc, die Hände verbunden, ein Verband am Hals. Er arbeitet trotzdem." : N.brannoc.text;
    N.brannoc.slotTalk = { morgen: R.hof >= 2 ? "Die Balken sind hin. Die Angeln liegen noch in der Asche. Gutes Eisen brennt nicht." : "Das Tor hängt wieder schief. Sie haben es aufgetreten und stehen lassen.", vormittag: R.oke === 0 ? "Ich hab das Grab gemacht. Am Feldrand, beim Steinhaufen. Da stand er gern." : "Ich hab sie nicht gesehen. Ich kam, als alles vorbei war. Ich hör das nicht auf zu denken.",
      mittag: "Ich bleib. Deine Mutter kann den Hof nicht allein wieder aufbauen. Ich auch nicht, aber zu zweit dauert's nur länger.", nachmittag: "Wenn du gehst, nimm den Knüppel mit. Ich hab ihn gemacht. Er hält mehr aus als du.", abend: "Ich putz das Werkzeug. Was soll ich sonst tun." };
    if (R.ailsa === 0) N.brannoc.slotTalk.mittag = "Ich bleib. Wer sonst. Lene und ich können den Hof halten, nicht das Haus."; }
  N.anselm.talk = { start: R.ort === "lotfild_strasse" ? "Du lebst. Gut. Ich hab das Feuer gesehen und den Reitern nicht in den Weg treten können. *Er hebt die Glocke ohne Klöppel.* Damit kann ich nicht mal warnen." : "Ich hab das Feuer von hier gesehen. Ich bin gerannt, aber barfuß ist man langsam. *Er senkt den Kopf.* Wenn du etwas lesen musst, ich kann lesen." };
  // Orte
  if (R.hof === 1) { L.lotfild_scheune.blurb = "Das Tor steht offen. Im Hof liegen Hufspuren." + (R.abl === "tiere" ? " Das Vieh steht verstreut." : "") + " Die Scheune steht noch."; if (R.stapel) L.lotfild_werkstatt.blurb = HA_ORIG.locs.lotfild_werkstatt + " Der Holzstapel daneben ist ein schwarzer Haufen."; }
  if (R.hof >= 2) {
    L.lotfild_scheune.blurb = "Vom Tor stehen nur noch die Pfosten, schwarz und nass. Das Dach ist eingebrochen. Es riecht nach verbranntem Heu.";
    L.lotfild_scheune.art = "locations/hof_ueberfall_scheune_abgebrannt.jpg";
    L.lotfild_scheune_innen.blurb = "Asche bis zu den Knöcheln. Die Balken liegen kreuz und quer. Von der Holzpuppe ist nur der Pfahl übrig.";
  }
  if (R.hof >= 3) {
    L.lotfild_werkstatt.blurb = "Das Dach der Werkstatt ist halb eingestürzt, nur der Schornstein steht. Auf der Werkbank liegt Asche statt Späne.";
    L.lotfild_werkstatt_innen.blurb = "Das Werkzeug liegt verbogen in der Asche. Die Kiste unter der Werkbank steht noch, schwarz und leer.";
  }
  ["lotfild_scheune_innen", "lotfild_werkstatt", "lotfild_werkstatt_innen"].forEach((id) => { const lim = id.startsWith("lotfild_werkstatt") ? 3 : 2; if (R.hof >= lim && HA_BILD_OK["locations/" + id + "_brand.jpg"]) L[id].art = "locations/" + id + "_brand.jpg"; });
  L.bauernhaus_elternzimmer.blurb = "Die Dielen sind aufgerissen, die Kiste liegt aufgebrochen daneben. Das Bett ist umgeworfen. Keiner hat es wieder hingestellt.";
  if (R.hof >= 4) {
    // Ganzes Haus zerstört (Nico 08.12.): Zugang gesperrt, Wiederaufbau offen (Flag hof_haus_zerstoert, später hof_wiederaufbau)
    L.lotfild_bauernhaus.blurb = "Vom Haus stehen nur noch die Außenmauern und der Kamin. Das Dach ist durchgestürzt, die Haustür gibt es nicht mehr. An einem Pfosten steckt ein Papier, mit einem Nagel festgeschlagen. Über dem Hof liegt Rauch." + (R.ailsa === 0 ? " Hinter dem Haus ist frische Erde." : "");
    L.lotfild_bauernhaus.art = "locations/hof_ueberfall_haus_abgebrannt.jpg";
    const t = haTuer(); if (t) t.locked = "Das Dach ist durch die Dielen gestürzt. Hier geht keiner mehr hinein.";
    state.flags.hof_haus_zerstoert = true;
  } else {
    L.lotfild_bauernhaus.blurb = "Die Haustür hängt schief in den Angeln. Daneben ist ein Papier mit einem Nagel ins Holz geschlagen. Über dem Hof liegt Rauch." + (R.ailsa === 0 ? " Hinter dem Haus ist frische Erde." : "");
  }
  const pacht = hatItem("quest_pachtbuch") || (bittenState().hof_guertel || {}).status === "abgeschlossen";
  L.bauernhaus_wohnzimmer.blurb = (R.oke === 1 ? "Auf einer Decke am Boden liegt Oke, den Kopf verbunden. " : "") +
    (pacht ? "Der Nagel am Kamin ist leer." : "Am Kamin hängt das Pachtbuch am Nagel, Ruß auf dem Einband.");
  L.lotfild_feld.blurb = R.oke === 0 ? "Das Korn steht, als wäre nichts gewesen. Am Feldrand, beim Steinhaufen, ist frische Erde aufgeworfen. Ein Brett steckt darin, mit einem O." : HA_ORIG.locs.lotfild_feld;
  if (R.haft && !h.fluchtFertig) { D.BITTEN.hof_guertel.goal = "Du bist auf der Burg Kaltmauer gefangen. Such einen Weg hinaus. Danach: Knochenfeld, Nebelpfad, Die Kreuzung, Die Straße nach Lotfild. " + HA_ORIG.guertel.goal; D.BITTEN.hof_guertel.where = "Burg Kaltmauer; " + HA_ORIG.guertel.where; }
  else if (R.fern) { D.BITTEN.hof_guertel.goal = "Du bist weit vom Hof. Geh zurück nach Lotfild: " + (R.haft ? "Knochenfeld, " : "") + "Nebelpfad, Die Kreuzung, Die Straße. " + HA_ORIG.guertel.goal; D.BITTEN.hof_guertel.where = "Weg nach Lotfild; " + HA_ORIG.guertel.where; }
}
const _loadHA = load;
load = function () {
  const r = _loadHA.apply(this, arguments);
  if (r !== false && state) {
    haS();
    if ((bittenState().hof_aepfel || {}).status === "abgeschlossen" && !bittenState().hof_hilfe) { bittenState().hof_hilfe = { status: "aktiv", schritt: 0, tag: state.day }; }
    haAltstand();
    haNachherAnwenden();
  }
  return r;
};
// Altstand aus Version 1 der Nacht (hof.js 5f7d733): okeTot/ailsaVerletzt/wahl → res; die früheren Vorzeichen und Stufen sind entfallen
function haAltstand() {
  const h = state.hofab; if (!h) return;
  delete h.hinweise; delete h.gewarnt; delete h.stufe; delete h.schuld; if (h.eier) { delete h.eier.henne; delete h.eier.schlafplatz; } delete h.henneGefunden;
  if (h.nachtFertig && !h.res) {
    h.res = { wie: h.wahl === "wehren" ? "kampf" : "haus", oke: h.okeTot ? 0 : 1, ailsa: h.ailsaVerletzt ? 1 : 2, brannoc: 2, hof: 2, ort: state.location, haft: false, lene: "allein", hp: 1, abl: "", mit: "", ziel: "", fern: false, leneGegen: false };
    state.flags.lene_haken = true; state.flags.lene_nacht = "allein";
  }
  if (h.nachtLaeuft && !h.node) h.node = "n_start";
  delete state.flags.hannes_nicht_im_turm;
  if (h.res && h.res.ort === "garnison_zelle") {   // Altstand: Gefangenschaft in der Garnison → Burg Kaltmauer
    h.res.ort = "kaltmauer_zelle"; h.res.hof = Math.max(h.res.hof, 4);
    if (!h.fluchtGestartet) { h.fluchtGestartet = true;
      if (/^(garnison_|kaltmauer_)/.test(state.location)) { state.location = "kaltmauer_zelle"; h.fluchtLaeuft = true; h.node = "f_start"; haSachenWeg(); } else { h.fluchtFertig = true; state.flags.kaltmauer_bekannt = true; } }
  }
  if (h.node && /^z_/.test(h.node)) h.node = "f_start";
  delete state.flags.schuld_eigen; delete state.flags.hof_zeuge;
}
haBurgBilderPruefen();
const _newGameHA = newGame;
newGame = function () { haZurueck(); const r = _newGameHA.apply(this, arguments); if (state) { haS(); persist(); } return r; };

// =====================================================================
// Bitte „Der Gürtel“ (Quest 2 im Konzept)
// =====================================================================
const HA_SPUREN = [
  { key: "guertel", ort: "bauernhaus_elternzimmer", item: "quest_gardeguertel", label: "Gürtel in den Dielen", bild: "items/guertel_abzeichen.jpg", x: 46, y: 76,
    text: "*Zwischen den aufgerissenen Dielen liegt der Gürtel. Breites Leder, an einer Seite angekohlt. Auf der Schnalle ein Speer zwischen zwei Flügeln. Du hast ihn nie gesehen. Dein Vater schon.*",
    label4: "Gürtel im Schutt", text4: "*Im Schutt unter dem Fenster der Elternkammer liegt der Gürtel, vom Feuer geschwärzt. Die Schnalle ist blank geblieben: ein Speer zwischen zwei Flügeln. Du hast ihn nie gesehen. Dein Vater schon.*", x4: 36, y4: 82 },
  { key: "brief", ort: "lotfild_bauernhaus", item: "quest_schuldbrief", label: "Papier an der Tür", label4: "Papier am Pfosten", bild: "ui/schriftrolle.jpg", x: 54, y: 58,
    text: "*Du ziehst den Nagel aus der Tür. Eine Abschrift des Schuldbriefs. Viele Zahlen, ein Name, unten ein rotes Siegel.*" },
  { key: "pacht", ort: "bauernhaus_wohnzimmer", item: "quest_pachtbuch", label: "Pachtbuch vom Nagel", bild: "ui/schriftrolle.jpg", x: 30, y: 46, x4: 68, y4: 72, label4: "Pachtbuch am Kamin",
    text4: "*Vom Haus steht nur der Kamin. Am Nagel hängt das Pachtbuch, an den Ecken verkohlt. Die letzte Seite in der Schrift deines Vaters: Pacht bezahlt. Datum. Sein Zeichen.*",
    text: "*Du nimmst das Pachtbuch vom Nagel. Die letzte Seite in der Schrift deines Vaters: Pacht bezahlt. Datum. Sein Zeichen.*" }
];
function haSpurKlick(i) {
  const s = HA_SPUREN[i], h = haS(); h.spuren = h.spuren || {};
  if (!bitteAktiv("hof_guertel") || h.spuren[s.key]) return;
  h.spuren[s.key] = true; state.inventory.push(s.item); advanceMin(5); log(D.ITEMS[s.item].name + " eingesteckt.");
  bitteZaehlen("hof_guertel", 0, 1); haNachherAnwenden();
  haSzene(haSpurLabel(s), "g_spur:" + i);
}
HA_SPUREN.forEach((s, i) => { HA_DLG["g_spur:" + i] = () => ({ text: haHausWeg() && s.text4 ? s.text4 : s.text }); });
function haHausWeg() { const R = state && state.hofab && state.hofab.res; return !!(R && R.hof >= 4); }
const haSpurLabel = (s) => (haHausWeg() && s.label4) || s.label;
const haSpurOrt = (s) => (haHausWeg() && s.text4 ? "lotfild_bauernhaus" : s.ort);
haOpt("anselm", "Könnt Ihr das lesen?", () => bitteAktiv("hof_guertel") && bitteSchritt("hof_guertel") === 1, "g_anselm");
HA_DLG.g_anselm = () => {
  bitteSchrittSetzen("hof_guertel", 2);
  const f = state.flags;
  return { text: haT("*Bruder Anselm nimmt das Papier und hält es schräg ins Licht.*", "Ein Schuldbrief vom Zahlhaus. Das Siegel ist echt, Waage über Turm. Hundertvierzig Gold auf Hannes von Lotfild, fällig seit einem Jahr.",
    "Aber kein Zahlhaus schickt Reiter bei Nacht. Das hier hat einer an die Tür geschlagen, damit die Nachbarn Pfändung denken und nicht Überfall.",
    "*Dann sieht er den Gürtel. Er wird still.*", "Speer zwischen zwei Flügeln. Das war das Zeichen der anderen Seite im Krieg. Es ist nach dem Frieden verboten worden. Wer es trägt, will, dass man es wieder sieht.",
    "Dein Großvater hat nie davon erzählt. Ob er es mitgenommen hat oder verdient, weiß ich nicht.",
    f.dorian_name ? "Du sagst, sie haben Dorian genannt? *Er schweigt.* Den Namen sag in der Stadt nicht laut." : "", f.kaltmauer_bekannt ? "Kaltmauer? Die alte Burg im Wald. Die steht seit dem Krieg leer, hieß es. Wenn dort wieder Feuer brennen, ist der Krieg nicht vorbei, nur still." : "", f.kerrick_kennt ? "Ein Mann mit einer Narbe über dem Mund kennt jetzt dein Gesicht? Dann sieh dich um, wenn du in die Stadt gehst." : "",
    "*Er gibt dir das Papier zurück.* Aber der Stempel ist echt. Wer ihn gesetzt hat, hat ihn geliehen oder gekauft. Und ob die Schuld echt ist, weiß nur einer, der das Pachtbuch lesen kann und es auch darf. Geh zu Rorik in den Dorfrat."),
    wahl: [["Warum sollte der Brief falsch sein?", "g_anselm_a"], ["Ich gehe zu Rorik.", "g_anselm_b"]] };
};
HA_DLG.g_anselm_a = () => ({ text: "Weil dein Vater keine Schulden hatte. Ich hab ihn jede Woche gesehen. Ein Mann mit Schulden schaut auf die Straße. Dein Vater hat aufs Feld geschaut." });
HA_DLG.g_anselm_b = () => ({ text: "Die Ratshalle ist in Unterorten. Rorik redet langsam. Lass ihn. Was er langsam sagt, gilt." });
haOpt("oke", "Der Gürtel gehörte meinem Großvater.", () => haS().nachtFertig && hatItem("quest_gardeguertel") && D.NPCs.oke.slotTalk && !haS().okeGuertel, "g_oke");
HA_DLG.g_oke = () => { haS().okeGuertel = true; return { text: haT("*Oke sieht lange auf die Schnalle.*", "Er kam zurück und fasste den Pflug an, als hätte er Schuld daran. Er hat nie gesagt, woran.", "Jeden Herbst ging er allein zum Knochenfeld. Mähen, hat er gesagt. Da wächst nichts, was man mähen kann.") }; };
haOpt("rorik", "Das Pachtbuch von Lotfild.", () => bitteAktiv("hof_guertel") && bitteSchritt("hof_guertel") === 2 && hatItem("quest_pachtbuch"), "g_rorik");
HA_DLG.g_rorik = () => ({ text: haT("*Rorik nimmt das Pachtbuch, schlägt die letzte Seite auf und legt den Schuldbrief daneben. Er liest beides zweimal. Selene sieht ihm über die Schulter.*",
  "Lotfild hat bezahlt. Jedes Jahr, bis zur letzten Ernte. Der Verwalter hat es gegengezeichnet, hier.",
  "*Er tippt auf das Siegel.* Und das hier ist ein Stempel vom Zahlhaus. Echt. Auf einer Schuld, die es nicht gibt.", "Eine Lüge mit einem echten Stempel. Den leiht man nicht aus Versehen. Wer ihn geliehen hat, sitzt im Zahlhaus in Aschenstadt oder kennt dort einen, der Stempel verkauft.",
  "*Er schiebt dir das Buch zurück.* Der Rat kann darüber reden. Das dauert. Wenn du schneller sein willst, musst du in die Stadt. Frag in Maeras Schenke nach den Söldnern, die da Wein bezahlt haben. Dann in Aschenstadt: Zahlhaus und die Gassen, wo man Stempel kauft."),
  wahl: [["Dann gehe ich in die Stadt.", "g_rorik_a"], ["Der Rat soll reden. Ich gehe trotzdem.", "g_rorik_b"]] });
HA_DLG.g_rorik_a = () => { haGuertelFertig(); return { text: "Dann geh über die Kreuzung und den Nebelpfad. Und zeig das Buch dort keinem, der mit Stempeln handelt." }; };
HA_DLG.g_rorik_b = () => { haGuertelFertig(); bumpBond("rorik", 2, { source: "bitte" }); return { text: "*Rorik nickt langsam.* Gut. Ich schreib es auf. Was aufgeschrieben ist, kann man später nicht mehr wegreden." }; };
function haGuertelFertig() { const h = haS(); h.spurStadt = true; state.flags.spur_aschenstadt = true; haFertig("hof_guertel"); log("Neue Spur: Maeras Schenke in Unterorten, dann Aschenstadt: wer dort Zahlhaus-Stempel verleiht oder verkauft."); }
// Abschied: bei Ailsa, wenn sie lebt, sonst bei Lene (lebt immer)
haOpt("ailsa", "Ich gehe nach Aschenstadt.", () => haS().nachtFertig && haS().res && haS().res.ailsa > 0 && haS().spurStadt && !haS().abschied && !haNacht(), "g_abschied");
HA_DLG.g_abschied = () => { haS().abschied = true; state.inventory.push("glutphiole");
  return { text: haT("*Deine Mutter wickelt Brot in ein Tuch und legt eine Phiole dazu.*", "Ich weiß. *Sie hält dir das Bündel hin.* Komm nicht ohne ihn zurück. Und komm nicht tot zurück. Beides, hörst du?",
    "*Sie dreht sich weg, bevor du antworten kannst.*") }; };
haOpt("lene", "Ich gehe nach Aschenstadt.", () => haS().nachtFertig && haS().res && haS().res.ailsa === 0 && haS().spurStadt && !haS().abschied && !haNacht(), "g_abschied_lene");
HA_DLG.g_abschied_lene = () => { haS().abschied = true; state.inventory.push("glutphiole"); const g = haS().res.lene === "gerettet";
  return { text: haT("*Lene packt Brot in ein Tuch und legt eine Phiole dazu.*", g ? "Deine Mutter hätte dir das mitgegeben. Nimm's. Komm zurück, ich halte hier die Stellung." : "Deine Mutter hätte dir das mitgegeben. Nimm's. Ich will dir nichts schuldig bleiben.",
    "*Sie sieht an dir vorbei zum Gatter.*") }; };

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
  if (loc === "lotfild_scheune_innen" && bittenState().hof_puppe && !h.nachtFertig) haRunde(scene, { x: 42, y: 80, label: "Holzpuppe", bild: "items/holzpuppe.jpg", klick: haPuppeKlick, cls: "ha-puppe" });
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
    HA_SPUREN.forEach((s, i) => { if (haSpurOrt(s) === loc && bitteAktiv("hof_guertel") && !(h.spuren || {})[s.key]) haRunde(scene, { x: haHausWeg() && s.x4 ? s.x4 : s.x, y: haHausWeg() && s.y4 ? s.y4 : s.y, label: haSpurLabel(s), bild: s.bild, klick: () => haSpurKlick(i), cls: "ha-spur" }); });
    if (loc === "lotfild_feld" && h.res && h.res.oke === 0) haRunde(scene, { x: 86, y: 78, label: "Okes Grab", klick: () => haSzene("Okes Grab", "grab", "locations/grab_feldrand.jpg"), cls: "ha-grab" });
    if (loc === "lotfild_bauernhaus" && h.res && h.res.ailsa === 0) haRunde(scene, { x: 84, y: 76, label: "Ailsas Grab", klick: () => haSzene("Ailsas Grab", "grab_ailsa", "locations/grab_feldrand.jpg"), cls: "ha-grab" });
  }
});
HA_DLG.grab_ailsa = () => ({ text: "*Hinter dem Haus, unter dem Fenster der Küche, ist frische Erde. Ein Brett steckt darin, mit einem A. Brannoc oder Lene hat es gemacht. Daneben liegt ein Büschel Kräuter, die sie nie weggeworfen hätte.*" });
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
function haVerbrannt(loc) { const R = state.hofab && state.hofab.nachtFertig && state.hofab.res; if (!R) return false;
  if (HA_BILD_OK["locations/" + loc + "_brand.jpg"]) return false;
  return (R.hof >= 2 && loc === "lotfild_scheune_innen") || (R.hof >= 3 && ["lotfild_werkstatt", "lotfild_werkstatt_innen"].includes(loc)); }
let haFleeText = null;
const _renderHA = render;
let haFlTimer = null;
render = function () {
  if (state) haBurgPfad();
  const r = _renderHA.apply(this, arguments);
  if (!state) return r;
  const sc = document.getElementById("scene"); if (sc) sc.classList.toggle("ha-verbrannt", haVerbrannt(state.location));
  const fb = document.getElementById("btn-flee");
  if (fb) { if (haFleeText === null) haFleeText = fb.textContent; fb.textContent = state.inCombat && state.combat && state.combat.id === "holzpuppe" ? "Aufhören" : haFleeText; }
  if (state.hofab) {
    const h = state.hofab;
    if (bitteAktiv("hof_puppe") && bitteSchritt("hof_puppe") === 0 && (weaponOf("waffeL") || weaponOf("schild"))) bitteSchrittSetzen("hof_puppe", 1);
    if (h.vaterMorgen && !h.nachtFertig) haNachtPruefen();
    if (h.fluchtLaeuft && !haFlTimer && !state.dialogue && !state.narrator && !state.inCombat && !state.trading) haFlTimer = setTimeout(() => { haFlTimer = null; if (state && state.hofab && state.hofab.fluchtLaeuft && !state.dialogue && !state.narrator) { if (!String(D.LOCATIONS[state.location] && D.LOCATIONS[state.location].region) .startsWith("kaltmauer")) state.location = "kaltmauer_zelle"; haSzene("Die Burg", state.hofab.node || "f_start"); } }, 30);
  }
  return r;
};
