// =====================================================================
// hof.js · Abschluss des Hof-Abschnitts (08.12.2026, Freigabe Nico zu Akt-1-Konzept v3.1)
// Wächst auf den Bestand auf (wachsen statt neu): eigene Datei nach debug.js, keine Änderung an app.js/systeme.js/delta.js.
// Inhalt: Sammelbitte „Hilfe auf dem Hof“ + fünf Hof-Bitten (Puppe, Steine, Herdholz, Eier, Tor),
// Hannes' Satz „Morgen früh …“, die Nacht auf dem Hof (Kämpfen→Gefangennahme, Verstecken, Fliehen mit Entscheidungen; Hofstufen 1–4, sechs Landeorte, Lene lebt immer), der zerstörte Hof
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
// Bestandszeile „Eine Henne fehlt …“ entfällt (Nico 08.12.): kein Vorzeichen, keine fehlende Henne
D.NPCs.lene.slotTalk.vormittag = "Die Hühner legen, wo sie wollen. Ich such jeden Tag und finde nie dieselben Nester.";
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
  if (/^(n_|z_)/.test(id) && id !== "n_ende" && state.hofab && state.hofab.nachtLaeuft) state.hofab.node = id;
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
// Kämpfen endet in der Garnison (Zelle). Verstecken oder Fliehen in mehreren Stufen. Lene überlebt immer.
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
    "Widerstand gegen einen gesiegelten Eintreiber. *Er sagt es ohne Eile, wie einen Eintrag.* Das bezahlt die Garnison mit einer Zelle. Bringt ihn weg. Nicht zum Bauern.",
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
  const r = { oke: 0, ailsa: 0, brannoc: 2, hof: 2, ort: "bauernhaus_meinzimmer", haft: false, lene: "allein", hp: 1, wie: n.wie, abl: n.abl || "", mit: n.mit || "", ziel: n.ziel || "" };
  if (n.wie === "kampf") { r.haft = true; r.ort = "garnison_zelle"; r.ailsa = puppe ? 1 : 0; r.brannoc = 1; r.hof = 4; r.hp = 0.25; }
  else if (n.wie === "haus") { r.hof = 3; r.ort = "bauernhaus_meinzimmer"; }
  else if (n.wie === "scheune") { r.oke = tor ? 2 : 1; r.lene = "gerettet"; r.hof = 3; r.ort = "lotfild_feld"; r.hp = eier ? 1 : 0.5; }
  else {
    if (n.abl === "tiere") { r.ailsa += 1; r.hof = 1; }
    if (n.abl === "feuer") { r.ailsa += 1; r.hof = holz ? 2 : 3; r.brannoc = 1; }
    if (n.abl === "ruf") { r.oke += 1 + (tor ? 1 : 0); r.hof = 3; }
    if (n.mit === "oke") { r.oke += 1; r.lene = "gerettet"; }
    if (n.mit === "ailsa") { r.ailsa += 1; r.hp = 0.5; }
    if (n.abl === "feuer" && r.hof === 3 && r.oke === 0) r.brannoc = 0;
    r.oke = cl(r.oke); r.ailsa = cl(r.ailsa);
    r.ort = { feld: "lotfild_feld", teich: "lotfild_teich", strasse: "lotfild_strasse", dorf: "dorfzentrum" }[n.ziel] || "lotfild_feld";
    if (n.ziel === "feld" && !steine) r.hp = Math.min(r.hp, 0.75);
  }
  r.fern = r.ort === "garnison_zelle" || r.ort === "dorfzentrum";
  r.leneGegen = r.lene === "allein" && (r.oke === 0 || r.ailsa === 0);
  return r;
}
const HA_LAND = {
  garnison_zelle: "Du wachst in einer Zelle auf. Faules Stroh, ein Eimer, ein Fensterschlitz. Das Handgelenk ist dick, die Lippe aufgeplatzt. Was auf dem Hof geschehen ist, weißt du nicht. Der Weg nach Lotfild: aus der Garnison, über den Nebelpfad zur Kreuzung, dann die Straße.",
  bauernhaus_meinzimmer: "Es wird hell. Du kriechst unter dem Bett hervor. Im Haus ist es still.",
  lotfild_feld: "Du liegst im nassen Korn und siehst zu, wie das Feuer in der Scheune nachlässt.",
  lotfild_teich: "Im Morgengrauen kommst du aus dem Schilf. Die Finger sind blau.",
  lotfild_strasse: "Du sitzt hinter dem Wegstein. Bruder Anselm hat dir seine Kutte um die Schultern gelegt und sagt nichts.",
  dorfzentrum: "Du sitzt am Brunnen in Unterorten. Eine Frau reicht dir Wasser, ohne zu fragen. Nach Lotfild sind es Stunden zurück: Nebelpfad, Kreuzung, die Straße."
};
function haMorgenText(h) {
  const r = h.res, hofT = ["", "Das Haus ist aufgerissen, die Scheune steht noch. Das Vieh läuft frei im Hof.", "Die Scheune ist abgebrannt. Das Haus ist aufgerissen, die Kammer ausgeräumt.",
    "Scheune und Werkstatt sind abgebrannt. Das Haus ist aufgerissen.", "Scheune und Werkstatt sind abgebrannt, die Küche ist ausgebrannt. Das Haus ist aufgerissen."][r.hof];
  const lene = r.lene === "gerettet" ? "Lene war bei dir. Sie hält sich an ihrem eigenen Ärmel fest." : (r.ort === "bauernhaus_meinzimmer" ? "Lene kommt mit Stroh im Haar aus den Trümmern. Sie hat alles gehört." : "Als du zum Hof zurückgehst, kommt Lene dir entgegen, Stroh im Haar. Sie hat alles gehört.");
  const einzel = r.fern ? "Dein Vater ist fort. Was vom Hof übrig ist, siehst du erst, wenn du zurück bist." :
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
  log("Die Angreifer haben deinen Vater mitgenommen.");
  persist(); render();
  return "";
};
// Gefängnis: Zelle in der Garnison (Aschenstadt). Der Vater ist woanders (Haus ohne Banner, siehe Konzept Quest 5/6).
HA_DLG.z_1 = () => ({ text: haT("*Morgenlicht im Fensterschlitz. Ein Schlüssel dreht sich. Ein Wärter, den Helm unterm Arm, sieht dich an wie ein Paket, das falsch geliefert wurde.*",
  "Nachts eingeliefert, von Männern mit einem Siegel. Wegen Widerstand. Im Buch steht kein Name, nur Zelle drei. *Er zuckt mit den Schultern.* Der Hauptmann will keinen im Kerker, den keiner abholt. Du kannst gehen."),
  wahl: [["Nach meinem Vater fragen.", "z_2"], ["Schweigend gehen.", "z_3"]] });
