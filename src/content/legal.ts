/*
 * Pravni tekstovi — NACRT za draft sajta.
 * TODO: potvrditi s Biss — konačne tekstove dostavlja Biss Tours (pravnik), zatim prevod na en/de.
 * Do tada en/de prikazuju bosanski tekst uz napomenu.
 */
export type LegalSection = { heading: string; body: string[] };
export type LegalDoc = { updated: string; sections: LegalSection[] };

export const legal: Record<"terms" | "privacy" | "cookies", LegalDoc> = {
  terms: {
    updated: "2026-12-01",
    sections: [
      {
        heading: "1. Organizator putovanja",
        body: [
          "Organizator putovanja je Babić-Bisstours d.o.o. Zenica (u daljem tekstu: Biss Tours), sa poslovnicama u Zenici i Sarajevu. Ovi uslovi važe za sva putovanja i ekskurzije koje organizuje Biss Tours, osim ako u programu putovanja nije drugačije navedeno.",
        ],
      },
      {
        heading: "2. Prijava i ugovor",
        body: [
          "Prijava se može obaviti u poslovnici, telefonom, preko Vibera ili preko forme na sajtu. Upit poslan preko sajta nije potvrđena rezervacija: rezervacija je potvrđena kada Biss Tours potvrdi slobodna mjesta i kada putnik uplati avans.",
          "Putnik je dužan dati tačne podatke (ime i prezime kao u pasošu, kontakt telefon) i provjeriti putne dokumente prije polaska.",
        ],
      },
      {
        heading: "3. Cijena i plaćanje",
        body: [
          "Cijene su iskazane u konvertibilnim markama (KM). Iznosi u eurima na sajtu su informativni, po fiksnom kursu 1 EUR = 1,95583 KM.",
          "Pri rezervaciji se plaća avans, a ostatak najkasnije u roku navedenom u programu putovanja. Plaćanje je moguće gotovinom ili karticom u poslovnici, ili uplatom na račun.",
        ],
      },
      {
        heading: "4. Otkaz putovanja od strane putnika",
        body: ["Putnik može otkazati putovanje pisanim putem. Troškovi otkaza zavise od broja dana do polaska, prema tabeli ispod."],
      },
      {
        heading: "5. Otkaz ili izmjena od strane organizatora",
        body: [
          "Ako se ne prijavi najmanji broj putnika naveden u programu, Biss Tours može otkazati putovanje najkasnije 5 dana prije polaska i vratiti cijeli uplaćeni iznos.",
          "Biss Tours zadržava pravo izmjene redoslijeda programa zbog vremenskih uslova, gužvi na granici ili drugih okolnosti na koje ne može uticati, uz očuvanje sadržaja putovanja koliko je to moguće.",
        ],
      },
      {
        heading: "6. Putni dokumenti i prtljag",
        body: [
          "Putnik je odgovoran za važeći pasoš ili ličnu kartu, vize i saglasnost roditelja za maloljetnike. Biss Tours ne snosi troškove ako putnik bude vraćen s granice zbog neispravnih dokumenata.",
          "Na autobuskim linijama važe pravila o prtljagu navedena na stranici svake linije.",
        ],
      },
      {
        heading: "7. Reklamacije",
        body: [
          "Prigovor na kvalitet usluge putnik može dati pratiocu tokom putovanja, a pisanu reklamaciju u roku od 8 dana od završetka putovanja na adresu poslovnice ili e-mailom. Odgovor šaljemo u roku od 14 dana.",
        ],
      },
    ],
  },
  privacy: {
    updated: "2026-12-01",
    sections: [
      {
        heading: "1. Ko obrađuje podatke",
        body: ["Rukovalac podacima je Babić-Bisstours d.o.o. Zenica, Školska 10, 72000 Zenica, e-mail info@biss-tours.ba."],
      },
      {
        heading: "2. Koje podatke prikupljamo",
        body: [
          "Kroz forme na sajtu prikupljamo ime i prezime, broj telefona, e-mail (ako ga unesete) i podatke o putovanju koje upisujete (datum, broj putnika, stanice, poruka).",
          "AI asistent na sajtu obrađuje poruke koje mu pošaljete da bi odgovorio na pitanje. Ne unosite u razgovor podatke koji nisu potrebni za upit.",
        ],
      },
      {
        heading: "3. Zašto ih koristimo",
        body: [
          "Podatke koristimo isključivo da bismo odgovorili na upit, napravili rezervaciju i izdali kartu, te da bismo vas obavijestili o izmjenama polaska. Newsletter šaljemo samo ako ste se na njega sami prijavili.",
        ],
      },
      {
        heading: "4. Koliko dugo ih čuvamo",
        body: ["Upite koji nisu postali rezervacija brišemo nakon 12 mjeseci. Podatke o rezervacijama čuvamo onoliko koliko to propisuju računovodstveni propisi."],
      },
      {
        heading: "5. Vaša prava",
        body: ["Možete tražiti uvid, ispravku ili brisanje svojih podataka, te se odjaviti s newslettera u bilo kojem trenutku, slanjem e-maila na info@biss-tours.ba."],
      },
    ],
  },
  cookies: {
    updated: "2026-12-01",
    sections: [
      {
        heading: "1. Šta koristimo",
        body: [
          "Sajt koristi lokalnu memoriju preglednika (localStorage) za neophodne stvari: vaš izbor valute, sačuvana putovanja i odgovor na obavještenje o kolačićima. Ovi podaci ostaju na vašem uređaju i ne šaljemo ih nikome.",
        ],
      },
      {
        heading: "2. Analitika",
        body: [
          "Analitičke alate uključujemo samo ako to dozvolite u postavkama kolačića. U ovom draftu sajta analitika nije uključena.",
        ],
      },
      {
        heading: "3. Sadržaj trećih strana",
        body: [
          "Mape koriste OpenStreetMap, a fotografije se učitavaju s Unsplasha. YouTube video se otvara tek kada ga sami kliknete, na stranici YouTubea.",
        ],
      },
      {
        heading: "4. Kako promijeniti izbor",
        body: ["Izbor možete promijeniti bilo kada preko linka „Postavke kolačića” u podnožju stranice."],
      },
    ],
  },
};
