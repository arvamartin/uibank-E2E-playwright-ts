# Smoke és regression tesztlefedettségi terv

## Cél és kiinduló állapot

A cél, hogy a projektben egyértelműen elkülöníthető legyen egy gyors, üzleti szempontból kritikus smoke suite és egy szélesebb regression suite. A tesztek Playwright Testtel, a meglévő Page Object Model és fixture struktúrára épüljenek.

A jelenlegi suite sikeres és hibás login esetet, számlaáttekintő/részlet megjelenítést, tranzakciós táblázat jelenlétét, valamint az átutalási űrlap megjelenítését és összegbeírást ellenőrzi. Sikeres átutalás, tényleges tranzakciószűrés, kedvezményezett-kezelés, zárolás és sessionlejárat még nincs implementálva. Az `apply-account.spec.ts` üres.

## Suite felosztása

- Hozz létre külön futtatható Playwright projekteket vagy tageket, például `@smoke` és `@regression` címkékkel. A smoke teszteket lehessen külön futtatni, például `npx playwright test --grep @smoke` paranccsal.
- Smoke suite-ba kerüljenek a fő útvonalak: sikeres bejelentkezés, számlaáttekintő betöltése, tranzakcióelőzmények betöltése, és sikeres átutalás csak izolált, dedikált tesztadatokkal.
- Regression suite-ba kerüljenek a negatív, határérték-, CRUD-, szűrési/rendezési- és állapotátmenet-tesztek.
- A jelenlegi teljesen párhuzamos futtatás mellett a távoli fiókadatokat módosító tesztekhez ne használj közös felhasználót. Biztosíts dedikált tesztfiókot vagy futásonként izolált adatot. Ha ez nem érhető el, a mutáló teszteket külön, sorosan futtatható projektre kell tenni, és ezt dokumentálni.

## Funkciónkénti implementáció

### 1. Bejelentkezés

**Smoke**

- A meglévő sikeres UI login eset maradjon, és legyen `@smoke` címkével ellátva.
- Ellenőrizze a céloldalra navigálást, a bejelentkezett fejlécet és a session meglétét, de tokent ne írjon riportba vagy attachmentbe.

**Regression**

- A meglévő hibás hitelesítőadat-eset maradjon, és kapjon `@regression` címkét.
- Adjon hozzá külön eseteket üres mezőkre, hibás formátumra, valamint ismételt sikertelen belépés miatti zárolásra, ha az alkalmazás támogatja.
- Sessionlejáratot csak az alkalmazás valós lejárati mechanizmusával teszteljen. Kerülje a fix várakozást; használjon rövidített tesztkonfigurációt vagy szerveroldali tesztsegédet, ha elérhető. Ellenőrizze a lejárat utáni átirányítást/login állapotot.
- A zárolási eset dedikált, erre fenntartott felhasználót igényeljen, hogy ne veszélyeztesse a normál tesztfiókot.

### 2. Számlák

**Smoke**

- A meglévő `account-overview.spec.ts` fedje le, hogy a számlaáttekintő betölt, és legalább egy számla kártyája névvel és egyenleggel látható.
- A teszt felhasználói felületi állapotot ellenőrizzen; ne csak a route-ot.

**Regression**

- Ellenőrizze az összes elvárt számla megjelenését, számlatípusonkénti darabszámot és részletoldalra navigációt.
- Ellenőrizze a devizanem megjelenítését és a pénzösszegek konzisztens formázását. Az elvárt számla/adat legyen konfigurált tesztfixture-ből, ne feltételezett produkciós értékből.
- Hasonlítsa össze az áttekintő és részletoldal egyenlegét, és teszteljen üres/hiányos számlaállapotot, ha ilyen állapot kontrollálható.
- A jelenlegi `AccountCardComponent` és `AccountDetailsPage` bővíthető; újrahasznosítható UI-ellenőrzések és lokátorok a `pages/` alá kerüljenek.

### 3. Átutalás

**Smoke**

- A jelenlegi űrlapellenőrzés maradjon regression vagy UI-előkészítő eset; önmagában nem sikeres átutalás.
- Készítsen egy sikeres átutalás smoke tesztet dedikált tesztfiókkal és determinisztikus, kis tesztösszeggel.
- A teszt hajtsa végre az űrlap kitöltését, áttekintést/jóváhagyást és beküldést, majd ellenőrizze a sikeres státuszt és a létrejött tranzakciót. Ellenőrizze a forrás- és célállapotot, ha alkalmazás ad hozzáférhető, megbízható módon.

**Regression**

- Tesztelje hiányzó számlát/összeget, nullát, negatív, nem numerikus, túl nagy összeget, az egyenlegnél nagyobb összeget és azonos forrás/cél számlát, az alkalmazás szabályai szerint.
- Tesztelje limitek alsó/felső határát és a limit feletti összeget.
- Ellenőrizze a díj számítását és megjelenítését, ha a termék ténylegesen felszámít díjat.
- Ellenőrizze a tranzakció állapotait (pl. beküldött, feldolgozás alatt, sikertelen) kizárólag az alkalmazás által támogatott állapotokkal.
- A mutáló esetek ne fussanak közösen használt produkciós/demo fiókon. Adat-előkészítéshez és takarításhoz dokumentált API vagy dedikált környezet szükséges.

