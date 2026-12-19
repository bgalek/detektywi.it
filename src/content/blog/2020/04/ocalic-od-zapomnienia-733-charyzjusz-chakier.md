---
title: "Ocalić od zapomnienia: Charyzjusz Chakier"
description: "Bywa tak, że mamy ulubionego malarza/pisarza/blogera/vlogera… – ogólnie twórcę, do którego dzieł wracamy wielokrotnie, a one niezmiennie dają nam tyle samo radości. Dla mnie takim twórcą jest Charyzjusz Chakier.…"
pubDate: "2020-04-09T13:00:00Z"
author: "janiszt"
heroImage: "../../../../assets/uploads/2020/04/wykop_chakier.jpg"
wpId: 777
---

Bywa tak, że mamy ulubionego malarza/pisarza/blogera/vlogera… – ogólnie twórcę, do którego dzieł wracamy wielokrotnie, a one niezmiennie dają nam tyle samo radości. Dla mnie takim twórcą jest Charyzjusz Chakier. Fikcyjny bohater, a zarazem autor bloga na bblog.pl – platformie blogowej należącej do [Money.pl](https://money.pl) (w 2014 przejętej przez [wp.pl](https://wp.pl)). Niestety platformę po 10 latach działania zamknięto 14 grudnia 2017 roku usuwając wszystkie wpisy z sieci.

## Chakier

[Pierwszy wpis Charyzjusza](https://chakier.gitlab.io/wpis,bank;schakierowany;,1159.html) ukazał się 2007-01-09 o 21:02, a [ostani](https://chakier.gitlab.io/wpis,wybory;coraz;blizej;,56387.html) 2011-09-05 o 19:16. Cały blog utrzymany jest w stworzonym przez autora gatunku [*chakier fiction*](https://www.wykop.pl/link/32742/comment/152806/#comment-152806), czyli połączeniu groteski i cyberpunka. Główny bohater jest hackerem i opisuje swoje codzienne życie: podróże [magistralą CAN](https://chakier.gitlab.io/wpis,wycie,44719.html), [hakowanie emacsem przez sendmail](https://chakier.gitlab.io/wpis,uciec;przed;policja;,1357.html), a także [usypianie córki](https://chakier.gitlab.io/wpis,spiaca;krolewna,46532.html) czy [kupowanie podkładki pod mysz](https://chakier.gitlab.io/wpis,podkladka,46761.html). 

Jednak Charyzjusz to nie tylko bloger, to również algorytmik, co udowodnił długo utrzymując [pierwsze miejsce na SPOJu](https://chakier.gitlab.io/wpis,dluga;droga;,46030.html). Do algorytmów nawiązywał w swoich wpisach. Na przykład prezentując algorytmy [a-moralne](https://chakier.gitlab.io/wpis,bicykl;hamiltona,46304.html) czy [geriatryczne](https://chakier.gitlab.io/wpis,algorytmy;geriatryczne,2802.html).

Charyzjusz był podejrzewany o zchakierowanie wykop.pl, co sam [zdementował na swoim blogu](https://chakier.gitlab.io/wpis,to;nie;ja,8734.html), a przerwa w działaniu [spowodowana była pracami serwisowymi](https://pl.m.wikinews.org/wiki/2008-01-21:_Wykop_%22zachakierowany%22:_dowcipny_spos%C3%B3b_na_przerw%C4%99_techniczn%C4%85).

Chakier jest żonaty z Misią. Mają dwoje dzieci [Charysię](https://chakier.gitlab.io/wpis,charysia,7685.html) i Charisona. We wpisach pojawiają się również inne postaci np: profesor fizyk-entropista  [Wielomysł Nigdziebądź](https://chakier.gitlab.io/wpis,zaginal;wszechswiat;rownolegly;,7811.html) – sąsiad z czternastego, [Sławomir Precel](https://chakier.gitlab.io/wpis,gra;planszowa;zlap;marka,6388.html) – przyjaciel czy… [babcia](https://chakier.gitlab.io/wpis,sernik,49996.html) – robot. Głównym antagonistą uniwersum jest Choracjusz Hwast, z którego synem [Horaśiem](https://chakier.gitlab.io/wpis,stopka,26815.html) córka Chakiera chodziła do tego samego przedszkola \[sic!\]. Bohaterami serii [Tajemnicze Prosiaki](https://chakier.gitlab.io/kategoria,tajemnicze;prosiaki,4744.html) są: Chilary Chomar, Honoriusz Hrust i Chelena Choża.

Jednak na każdego chakiera znajdzie się większy chakier i tak też było w tym przypadku. W lipcu 2011 roku [bblog został zhackowany](https://niebezpiecznik.pl/post/bblog-pl-zhackowany/).

Na fali popularności Charyzjusza powstały [fanowskie wersje przygód Chakiera](https://bit.ly/349GaJn), w tym jedna, którą sam polecił na swoim blogu: “[Zgrzytanie](https://j.mp/2wexqoT)”.

## Wskrzeszanie trupa

### Maszyna Czasu

Jak pisałem wcześniej, bblog został zamknięty. Nie ma już dostępu do wpisów. Aby podejrzeć wpisy Chakiera, można skorzystać z [WaybackMachine](https://web.archive.org/), czyli serwisu zajmującego się archiwizacją internetu. Dzięki temu możemy zobaczyć jak wyglądał blog przed 2017 rokiem. Niestety responsywność tego serwisu pozostawia wiele do życzenia, dlatego postanowiłem wskrzesić blog.

Aby pobrać stronę, skorzystałem ze skryptu [hartator/wayback-machine-downloader](https://github.com/hartator/wayback-machine-downloader), który w bardzo prosty sposób pozwala na ściągnięcie całej kopii strony dostępnej na WaybackMachine.

```bash
docker run --rm -it -v $PWD:/websites \
       hartator/wayback-machine-downloader \
       chakier.bblog.pl --to 20160416043543 -c 5
```

### Modernizacja

Mamy już kod. Niestety o ile na przeglądarce komputerowej wszystko dobrze działa, to na telefonie widać same krzaki. Do tego wszystko działa powoli i wiele żądań HTTP kończy się błędem.

Po pierwsze, zmiana kodowania z ISO-8859-2 na [UTF-8](https://www.joelonsoftware.com/2003/10/08/the-absolute-minimum-every-software-developer-absolutely-positively-must-know-about-unicode-and-character-sets-no-excuses/) przy pomocy [iconv](https://pl.wikipedia.org/wiki/Iconv), a raczej skryptu [2utf8.sh](https://myotragusbalearicus.wordpress.com/2010/03/10/batch-convert-files-to-utf-8/) żeby ominąć problemy z nadpisywnaiem tego samego pliku. Przy pracy z dużą ilością zadań które można zrównoleglić warto skorzystać z [GNU parallel](https://www.gnu.org/software/parallel/)

```bash
find . -name '*.html' |\
 parallel --bar "2utf8.sh {}"
find . -name '*.html' |\
 parallel --bar sed -i 's/iso-8859-2/utf-8/g'
```

W tym momencie strona była prawie gotowa. Wymagała jeszcze trochę oczyszczenia z funkcjonalności, która nie była już potrzebna (stare style, javascript, linki bez https).

Powyższy schemat pojawił się bardzo często w formie:

```bash
find . -name '*.html' | parallel --bar "sed -i '/$X/d' {}"
```

gdzie X to wyrażenie, które szuka linii do usunięcia.

Finalnym krokiem było wyczyszczenie CSSa i pozostawienie tylko potrzebnych wpisów. Tutaj wyśmienicie sprawdził się [uncss](https://github.com/uncss/uncss)

```bash
uncss 'https://chakier.gitlab.io/wpis,wybory;coraz;blizej;,56387.html' > stylesheet.css
```

### Wdrożenie

Jako, że blog jest statyczny, potrzebujemy najprostszego hostingu. Na rynku dostępnych jest wiele rozwiązań tego typu. Oparcie wszystkiego o gita dodatkowo dodaje łatwą kontrolę wersji. Tę funkcjonalność posiada np. [Github Pages](https://pages.github.com/) oraz [Gitlab Pages](https://docs.gitlab.com/ee/user/project/pages/). 

> Isn't it ironic that „Github is full of Open Source projects, Github itself is proprietary” [@github](https://twitter.com/github?ref_src=twsrc%5Etfw) [@gitlab](https://twitter.com/gitlab?ref_src=twsrc%5Etfw)[https://t.co/vJNE5TK38Y](https://t.co/vJNE5TK38Y)
> 
> — janisz (@janiszt) [March 14, 2020](https://twitter.com/janiszt/status/1238744455198527488?ref_src=twsrc%5Etfw)

Ponieważ niedawno zdałem sobie sprawę, że Github, który jest domem OpenSource, sam nie jest OpenSource, postanowiłam wypróbować Gitlaba. Cała strona jest w katalogu public, a jedyna zmiana w przykładowym skrypcie to dodanie kompresji, co sprowadza się do [jednej linijki](https://webd97.de/post/gitlab-pages-compression/), która tworzy skompresowane wersje plików. 

#### Prawo autorskie

Mimo, ze pobranie strony nie łamie prawa autorskiego, gdyż mieści się w ramach [dozwolonego użytku osobistego](https://prawokultury.pl/kurs/dozwolony-uzytek-prywatny), to upublicznienie jej w internecie sprawia pewien problem. Z jednej strony nie narusza osobistych praw autora (o ile nie przypisujemy sobie autorstwa), z drugiej może niebezpiecznie wkraczać w prawa majątkowe.

Zarówno Internet Archive, Google Cache, [Perma.cc](https://perma.cc/) czy nawet internetowe proxy działają w szarej strefie. Nie tylko kopiują całą zawartość strony, ale równocześnie modyfikują jej zawartość: zmieniają linki, dodają nagłówek. W przeszłości Google wygrało [proces o naruszenie praw autorskich](http://cyberlaw.stanford.edu/blog/2006/02/google-cache-does-not-directly-infringe-site-author%E2%80%99s-copyright-0) ([Field przeciw Google](https://en.wikipedia.org/wiki/Field_v._Google,_Inc.)). A ostatnio internet Archive [udostępniło książki bez limitu](https://arstechnica.com/tech-policy/2020/03/internet-archive-offers-thousands-of-copyrighted-books-for-free-online/), wcześniej należało ustawić się w wirtualnej kolejce. W pierwszym przypadku wykładnia jest taka, że autor może skorzystać z pliku robots.txt, taga czy nagłówka [noarchive](https://developers.google.com/search/reference/robots_meta_tag?hl=pl), aby zastrzec archiwizowanie (opt-out). A w późniejszym czasie skorzystać z możliwości zapomnienia np. wysyłając maila. Obie instytucje respektują wspomniane metody limitowania archiwizacji. Jedynym problemem może być udowodnienie praw autorskich, w szczególności gdy domena już nie istnieje albo nigdy nie byliśmy jej właścicielem, a jedynie zostawiliśmy komentarz.

Google wykorzystuje swoją mocną pozycję na rynku wyszukiwarek i pośrednio zmusza autorów wyrażania zgody na archiwizowanie ich stron w zamian dając wyższą pozycję w wynikach. Internet Archive służy “ogólnemu dobru” i ma [walory edukacyjne](https://law.stackexchange.com/a/27426). Oba te działania mieszczą się w tak zwanym [fair use](https://pl.wikipedia.org/wiki/Fair_use) – odpowiednik dozwolonego użytku.

> *Nie jesteś Googlem*

Czy można rehostować strony z WaybackMachine? Nie jestem prawnikiem, ale w moim odczuciu

-   strona już nie istnieje
-   nie narusza się osobistych praw autorskich
-   autor explicit nie zabronił jej archiwizowania

to przeniesienie jej kopii na inny serwer mieści się w ramach dozwolonego użytku publicznego. Pamiętajmy, że mamy tu do czynienia z dziełem wprowadzającym nowy gatunek literacki. W innych przypadkach możemy posiłkować się [testem trójstopniowym](https://pl.wikipedia.org/wiki/Test_tr%C3%B3jstopniowy). 

## TL;DR

![](../../../../assets/uploads/external/ba83b2fdbe62.jpg)

[chakier.gitlab.io](https://chakier.gitlab.io/)
