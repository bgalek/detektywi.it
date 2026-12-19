---
title: "“Wiele zależy od niezależności”"
description: "Ostatnio w jednym z projektów, nad którym pracowałem, potrzebowaliśmy wygenerować UUID. Prosta sprawa, na pewno jest od tego biblioteka. Mocno się zdziwiłem, kiedy odkryłem, że mamy już taką w projekcie. Co więcej…"
pubDate: "2020-03-05T13:00:00Z"
updatedDate: "2022-01-30T15:06:11Z"
author: "janiszt"
heroImage: "../../../../assets/uploads/2020/03/WhatsApp-Image-2020-02-06-at-19.45.301.jpeg"
wpId: 755
---

Ostatnio w jednym z projektów, nad którym pracowałem, potrzebowaliśmy wygenerować [UUID](https://en.wikipedia.org/wiki/Universally_unique_identifier). Prosta sprawa, na pewno jest od tego biblioteka. Mocno się zdziwiłem, kiedy odkryłem, że mamy już taką w projekcie. Co więcej nie jedną, a siedem i to niektóre w dwóch lub trzech wersjach.

```bash
cat go.sum | grep uuid | cut -d " " -f1 | uniq -c
      3 github.com/gobuffalo/uuid
      2 github.com/gofrs/uuid
      3 github.com/google/uuid
      2 github.com/hashicorp/go-uuid
      3 github.com/pborman/uuid
      1 github.com/rogpeppe/fastuuid
      1 github.com/satori/go.uuid
```

Ta przygoda skłoniła mnie do zadania sobie pytania: Ile zależności ma przeciętny projekt w [Go](https://golang.org/)? Co w ogóle jest zależnością, czy to, co definiujemy w pliku go.mod czy go.sum? Według mnie, zależność zależności też jest zależnością, więc przydałoby się policzyć wszystkie wystąpienia w pliku [go.sum](https://blog.golang.org/using-go-modules).  

## BigQuery

Od jakiegoś czasu publiczne dane z GitHuba są dostępne na [Google BigQuery](https://console.cloud.google.com/marketplace/details/github/github-repos). Pozwala to na szybkie i wygodne przeszukiwanie kodów źródłowych przy pomocy SQLa. Poniżej przedstawiam kod, którym wyciągnąłem dane o zależnościach projektów Go.  

```sql
#standardSQL
SELECT
  F.repo_name,
  LENGTH(C.content) - LENGTH(REGEXP_REPLACE(C.content, '\n', '')) AS lines
FROM
  `bigquery-public-data`.`github_repos`.files AS F
JOIN
  `bigquery-public-data`.`github_repos`.contents AS C
ON
  F.id = C.id
WHERE
  C.binary = FALSE
  AND F.path = 'go.sum'
  AND F.ref = 'refs/heads/master'
```

Zliczam tutaj nowe linie w pliku go.sum. Nie jest to najlepsze wyjście, gdyż jeśli zależność ma plik modułów, wtedy pojawi się podwójnie, dlatego w kolejnej iteracji posłużyłem się takim wzorem:

```sql
LENGTH(content) - LENGTH(REGEXP_REPLACE(content, 'go.mod h1:', '')) AS lines
```

![](../../../../assets/uploads/2021/12/Plot-54.jpeg)

[https://plot.ly/~janisz/54.embed](https://plot.ly/~janisz/54.embed)

## Inne języki

Kiedy dostałem odpowiedź na moje pytanie, zacząłem zastanawiać się, jak to jest z innymi językami. Po [awanturze z leftpadem](https://www.davidhaney.io/npm-left-pad-have-we-forgotten-how-to-program/) podejrzewałem, że projekty JS mają znacznie więcej zależności (za to prawdopodobnie dużo mniejszych). Z drugiej strony Python, język z bardzo rozbudowaną biblioteką standardową, powinien mieć zależności mniej niż Go. 

Policzenie zależności w tych językach nie było trudniejsze niż w Go. Projekty JS posiadają plik *packages-lock.json*, w którym są wszystkie zależności danego pakietu włącznie z zależnościami przechodnimi, więc wystarczy policzyć wystąpienia *resolved* i gotowe.

Z Pythonem jest trudniej, gdyż nie ma sformalizowanego formatu nazywania plików zależności. Nie jestem przekonany, czy dane są poprawnie zebrane, gdyż jest to liczba linijek pliku *requirements.txt*.

Na fali rosnącej popularności [Rust](https://www.rust-lang.org/) myślałem, że uda mi się dodać go do porównania. Wiele słyszałem o menedżerze pakietów [cargo](https://doc.rust-lang.org/cargo/), a łatwość wyciągnięcia tych danych dodatkowo potęgowała ciekawość. Niestety poniższe zapytanie zwraca tylko jeden wynik, więc chyba popularność Rust istnieje tylko na Twitterze i HackerNews.  

```sql
#standardSQL
SELECT
  COUNT(*),
FROM
  `bigquery-public-data`.`github_repos`.files AS F
WHERE
  F.path = 'cargo.lock'
  AND F.ref = 'refs/heads/master'
```

## Jak to pokazać?

Bardzo chciałem wizualnie zaprezentować wyniki. Głównie dlatego, że przeczytałem [“Eseje o sztuce wizualizacji danych”](http://www.biecek.pl/Eseje/) i uzbrojony w nowe narzędzia bardzo chciałem ich użyć. Po ściągnięciu danych zaimportowalem je do [R](https://www.r-project.org/) i przy pomocy [ggplot2](https://ggplot2.tidyverse.org/) narysowałem wykres wiolinowy z logarytmiczną skalą. Dzięki temu wszystkie istotne dane są pokazane. Myślę, że ciekawa jest przerwa w repozytoriach pythonowych. Nie ma projektów, które miałyby między 4 a 20 zależności. Być może to błąd metody zliczania tych zależności ?.

## A co z Javą?

No dobrze, mamy wyniki dla 3 języków, wiemy, że [Rust](https://www.rust-lang.org/) nie istnieje, a co z resztą? Czy popularna opinia, że [Maven](https://maven.apache.org/) zaciąga pół internetu jest prawdziwa? Niestety odpowiedź na to pytanie przy pomocy danych z GitHuba jest trudna, jeśli nie niemożliwa. W Javie przechodnie zależności są dołączone do paczki (co czyni ją odporną na [problem leftpada](https://www.davidhaney.io/npm-left-pad-have-we-forgotten-how-to-program/)), przez co nie mogłaby być porównana z resztą wyników.   

## Ile to kosztuje?

Zupełnie nic. Na początku dostajemy $300 ważne przez 12 miesięcy na zabawę z danymi od Googla. Potem trzeba będzie zapłacić. Poniżej wycinek faktury, którą dostałem z Googla

![](../../../../assets/uploads/2020/03/Screenshot_2020-03-03-Tabela-koszt-w---P-atno-ci---Google-Cloud-Platform.png)

42TB za 788PLN

Warto rozsądnie korzystać z ich narzędzi, bo w przeciwnym wypadku łatwo popłynąć tak jak pewien doktorant i dostać rachunek na ponad $4000. Wszystko jest opisane na [StackOverflow](https://stackoverflow.com/q/18834196/1387612) razem z poradnikiem [jak zmniejszyć te rachunki](https://stackoverflow.com/a/22001277/1387612) – najważniejsze nigdy nie zapominać [*where*](http://www.commitstrip.com/en/2015/02/12/well-its-still-loading/).

## Dalsze badania

Okazuje się, że [libraries.io](https://libraries.io/) parsuje repozytoria i wyciąga dokładne informacje o zależnościach w teorii również przechodnich. Co więcej, te dane również są publicznie dostępne na BigQuery, więc w teorii dałoby się wyciągnąć wiarygodne statystyki dla każdego z wspieranych języków.
