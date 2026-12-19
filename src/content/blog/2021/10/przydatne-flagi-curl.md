---
title: "Przydatne flagi: curl"
description: "Ostatnio trafił mi się „Mad girlfriend bug” – czyli sytuacja w której software mówi że wszystko jest OK ale widać, że nie. W moim przypadku był to skrypt w CI. Wszystkie kroki były zielone a jednak testy nie…"
pubDate: "2021-10-21T13:00:00Z"
updatedDate: "2022-01-30T15:28:51Z"
author: "janiszt"
heroImage: "../../../../assets/uploads/2021/10/hackad-shot3-scaled111.jpg"
wpId: 918
---

Ostatnio trafił mi się [„Mad girlfriend bug”](https://blog.codinghorror.com/new-programming-jargon/#:%7E:text=27.%20Mad%20Girlfriend%20Bug) – czyli sytuacja w której software mówi że wszystko jest OK ale widać, że nie. W moim przypadku był to skrypt w CI. Wszystkie kroki były zielone a jednak testy nie przechodziły. W końcu okazało się, że winna jest jedna flaga, a raczej jej brak. W tym poście chciałbym przedstawić zestaw flag do curla, które zapobiegną podobnym przypadkom.

## **curl**

curl to chyba najpopularniejszy klient HTTP na świecie. Jest dostępny zarówno jako niskopoziomowa biblioteka w C (libcurl) jak i narzędzie CLI. Jeśli twoje urządzenie pobiera coś z sieci najprawdopodobniej używa curla.

> Today in the BMW help desk – aka my inbox. [pic.twitter.com/QESmJ9X0gf](https://t.co/QESmJ9X0gf)
> 
> — daniel:// stenberg:// (@bagder) [July 10, 2020](https://twitter.com/bagder/status/1281599923310428161?ref_src=twsrc%5Etfw)

## **`--fail`**

Tej flagi zabrakło w moim skrypcie. Odpowiada ona za to, że w przypadku błędu serwera (`kod >= 400`) curl zwróci `22`, inaczej dostaniemy `0` i wszystko będzie zachowywać się tak jakby nic się nie stało.

```bash
curl -f -XPOST https://detektywi.it 
curl: (22) The requested URL returned error: 406
```

## **`--silent`**

Domyślnie curl pokaże nam pasek postępu oraz wypisze błędy połączenie o ile wystąpią. Jednak w większości przypadków w skryptach nie potrzebujemy tych informacji dlatego warto je wyłączyć aby nie zaśmiecać logów.

## **`--show-error`**

Z jednej strony tryb cichy (`--silent`) jest przydatny z drugiej jeśli pojawi się błąd to warto móc go przeczytać. Aby mimo wszystko wyświetlić błędy należy dodać tę flagę.

## **`--location`**

Jeśli serwer zwraca przekierowanie, curl sam z siebie nie podąży za nim. Nazwa bierze się z nagłówka w którym znajduje się adres przekierowania.

```bash
curl detektywi.it # nic nie wyświetli bo nie skorzysta z przekierowania na https 
curl -l detektywi.it
```

## **`--insecure`**

Jeśli z jakiegoś powodu próbujemy połączyć się z witryną której certyfikat nie jest zaufany to musimy użyć tej flagi.

* * *

```bash
        curl --location --silent --show-error --fail === curl -lsSf 
```

Oczywiście curl oferuje o wiele więcej opcji ([obecnie 242](https://twitter.com/bagder/status/1385338695906103296?s=20)) o których można poczytać w dokumentacji albo na [blogu autora](https://daniel.haxx.se/blog/).

> Friday (sometimes) means a new graph. Number of man pages in the curl project.  
>   
> If you look closely, you can spot the man page overhaul I did in 2014 that introduced individual man pages for all libcurl options. [pic.twitter.com/PAN0BzQ1ZE](https://t.co/PAN0BzQ1ZE)
> 
> — daniel:// stenberg:// (@bagder) [September 17, 2021](https://twitter.com/bagder/status/1438847087211384834?ref_src=twsrc%5Etfw)