### 4. Tranzakciók

**Smoke**

- A meglévő táblázat-megjelenítési ellenőrzésből legyen valódi betöltési smoke: várja meg a táblázat tartalmát vagy egy definiált üres állapotot, és ellenőrizze az alap oszlopokat.

**Regression**

- Tesztelje a kulcsszavas szűrést ismert fixture tranzakcióval, beleértve a találatot és a nulla találatos állapotot.
- Tesztelje a támogatott oszlopok szerinti növekvő/csökkenő rendezést, az eredmények sorrendjének ellenőrzésével.
- Nyissa meg a tranzakció részleteit, és ellenőrizze az összeget, dátumot, leírást, forrás/cél adatokat és státuszt, ha ezek a felületen elérhetők.
- Ellenőrizze a könyvelési egyenlegadatok összefüggését a tranzakciók között, amennyiben a rendszer megjeleníti őket.
- Bővítse az `AccountDetailsPage`-et műveletekkel (szűrés/rendezés/részletek), és az elvárásokat spec szinten tartsa.

### 5. Kedvezményezettek

**Smoke**

- A kedvezményezett lista route-jának és UI-jának feltárása után adjon hozzá egy listabetöltési tesztet. Ellenőrizze a lista vagy üres állapot láthatóságát.

**Regression**

- Implementáljon külön Page Objectet a kedvezményezett lista és űrlap műveleteihez, majd adja hozzá fixture-ként a `tests/fixtures.ts`-hez.
- Fedje le a létrehozást, a módosítást és a törlést, mindegyik után ellenőrizve a tartós UI-állapotot.
- Tesztelje a kötelező mezőket, hibás számlaszámot/formátumot, duplikátumot és a mezőhossz-határokat az alkalmazás validációi alapján.
- A CRUD tesztek egyedi futásazonosítót használjanak, és a létrehozott rekordot minden esetben töröljék vagy dedikáltan izolált adatkészletet használjanak.

## Közös technikai változtatások

1. **Route-ok és tesztadatok:** bővítsd a `utils/TestData.ts` fájlt a valós felületen megtalált route-okkal és biztonságos tesztadat-konstansokkal. Titkok és valódi számlaadatok ne kerüljenek a forrásba.
2. **Page objectek:** minden új UI-művelet, lokátor és visszatérő assertion a releváns `pages/` osztályba kerüljön. A spec a setupot, lépéseket és üzleti folyamatot írja le.
3. **Fixture-ek:** az új page objectek kerüljenek be a `tests/fixtures.ts`-be. Auth viselkedés tesztjénél maradjon UI login; API login csak gyors setupra használható, figyelembe véve, hogy a jelenlegi API helper mindig production API-t hív.
4. **Környezet és biztonság:** az `ENV` és a UI host egyezését ellenőrizze a futtatási dokumentáció. Ne futtasson mutáló tesztet prodon dedikált jóváhagyott tesztadat nélkül. Jelszót, tokent és privát fiókadatot ne logoljon.
5. **Párhuzamosság:** a csak olvasó tesztek maradhatnak párhuzamosak; közös fiók egyenlegét vagy kedvezményezettjeit módosító teszteket izolálja vagy sorosítsa. Ne támaszkodjon a tesztek sorrendjére.
6. **Dokumentáció:** frissítse a `CONTEXT.md` és `README.md` lefedettségi szakaszait csak azután, hogy az adott spec ténylegesen elkészült. A fájlnév vagy page object megléte önmagában nem jelent lefedettséget.

## Javasolt megvalósítási sorrend

1. Smoke/regression címkézés és külön futtatási parancs dokumentálása.
2. Meglévő smoke esetek pontosítása: sikeres login, számlaáttekintő, tranzakcióelőzmény betöltése.
3. Kedvezményezett route és alkalmazásviselkedés felderítése; lista smoke és CRUD Page Object/spec.
4. Átutalási tesztadat izolálásának megoldása; ezt követően sikeres átutalás smoke.
5. Regression esetek: login negatív/lejárat/zárolás, számla devizanem/állomány, tranzakciószűrés/rendezés/részletadatok, átutalás validáció/limitek/díjak/státuszok.
6. README/CONTEXT lefedettségfrissítése és a suite-parancsok dokumentálása.

## Késznek tekintés feltételei

- Smoke suite külön futtatható, determinisztikus, és tartalmazza a login, számlák, átutalás, tranzakciók és kedvezményezett lista kritikus útvonalát.
- Regression suite tartalmazza a táblázatban kért negatív, adatváltozatossági, szűrés/rendezés/részletek, CRUD/validáció és üzleti határérték eseteket, amennyiben az alkalmazás támogatja őket.
- A külső állapotot módosító tesztek dedikált, elkülönített tesztadatot használnak, és ismételt/párhuzamos futásnál sem rontják el egymás eredményét.
- A dokumentáció pontosan a futtatható spec-eket sorolja fel; az alkalmazás által nem támogatott viselkedést egyértelműen jelöli.
