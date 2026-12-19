---
title: "Adresy sieciowe w testach i dokumentacji"
description: "Ostatnio w języku Go zgłoszono ciekawy błąd. Mianowicie URL użyty w przykładach prowadził do Chińskiej strony pornograficznej. W tym artykule opiszę jak się przed tym obronić. Domeny Jeżeli koniecznie potrzebujesz…"
pubDate: "2021-11-10T13:00:00Z"
updatedDate: "2022-01-30T15:04:24Z"
author: "janiszt"
heroImage: "../../../../assets/uploads/2021/11/pasted-image-01.png"
heroImageAlt: "golang wait group doc issue"
wpId: 928
---

Ostatnio w języku Go zgłoszono ciekawy [błąd](https://github.com/golang/go/issues/48886). Mianowicie URL użyty w przykładach prowadził do Chińskiej strony pornograficznej. W tym artykule opiszę jak się przed tym obronić.

## Domeny

Jeżeli koniecznie potrzebujesz użyć domeny to najlepszym rozwiązaniem jest 

-   `example.com`
-   `example.org`
-   `example.net`

Te trzy domeny są stworzone do właśnie do tego celu o czym można przeczytać w [RFC 2606](https://www.rfc-editor.org/rfc/rfc2606.html) i [RFC 6761](https://www.rfc-editor.org/rfc/rfc6761.html)

Jeśli potrzebujesz domeny wyższego poziomu to do tego celu użyj

-   `.test`
-   `.example`
-   `.invalid`
-   `.localhost`

Myślę, że ich nazwy same opisują do jakich kiedy ich użyć ale zawsze warto zerknąć do RFC.

Jeśli bardzo potrzeba może też być inna domena zaufania publicznego np. `google.com` albo po prostu domena do której masz prawa (firmy w której pracujesz, projektu czy bloga). Unikaj domen, których nie kontrolujesz w szczególności tych jeszcze nie zarejestrowanych. To kwestia czasu zanim jakiś robot nie znajdzie Twojego kodu i nie wykupi domeny.

Oczywiście jeśli publikujesz przykład który ma działać albo przykładową konfigurację to warto skorzystać z takich danych które mają sens. Np jeśli piszesz scraper do jakiegoś serwisu to bez sensu jest korzystać z `example.com` bo to może tylko wprowadzić użytkowania w błąd.

Jeśli potrzebujesz domeny UTF-8 to możesz skorzystać z listy dostępnej na stronie [IANA](https://www.iana.org/domains/reserved).

## IP

Tak samo jak w przypadku domen, adresy IP również mają zarezerwowaną pulę do dokumentacji. Jest ona opisana w [RFC-3330](https://datatracker.ietf.org/doc/html/rfc3330) i zawiera adresy z puli `192.0.2.0/24`. Jeśli potrzeba IPv6 to jest ich znacznie więcej bo `2001:db8::/32` a dokładny opis znajduje się w [RFC-3849](https://datatracker.ietf.org/doc/html/rfc3849)
