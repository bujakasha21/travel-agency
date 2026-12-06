/**
 * Unsplash fotografije za demo. Alt tekstovi opisuju šta je stvarno na slici
 * (ne tvrdimo da je slika s destinacije ako nije).
 * TODO: zamijeniti vlastitim fotografijama Biss autobusa i putovanja.
 */
const u = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1600&q=75`;

export const img = {
  busDusk: {
    src: u("1544620347-c4fd4a3d5957"),
    alt: {
      bs: "Turistički autobus na putu u sumrak, planine u pozadini",
      en: "Coach on a road at dusk with mountains behind",
      de: "Reisebus auf einer Straße in der Dämmerung, Berge im Hintergrund",
    },
  },
  busDoubleDecker: {
    src: u("1570125909232-eb263c188f7e"),
    alt: {
      bs: "Autobus na sprat parkiran u zalazak sunca",
      en: "Double-decker coach parked at sunset",
      de: "Doppeldeckerbus bei Sonnenuntergang",
    },
  },
  busFront: {
    src: u("1557223562-6c77ef16210f"),
    alt: {
      bs: "Prednji dio modernog turističkog autobusa",
      en: "Front of a modern touring coach",
      de: "Front eines modernen Reisebusses",
    },
  },
  xmasWreath: {
    src: u("1512389142860-9c449e58a543"),
    alt: {
      bs: "Božićni ukrasi od borovih grančica na bijeloj pozadini",
      en: "Christmas pine decorations on a white background",
      de: "Weihnachtliche Tannenzweige auf weißem Hintergrund",
    },
  },
  xmasTree: {
    src: u("1543589077-47d81606c1bf"),
    alt: {
      bs: "Crveni ukrasi na okićenoj jelki",
      en: "Red ornaments on a decorated Christmas tree",
      de: "Rote Kugeln an einem geschmückten Weihnachtsbaum",
    },
  },
  xmasLights: {
    src: u("1482517967863-00e15c9b44be"),
    alt: {
      bs: "Prazničan ugođaj s lampicama i jelkom",
      en: "Festive mood with fairy lights and a tree",
      de: "Festliche Stimmung mit Lichterketten",
    },
  },
  budapestAerial: {
    src: u("1551867633-194f125bddfa"),
    alt: {
      bs: "Pogled na Budimpeštu i Dunav iz zraka",
      en: "Aerial view of Budapest and the Danube",
      de: "Budapest und die Donau aus der Luft",
    },
  },
  budapestParliament: {
    src: u("1541343672885-9be56236302a"),
    alt: {
      bs: "Zgrada parlamenta u Budimpešti uz Dunav",
      en: "Hungarian Parliament on the Danube in Budapest",
      de: "Parlamentsgebäude an der Donau in Budapest",
    },
  },
  budapestSunset: {
    src: u("1565426873118-a17ed65d74b9"),
    alt: {
      bs: "Budimpešta u zalazak sunca s parlamentom",
      en: "Budapest at sunset with the Parliament",
      de: "Budapest bei Sonnenuntergang mit dem Parlament",
    },
  },
  pragueBridge: {
    src: u("1519677100203-a0e668c92439"),
    alt: {
      bs: "Karlov most i Praški dvorac u svitanje",
      en: "Charles Bridge and Prague Castle at dawn",
      de: "Karlsbrücke und Prager Burg im Morgengrauen",
    },
  },
  pragueOldTown: {
    src: u("1541849546-216549ae216d"),
    alt: {
      bs: "Krovovi i tornjevi starog grada u Pragu",
      en: "Rooftops and spires of Prague Old Town",
      de: "Dächer und Türme der Prager Altstadt",
    },
  },
  adriaticWalls: {
    src: u("1555990793-da11153b2473"),
    alt: {
      bs: "Stari grad sa zidinama na obali Jadrana",
      en: "Walled old town on the Adriatic coast",
      de: "Ummauerte Altstadt an der Adriaküste",
    },
  },
  beachSunset: {
    src: u("1507525428034-b723cf961d3e"),
    alt: {
      bs: "Pješčana plaža i more u zalazak sunca",
      en: "Sandy beach and sea at sunset",
      de: "Sandstrand und Meer bei Sonnenuntergang",
    },
  },
  greekCoast: {
    src: u("1533105079780-92b9be482077"),
    alt: {
      bs: "Bijele kuće iznad plavog mora u Grčkoj",
      en: "White houses above the blue sea in Greece",
      de: "Weiße Häuser über dem blauen Meer in Griechenland",
    },
  },
  harbourTown: {
    src: u("1555881400-74d7acaacd8b"),
    alt: {
      bs: "Šarene kuće uz luku primorskog gradića",
      en: "Colourful houses along a seaside harbour",
      de: "Bunte Häuser an einem Hafen am Meer",
    },
  },
  shoppingBags: {
    src: u("1483985988355-763728e1935b"),
    alt: {
      bs: "Žena s punim kesama nakon kupovine",
      en: "Woman carrying shopping bags",
      de: "Frau mit Einkaufstüten",
    },
  },
  clothingStore: {
    src: u("1441986300917-64674bd600d8"),
    alt: {
      bs: "Unutrašnjost prodavnice odjeće",
      en: "Interior of a clothing store",
      de: "Innenansicht eines Modegeschäfts",
    },
  },
  travelPlanning: {
    src: u("1488646953014-85cb44e25828"),
    alt: {
      bs: "Mapa, fotoaparat i torba spremni za putovanje",
      en: "Map, camera and bag ready for a trip",
      de: "Karte, Kamera und Tasche für die Reise",
    },
  },
  hikerLake: {
    src: u("1503220317375-aaad61436b1b"),
    alt: {
      bs: "Putnik s rancem gleda planinsko jezero",
      en: "Traveller with a backpack looking over a mountain lake",
      de: "Reisender mit Rucksack an einem Bergsee",
    },
  },
  classroom: {
    src: u("1580582932707-520aed937b7b"),
    alt: {
      bs: "Prazna školska učionica s klupama",
      en: "Empty classroom with desks",
      de: "Leeres Klassenzimmer mit Tischen",
    },
  },
  schoolBooks: {
    src: u("1503676260728-1c00da094a0b"),
    alt: {
      bs: "Knjige, jabuka i kocke sa slovima na stolu",
      en: "Books, an apple and letter blocks on a desk",
      de: "Bücher, ein Apfel und Buchstabenwürfel",
    },
  },
  venice: {
    src: u("1523906834658-6e24ef2386f9"),
    alt: {
      bs: "Most Rialto na Velikom kanalu u Veneciji",
      en: "Rialto Bridge on the Grand Canal in Venice",
      de: "Rialtobrücke am Canal Grande in Venedig",
    },
  },
  rome: {
    src: u("1552832230-c0197dd311b5"),
    alt: { bs: "Koloseum u Rimu", en: "The Colosseum in Rome", de: "Das Kolosseum in Rom" },
  },
  paris: {
    src: u("1499856871958-5b9627545d1a"),
    alt: {
      bs: "Most Aleksandra III u Parizu u sumrak",
      en: "Pont Alexandre III in Paris at dusk",
      de: "Pont Alexandre III in Paris in der Dämmerung",
    },
  },
  cinqueTerre: {
    src: u("1516483638261-f4dbaf036963"),
    alt: {
      bs: "Šarene kuće na liticama iznad mora u Italiji",
      en: "Colourful cliffside houses above the sea in Italy",
      de: "Bunte Häuser auf Klippen über dem Meer in Italien",
    },
  },
  alpsClouds: {
    src: u("1506905925346-21bda4d32df4"),
    alt: {
      bs: "Planinski vrhovi iznad oblaka",
      en: "Mountain peaks above the clouds",
      de: "Berggipfel über den Wolken",
    },
  },
  alpineValley: {
    src: u("1464822759023-fed622ff2c3b"),
    alt: {
      bs: "Alpska dolina sa šumom i snježnim vrhovima",
      en: "Alpine valley with forest and snowy peaks",
      de: "Alpental mit Wald und schneebedeckten Gipfeln",
    },
  },
  alpineLake: {
    src: u("1501785888041-af3ef285b470"),
    alt: {
      bs: "Čamac na tirkiznom alpskom jezeru",
      en: "Rowing boat on a turquoise alpine lake",
      de: "Ruderboot auf einem türkisfarbenen Alpensee",
    },
  },
  alpineLakeBoat: {
    src: u("1476514525535-07fb3b4ae5f1"),
    alt: {
      bs: "Pogled s drvenog čamca na alpsko jezero",
      en: "View from a wooden boat across an alpine lake",
      de: "Blick aus einem Holzboot über einen Alpensee",
    },
  },
  groupHikers: {
    src: u("1539635278303-d4002c07eae3"),
    alt: {
      bs: "Grupa mladih na izletu u planinama",
      en: "Group of young people on a mountain trip",
      de: "Gruppe junger Leute auf einem Ausflug in den Bergen",
    },
  },
  oldTownGermany: {
    src: u("1467269204594-9661b134dd2b"),
    alt: {
      bs: "Ulica sa starim kućama u njemačkom gradiću",
      en: "Street with old houses in a German town",
      de: "Straße mit Fachwerkhäusern in einer deutschen Kleinstadt",
    },
  },
  vienna: {
    src: u("1516550893923-42d28e5677af"),
    alt: {
      bs: "Katedrala sv. Stjepana i krovovi Beča u sumrak",
      en: "St. Stephen's Cathedral and Vienna rooftops at dusk",
      de: "Stephansdom und Dächer Wiens in der Dämmerung",
    },
  },
  stockholm: {
    src: u("1508189860359-777d945909ef"),
    alt: {
      bs: "Štokholm s vode, stari grad Gamla Stan",
      en: "Stockholm from the water, Gamla Stan",
      de: "Stockholm vom Wasser aus, Gamla Stan",
    },
  },
  stockholmSunset: {
    src: u("1509356843151-3e7d96241e11"),
    alt: { bs: "Štokholm u zalazak sunca", en: "Stockholm at sunset", de: "Stockholm bei Sonnenuntergang" },
  },
  hotelRoom: {
    src: u("1582719478250-c89cae4dc85b"),
    alt: {
      bs: "Svijetla hotelska soba s bračnim krevetom",
      en: "Bright hotel room with a double bed",
      de: "Helles Hotelzimmer mit Doppelbett",
    },
  },
} as const;
