---
title: "Przydatne flagi: Bash"
description: "W poprzednim wpisie pokazałem kilka przydatnych flag do curla. Jednak jeżeli chcemy uruchamiać go w powłoce warto i do niej dodać kilka opcji, aby zachowanie było zgodne z intuicją. -u Domyślnie jeśli jakaś zmienna…"
pubDate: "2021-11-25T13:00:00Z"
updatedDate: "2022-01-30T15:03:34Z"
author: "janiszt"
heroImage: "../../../../assets/uploads/2021/11/custom-image1.png"
heroImageAlt: "bash logo"
wpId: 933
---

[W poprzednim wpisie pokazałem kilka przydatnych flag do curla.](/2021/10/przydatne-flagi-curl/) Jednak jeżeli chcemy uruchamiać go w powłoce warto i do niej dodać kilka opcji, aby zachowanie było zgodne z intuicją.

## \-u

Domyślnie jeśli jakaś zmienna nie jest zdefiniowana próba odwołania się do niej zwraca pustą wartość. Nie zawsze jest to działanie zamierzone gdyż zwykła literówka może nas kosztować godziny debugowania skryptu.

<table><tbody><tr><td><pre class="wp-block-code"><code>
#!/bin/bash

url="detektywi.it"
echo $URL

&gt;
    </code></pre></td><td><pre class="wp-block-code"><code>
#!/bin/bash
set -u
url="detektywi.it"
echo $URL

&gt; line 4: URL: unbound variable
    </code></pre></td></tr></tbody></table>

## \-e

Ta flaga zapewnia, że skrypt natychmiast się zakończy jeśli któraś komenda zwróci błąd. Domyślnie jeśli coś pójdzie nie tak nasz program pójdzie dalej. Jest to dość ważne w przypadku skryptów bo w najgorszym przypadku wszystko będzie wyglądało OK a jednak jakaś część programu wykona się niepoprawnie.

<table><tbody><tr><td><pre class="wp-block-code"><code>
#!/bin/bash

curl -X POST -f https://detektywi.it
echo OK

&gt; curl: (22) The requested URL returned error: 406
&gt; OK
    </code></pre></td><td><pre class="wp-block-code"><code>
#!/bin/bash
set -e
curl -X POST -f https://detektywi.it
echo OK

&gt; curl: (22) The requested URL returned error: 406

    </code></pre></td></tr></tbody></table>

## \-o pipefail

O ile -e przerywa skrypt po błędzie to ignoruje ona błędy podczas procesowania potoku. A to znaczy, że jeśli któryś element potoku zwróci kod różny od 0 to i tak dostaniemy kod ostatniego polecenia.

<table><tbody><tr><td><pre class="wp-block-code"><code>
#!/bin/bash

curl -X POST -fsS https://detektywi.it | echo OK
echo $?

&gt; OK
&gt; curl: (22) The requested URL returned error: 406
&gt; 0
    </code></pre></td><td><pre class="wp-block-code"><code>
#!/bin/bash
set -o pipefail
curl -X POST -fsS https://detektywi.it | echo OK
echo $?

&gt; OK
&gt; curl: (22) The requested URL returned error: 406
&gt; 22
    </code></pre></td></tr></tbody></table>

## \-x

Czasem potrzebujemy debugować nasz skrypt. Wtedy `-x` jest idealnym rozwiązaniem. Przed wykonaniem każda komenda zostanie wyświetlona wraz z rozwiniętymi zmiennymi. Każdy wpis debugowania dostanie prefiks `+` aby można go było łatwo odróżnić od wyjścia z programu.

```bash
#!/bin/bash
set -x
URL=detektywi.it
curl $URL

> + URL=detektywi.it
> + curl detektywi.it
```

## TLDR

```bash
set -euxo pipefail
```