HA_DLG.z_2 = () => { state.flags.hannes_nicht_im_turm = true; return { text: haT("Hannes von Lotfild? Hier nicht. Den Schuldturm hab ich im Kopf, da sitzt keiner dieses Namens. Wer ihn mitgebracht hat, hat ihn woanders abgeliefert.", "*Er sieht zur Tür.* Sag das nicht laut. Und frag nicht mich."), wahl: haWeiter("leave") }; };
HA_DLG.z_3 = () => ({ text: "*Er wartet, bis du an ihm vorbei bist. Der Kerker riecht nach nassem Stein. Der Ausgang ist dort, wo die Wachen sitzen.*", wahl: haWeiter("leave") });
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
        if (h.res && h.res.haft && !h.zelleGesehen && !state.dialogue && !state.narrator) { h.zelleGesehen = true; haSzene("Die Zelle", "z_1"); }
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
function haZurueck() {
  Object.entries(HA_ORIG.npcs).forEach(([id, o]) => { const n = D.NPCs[id], c = JSON.parse(JSON.stringify(o));
    ["schedule", "slotTalk", "ortTalk"].forEach((k) => { if (c[k]) n[k] = c[k]; else delete n[k]; }); n.talk = c.talk; n.text = c.text; n.lines = c.lines; });
  Object.entries(HA_ORIG.locs).forEach(([id, b]) => { D.LOCATIONS[id].blurb = b; });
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
  else { N.ailsa.schedule = alle({ morgen: kueche, vormittag: R.hof >= 2 ? "lotfild_scheune" : "lotfild_apfelbaeume", mittag: kueche, nachmittag: "lotfild_bauernhaus", abend: wohn, nacht: "bauernhaus_elternzimmer" });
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
  if (R.hof === 1) L.lotfild_scheune.blurb = "Das Tor steht offen. Im Hof liegen Hufspuren, das Vieh steht verstreut. Die Scheune steht noch.";
  if (R.hof >= 2) {
    L.lotfild_scheune.blurb = "Vom Tor stehen nur noch die Pfosten, schwarz und nass. Das Dach ist eingebrochen. Es riecht nach verbranntem Heu.";
    L.lotfild_scheune_innen.blurb = "Asche bis zu den Knöcheln. Die Balken liegen kreuz und quer. Von der Holzpuppe ist nur der Pfahl übrig.";
  }
  if (R.hof >= 3) {
    L.lotfild_werkstatt.blurb = "Das Dach der Werkstatt ist halb eingestürzt, nur der Schornstein steht. Auf der Werkbank liegt Asche statt Späne.";
    L.lotfild_werkstatt_innen.blurb = "Das Werkzeug liegt verbogen in der Asche. Die Kiste unter der Werkbank steht noch, schwarz und leer.";
  }
  if (R.hof >= 4) {
    L.bauernhaus_kueche.blurb = "Die Wände sind schwarz bis zur Decke, der Herd steht allein. Es riecht nach nassem Ruß. Das Brot ist weg.";
  }
  L.bauernhaus_elternzimmer.blurb = "Die Dielen sind aufgerissen, die Kiste liegt aufgebrochen daneben. Das Bett ist umgeworfen. Keiner hat es wieder hingestellt.";
  L.lotfild_bauernhaus.blurb = "Die Haustür hängt schief in den Angeln. Daneben ist ein Papier mit einem Nagel ins Holz geschlagen. " + (R.hof >= 4 ? "Aus den Küchenfenstern ist Ruß geschlagen. " : "") + "Über dem Hof liegt Rauch." + (R.ailsa === 0 ? " Hinter dem Haus ist frische Erde." : "");
  const pacht = hatItem("quest_pachtbuch") || (bittenState().hof_guertel || {}).status === "abgeschlossen";
  L.bauernhaus_wohnzimmer.blurb = (R.hof >= 4 ? "Die Bank ist halb verkohlt, die Decke hängt durch. " : "") + (R.oke === 1 ? "Auf einer Decke am Boden liegt Oke, den Kopf verbunden. " : "") +
    (pacht ? "Der Nagel am Kamin ist leer." : "Am Kamin hängt das Pachtbuch am Nagel, Ruß auf dem Einband" + (R.hof >= 4 ? ", an den Ecken angekohlt." : "."));
  L.lotfild_feld.blurb = R.oke === 0 ? "Das Korn steht, als wäre nichts gewesen. Am Feldrand, beim Steinhaufen, ist frische Erde aufgeworfen. Ein Brett steckt darin, mit einem O." : HA_ORIG.locs.lotfild_feld;
  if (R.fern) { D.BITTEN.hof_guertel.goal = "Du bist weit vom Hof. Geh zurück nach Lotfild: Nebelpfad, Die Kreuzung, Die Straße. " + HA_ORIG.guertel.goal; D.BITTEN.hof_guertel.where = "Weg nach Lotfild; " + HA_ORIG.guertel.where; }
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
  delete state.flags.schuld_eigen; delete state.flags.hof_zeuge;
}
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
  bitteSchrittSetzen("hof_guertel", 2);
  const f = state.flags;
  return { text: haT("*Bruder Anselm nimmt den Brief und hält ihn schräg ins Licht.*", "Ein Schuldbrief vom Zahlhaus. Das Siegel ist echt, Waage über Turm. Hundertvierzig Gold auf Hannes von Lotfild, fällig seit einem Jahr.",
    "*Dann sieht er den Gürtel. Er wird still.*", "Das ist eine Schnalle der Leibgarde. Die Krone mit drei Zacken. Die tragen nur die, die den Fürsten selbst bewachen. Oder bewacht haben.",
    "Schuldner vom Zahlhaus bringen sie in den Schuldturm. Der steht in der Garnison in Aschenstadt.",
    f.dorian_name ? "Du sagst, sie haben Dorian genannt? *Er schweigt.* Den Namen sag in der Stadt nicht laut." : "", f.kerrick_kennt ? "Ein Mann mit einer Narbe über dem Mund kennt jetzt dein Gesicht? Dann bleib dem Tor der Garnison fern, solange du kannst." : "",
    "*Er gibt dir den Brief zurück.* Aber ob die Schuld echt ist, weiß nur einer, der das Pachtbuch lesen kann und es auch darf. Geh zu Rorik in den Dorfrat."),
    wahl: [["Warum sollte der Brief falsch sein?", "g_anselm_a"], ["Ich gehe zu Rorik.", "g_anselm_b"]] };
};
HA_DLG.g_anselm_a = () => ({ text: "Weil dein Vater keine Schulden hatte. Ich hab ihn jede Woche gesehen. Ein Mann mit Schulden schaut auf die Straße. Dein Vater hat aufs Feld geschaut." });
HA_DLG.g_anselm_b = () => ({ text: "Die Ratshalle ist in Unterorten. Rorik redet langsam. Lass ihn. Was er langsam sagt, gilt." });
haOpt("oke", "Der Gürtel gehörte meinem Großvater.", () => haS().nachtFertig && hatItem("quest_gardeguertel") && D.NPCs.oke.slotTalk && !haS().okeGuertel, "g_oke");
HA_DLG.g_oke = () => { haS().okeGuertel = true; return { text: haT("*Oke sieht lange auf die Schnalle.*", "Er kam zurück und fasste den Pflug an, als hätte er Schuld daran. Er hat nie gesagt, woran.", "Jeden Herbst ging er allein zum Knochenfeld. Mähen, hat er gesagt. Da wächst nichts, was man mähen kann.") }; };
haOpt("rorik", "Das Pachtbuch von Lotfild.", () => bitteAktiv("hof_guertel") && bitteSchritt("hof_guertel") === 2 && hatItem("quest_pachtbuch"), "g_rorik");
HA_DLG.g_rorik = () => ({ text: haT("*Rorik nimmt das Pachtbuch, schlägt die letzte Seite auf und legt den Schuldbrief daneben. Er liest beides zweimal. Selene sieht ihm über die Schulter.*",
  "Lotfild hat bezahlt. Jedes Jahr, bis zur letzten Ernte. Der Verwalter hat es gegengezeichnet, hier.",
  "*Er tippt auf das Siegel.* Und das hier ist ein Stempel vom Zahlhaus. Echt. Auf einer Schuld, die es nicht gibt.", "Eine Lüge mit einem echten Stempel. So was macht keiner aus Versehen.",
  "*Er schiebt dir das Buch zurück.* Der Rat kann darüber reden. Das dauert. Wenn du schneller sein willst, musst du in die Stadt. Frag in Maeras Schenke nach den Söldnern, die da Wein bezahlt haben. Dann zur Garnison."),
  wahl: [["Dann gehe ich in die Stadt.", "g_rorik_a"], ["Der Rat soll reden. Ich gehe trotzdem.", "g_rorik_b"]] });
