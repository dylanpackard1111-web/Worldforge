# WorldForge — 431 BCE Greek alliance coverage audit (G45)

**Status:** research/audit only. No campaign mechanics, playable powers, starting war, or economy values are changed by this document.

## Purpose

Audit the opening political map against Thucydides, *History of the Peloponnesian War* 2.9. Keep four concepts separate:

1. **Playable polity** — one of the scenario's fourteen simulated powers.
2. **Named allied community** — a city or people named by the source, shown as a map site where appropriate.
3. **Regional tributary/alliance group** — a broad geographic grouping, not a single city-state.
4. **Neutral, friendly to both, or truce-bound** — not an opening ally merely because it has relations with a belligerent.

The source is an account of the allies each side had **when the war began**. It is not a complete census of every Greek community or a claim that every named group should become a separate playable state.

## Source baseline

Thucydides 2.9.2–3 describes Sparta's side as all Peloponnesians south/within the Isthmus except the Argives and Achaeans (with Pellene the exception among Achaean cities at first), plus Megarians, Locrians, Boeotians, Phocians, Ambraciots, Leucadians and Anactorians. It also distinguishes naval, cavalry and infantry contributions.

Thucydides 2.9.4–5 describes Athens' side as Chians, Lesbians, Plataeans, the Messenians at Naupactus, most Acarnanians, Corcyraeans and Zacynthians, plus tributary communities across coastal Caria and adjacent Dorian towns, Ionia, the Hellespont, Thracian coastal towns, eastern islands between the Peloponnese and Crete, and the Cyclades except Melos and Thera. Chios, Lesbos and Corcyra furnished ships; the others furnished infantry and money.

Primary text:
- Perseus, Crawley translation, 2.9: https://beta.perseus.tufts.edu/urn:cts:greekLit:tlg0003.tlg001.perseus-eng6/chapter:2.9/
- Perseus, Smith translation, 2.9: https://beta.perseus.tufts.edu/urn:cts:greekLit:tlg0003.tlg001.1st1K-eng1/chapter:2.9/

## Coverage in the current scenario

The following is a coverage audit of the current `main` data after G44, not a proposal to turn every row into a separate playable polity.

| Thucydidean group | Current representation | Audit result |
|---|---|---|
| Spartan Peloponnesian allies south of the Isthmus, excluding Argos and most Achaeans | Sparta, Corinth, Sicyon, Elis/Olympia and Pellene are represented; other communities are subsumed by the source's regional collective description | Partial: do not infer every Peloponnesian community has its own marker |
| Argives | Argos is a playable polity, not an opening ally; a separate thirty-year truce with Sparta is recorded | Correct distinction to preserve |
| Achaeans / Pellene | Pellene map site; note distinguishes Pellene's initial participation from the other Achaeans' friendly neutrality | Covered by G44 |
| Megarians | Megara map site | Named community represented |
| Boeotians | Thebes is playable as the Boeotian League; Plataea is a separate Athenian-aligned site | Broad league represented; avoid implying Thebes alone exhausts Boeotia |
| Locrians and Phocians | Opus (Locris) and Phocis regional marker | Covered by G44, with Phocis explicitly regional |
| Ambraciots, Leucadians, Anactorians | Ambracia, Leucas and Anactorium map sites | Named communities represented |
| Sicyonians and Eleans (naval contributors named in 2.9.3) | Sicyon and Elis/Olympia map sites | Represented |
| Chians and Lesbians | Chios and Mytilene (Lesbos) map sites | Represented; Mytilene is a city marker, not the whole island's polity |
| Plataeans | Plataea map site | Represented |
| Messenians at Naupactus | Naupactus map site | Represented |
| Most Acarnanians | No dedicated Acarnanian regional marker identified in current site list | Gap: regional marker or label could clarify this |
| Corcyraeans and Zacynthians | Corcyra is playable; Zacynthus is a map site | Represented |
| Coastal Caria and adjacent Dorian towns | No dedicated regional marker identified | Gap |
| Ionia | Miletus is a named city/site; no regional Ionia marker identified | Partial: one city does not represent the whole region |
| Hellespont | Byzantium is represented, but it is at the Bosporus and does not stand for all Hellespontine communities | Partial |
| Thracian coastal towns | Potidaea and Amphipolis are map sites; no general coastal-Thrace marker identified | Partial |
| Eastern islands and Cyclades except Melos and Thera | Melos is explicitly marked neutral; no collective allied-islands marker identified | Gap: avoid labelling Melos or Thera as Athenian allies |

## Important political distinctions

- **Argos:** do not add it to either opening belligerent side or the opening formal alliance list. Its truce with Sparta is represented separately. Thucydides later discusses that thirty-year truce nearing expiry in 5.14: https://beta.perseus.tufts.edu/urn:cts:greekLit:tlg0003.tlg001.perseus-eng2/chapter:5.14/
- **Achaeans:** the source says they were friendly with both sides at the opening, with Pellene the initial exception. Do not label all Achaea as a Spartan ally at the opening.
- **Pellene:** the G44 marker correctly records the exception without creating a playable Achaean state.
- **Athens' tribute regions:** these are subject/tributary communities, not a single unified independent country. A regional map label is safer than a fabricated polity.
- **Persia, Macedon, the Odrysian kingdom, Syracuse, Carthage, Rome, Veii and Scythia:** these are wider Mediterranean powers in the current scenario. Their presence should not be confused with the explicit Greek alliance list in 2.9.

## Recommended next implementation (not yet applied)

1. Add carefully labelled **regional** map markers/labels for Acarnania, coastal Caria and adjacent Dorian towns, Ionia, the Hellespont, the Thracian coast, and the eastern Aegean/Cycladic island group.
2. Each regional marker must say that it is a broad representative location, not a city, capital, border or independent polity.
3. Keep Melos and Thera explicitly outside the Athenian allied-island grouping.
4. Keep source-era affiliation metadata distinct from the four major playable opening alliance links. Do not create dozens of extra simulated nations just to display source coverage.
5. Consider later adding structured non-playable affiliations/contributions to the scenario data, but only after checking how the existing deterministic resolver, diplomacy UI, and event narration consume alliance data. Do not let descriptive metadata silently alter war membership or AI behaviour.

## Validation / test harness repair

The G44 workflow currently passes `index.html` to a test script located in `dev-tests/`. The script resolves its argument relative to its own directory, so CI looks for `dev-tests/index.html` and fails with `ERR_FILE_NOT_FOUND`. G45 changes the workflow argument to `../index.html`. This is a test-path correction, not a game-code change. The workflow must be rerun and pass before treating the G44 test as green.