HA_DLG.g_rorik_a = () => { haGuertelFertig(); return { text: "Dann geh über die Kreuzung und den Nebelpfad. Und zeig das Buch dort keinem, der ein Siegel trägt." }; };
HA_DLG.g_rorik_b = () => { haGuertelFertig(); bumpBond("rorik", 2, { source: "bitte" }); return { text: "*Rorik nickt langsam.* Gut. Ich schreib es auf. Was aufgeschrieben ist, kann man später nicht mehr wegreden." }; };
function haGuertelFertig() { const h = haS(); h.spurStadt = true; state.flags.spur_aschenstadt = true; haFertig("hof_guertel"); log("Neue Spur: Maeras Schenke in Unterorten, dann der Schuldturm in der Garnison von Aschenstadt."); }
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
    if (loc === "lotfild_feld" && h.res && h.res.oke === 0) haRunde(scene, { x: 86, y: 78, label: "Okes Grab", klick: () => haSzene("Okes Grab", "grab"), cls: "ha-grab" });
    if (loc === "lotfild_bauernhaus" && h.res && h.res.ailsa === 0) haRunde(scene, { x: 84, y: 76, label: "Ailsas Grab", klick: () => haSzene("Ailsas Grab", "grab_ailsa"), cls: "ha-grab" });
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
  return (R.hof >= 2 && ["lotfild_scheune", "lotfild_scheune_innen"].includes(loc)) || (R.hof >= 3 && ["lotfild_werkstatt", "lotfild_werkstatt_innen"].includes(loc)) || (R.hof >= 4 && ["bauernhaus_kueche", "bauernhaus_wohnzimmer"].includes(loc)); }
let haFleeText = null;
const _renderHA = render;
render = function () {
  const r = _renderHA.apply(this, arguments);
  if (!state) return r;
  const sc = document.getElementById("scene"); if (sc) sc.classList.toggle("ha-verbrannt", haVerbrannt(state.location));
  const fb = document.getElementById("btn-flee");
  if (fb) { if (haFleeText === null) haFleeText = fb.textContent; fb.textContent = state.inCombat && state.combat && state.combat.id === "holzpuppe" ? "Aufhören" : haFleeText; }
  if (state.hofab) {
    const h = state.hofab;
    if (bitteAktiv("hof_puppe") && bitteSchritt("hof_puppe") === 0 && (weaponOf("waffeL") || weaponOf("schild"))) bitteSchrittSetzen("hof_puppe", 1);
    if (h.vaterMorgen && !h.nachtFertig) haNachtPruefen();
  }
  return r;
};
