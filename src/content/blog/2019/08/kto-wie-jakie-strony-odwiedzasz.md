---
title: "Kto wie, jakie strony odwiedzasz?"
description: "W lipcu jeden z najpopularniejszych serwerów DNS BIND skończył 33 lata. Pierwsza wersja standardu DHCP przypada na rok 1993 (RFC1531). Od tego czasu świat poszedł naprzód i większość protokołów została zastąpiona…"
pubDate: "2019-08-28T11:00:38Z"
updatedDate: "2021-12-23T13:33:51Z"
author: "janiszt"
tags: ["security"]
heroImage: "../../../../assets/uploads/2019/08/israel-palacio-ImcUkZ72oUs-unsplash-min.jpg"
wpId: 701
---

W lipcu jeden z najpopularniejszych serwerów DNS [BIND](https://pl.wikipedia.org/wiki/BIND) skończył 33 lata. Pierwsza wersja standardu DHCP przypada na rok 1993 ([RFC1531](https://tools.ietf.org/html/rfc1531)). Od tego czasu świat poszedł naprzód i większość protokołów została zastąpiona swoimi szyfrowanymi odpowiednikami (Telnet → SSH, FTP → SFTP, HTTP → HTTPS). DNS i DHCP przetrwały praktycznie bez zmian. W tym artykule przedstawi, jakie konsekwencje dla prywatności niesie ze sobą używanie tych standardów i jak w prosty sposób można to naprawić.

Inspiracją do tego posta jest wykład twórcy curla z tegorocznego FOSDEMu, który opisaliśmy tu: [https://detektywi.it/2019/02/fosdem-2019/](/2019/02/fosdem-2019/).

## Trochę historii

> – A więc: internet jest zjebany, Julita. To pierwsza ważna informacja. Zbudowano go na błędnych założeniach. Albo inaczej: w innym celu, który nijak ma się do tego, jak używamy go dzisiaj. To miała być sieć wojskowa o ograniczonym dostępie. Koncepcja była taka, że skoro już jesteś zalogowany, można ci zaufać. Zanim ktokolwiek to dobrze przemyślał, sieć miała miliony użytkowników. I tak już zostało: zjebane. Zapisałaś sobie? Zje-ba-ne.
> 
> “Cokolwiek wybierzesz”,  [Jakub Szamałek](https://jakubszamalek.pl/), 2019

[DNS](https://pl.wikipedia.org/wiki/Domain_Name_System), [BGP](https://pl.wikipedia.org/wiki/Border_Gateway_Protocol) i [DHCP](https://pl.wikipedia.org/wiki/Dynamic_Host_Configuration_Protocol) powstawały w czasach, kiedy Internet był miłym i przyjaznym miejscem, a nikt nawet nie myślał o bezpieczeństwie, bo jego gwarantem była mała liczba użytkowników. Pierwsze podejście do DNSu to zwykły plik z parami: nazwa hosta i adres IP (obecnie */etc/hosts*). Wszystkie wpisy edytowano ręcznie, co przy rosnącej liczbie klientów było bardzo uciążliwe.

Podobnie było z protokołem **D**ynamic **H**ost **C**onfiguration **P**rotocol (DHCP). W początkach sieci TCP/IP adresy hostów przydzielano ręcznie. To administrator podczas konfigurowania maszyny ustalał jej adres raz na zawsze. Jednak kiedy sieci rosły, konieczność ręcznej konfiguracji adresów IP zaczęła być uciążliwa. Dodatkowo komputery stały się coraz bardziej przenośne, przez co w sieciach pojawiały się i znikały urządzenia, a to skutkowało wysychaniem puli adresów podsieci. Aby usprawnić ten proces, powstał mechanizm automatycznego przydzielania adresów w ramach zdefiniowanej podsieci.

Pomysł na usprawnienie tych procesów był bardzo prosty – decentralizacja. Internet od początku pomyślany był jako zdecentralizowana sieć, co zapewnia jego działanie, nawet gdy pojedyncze podsieci nie są aktywne. 

## Jak działa DNS?

Kiedy chcemy połączyć się z domeną, np. [detektywi.it](/), nasz system sprawdza, czy adres IP jest już znany (może być w pamięci po wcześniejszym zapytaniu lub na dysku w pliku [hosts](https://pl.wikipedia.org/wiki/Hosts)). Jeśli system nie może znaleźć odpowiadającego adresu IP, wysyła zapytanie do rekursywnego serwera nazw. Ten serwer działa podobnie, i znów, jeśli nie może znaleźć odpowiedzi u siebie, to odpytuje [root serwer](https://root-servers.org/). Takich serwerów jest kilkanaście, a odpowiadają one za geograficzne obszary świata. Nie przechowują informacji o wszystkich domenach, ale wiedzą gdzie szukać źródła. W związku z tym domena detektywi.it zostanie przesłana do serwerów odpowiadających za Włochy ([domena najwyższego poziomu](https://pl.wikipedia.org/wiki/Domena_najwy%C5%BCszego_poziomu) it odpowiada za Italię), które następnie kontaktują się z serwerami [cloudflare](https://www.cloudflare.com/), a one podają odpowiednią destynację. Chociaż cały proces jest skomplikowany, zajmuje milisekundy, a wielopoziomowe cachowanie zmniejsza narzut na komunikację i w rezultacie odpowiedź dostaniemy bezpośrednio z pierwszego serwera DNS.

## Jak działa DHCP?

Niestety nie ma dokładnych informacji na temat tego, czym inspirowany był protokół DHCP, ale przypomina on bar, do którego wchodzi człowiek i pyta kto jest barmanem. Nikt się nie odzywa, aż w końcu zgłasza się barman i wskazuje mu miejsce. Kiedy łączymy się z siecią nasz komputer działa podobnie: wysyła żądanie DHCP Discover do wszystkich komputerów w sieci ([broadcast](https://pl.wikipedia.org/wiki/Broadcast)). W zamian serwer DHCP odpowiada mu na to zapytanie przez pakiet DHCP Offer przydzielając mu adres IP i informując o adresie serwera nazw oraz adresie bramy bramie. Dane, które zostaną zwrócone, można podejrzeć w ruchu sieciowym albo przy pomocy [nmap](https://nmap.org/)

```console
$ nmap --script broadcast-dhcp-discover

Starting Nmap 7.60 ( https://nmap.org ) at 2019-08-05 20:07 CEST
Pre-scan script results:
| broadcast-dhcp-discover:
|   Response 1 of 1:
|     IP Offered: 192.168.1.243
|     DHCP Message Type: DHCPOFFER
|     Server Identifier: 192.168.1.33
|     IP Address Lease Time: 2m00s
|     Renewal Time Value: 1m00s
|     Rebinding Time Value: 1m45s
|     Subnet Mask: 255.255.255.0
|     Broadcast Address: 192.168.1.255
|     Domain Name Server: 192.168.1.33
|     Domain Name: lan
|_    Router: 192.168.1.1
```

Gdy wszystko się zgadza, przy pomocy pakietu DHCP Request zajmujemy przypisany adres IP. Jeśli serwer wyraża na to zgodę, dostajemy DHCP ACK.

### Problemy z bezpieczeństwem

Pokrótce opisane protokoły mają wspólny problem – działają w oparciu o [jawny tekst](https://pl.wikipedia.org/wiki/Tekst_jawny) i nie mają żadnej formy uwierzytelniania, ani nawet potwierdzania spójności. Powoduje to, że każdy może zobaczyć naszą komunikację, i co gorsze, wziąć w niej czynny udział.

#### [Man in the middle](https://pl.wikipedia.org/wiki/Atak_man_in_the_middle)

Wyobraźmy sobie następującą sytuację. Skoro DHCP nie jest szyfrowanym protokołem i nie ma kontroli integralności, to każdy może uruchomić własny serwer DHCP i przydzielać adresy w sieci. Co ważne, poza przydzielaniem adresu IP serwer DHCP wysyła informację o bramie oraz serwerze DNS. Dzięki temu atakujący może przekierować cały nasz ruch na swoją maszynę. Może nie jest to w obecnych czasach bardzo groźne, bo większość stron korzysta z szyfrowanego połączenia, jednak zawsze pozostaje ten 1%, który akurat szyfrowania nie ma. Z drugiej strony wykorzystując tę technikę może odciąć nam dostęp do sieci w ogóle. Inne ataki wykorzystujące błędy w DNS to [DNS spoofing](https://en.wikipedia.org/wiki/DNS_spoofing), [Pharming](https://en.wikipedia.org/wiki/Pharming), [DNS hijacking](https://en.wikipedia.org/wiki/DNS_hijacking).  

> “Metadane mówią wszystko o twoim życiu”
> 
> [*Stewart Bake*r](https://en.wikiquote.org/wiki/Stewart_Baker)

W [swojej prezentacji Adam Haertle](https://youtu.be/2UwxO0fqyog) opowiada, jak identyfikowano osoby pozornie dbające o swoją prywatność tylko na podstawie metadanych. Czy już widzisz zagrożenia? Czasem same informacje, jakich nazw szukamy w sieci, mogą ujawnić więcej, niż byśmy chcieli. Pamiętajmy, że każde urządzenie podłączone do sieci, które samo się aktualizuje, prawdopodobnie szuka tych aktualizacji na stronie producenta, dlatego sama informacja o tym, jakie domeny przeszukujemy, może dać informację, co mamy w domu albo jakich programów używamy. Oczywiście dochodzą do tego domeny, których sami szukamy np: raczej nie będziemy szukać `gmail.com`, jesli nie mamy tam konta. 

#### Jak podsłuchać wszystkich?

Jest to dosyć proste i zdarza się kilka razy do roku (z jakiegoś powodu najczęściej w tego typu ataki  [zamieszane są Chiny](https://niebezpiecznik.pl/post/chiny-po-raz-kolejny-przejely-internetowy-ruch-z-europy/)). Wystarczy przechwycić ruch do DNS przy użyciu [BGP hijacking](https://en.wikipedia.org/wiki/BGP_hijacking). Wtedy możemy zbierać wszystkie zapytania użytkowników. Atak tego typu, co prawda bez przejmowania ruchu przez BGP, miał [miejsce w Wenezueli](https://securelist.com/dns-manipulation-in-venezuela/89592/).

Opisane powyżej ataki nie zawsze są niezgodne z prawem. Większość państw wymaga od [dostawców internetu (ISP)](https://pl.wikipedia.org/wiki/Dostawca_us%C5%82ug_internetowych) blokowania wybranych stron przez przekierowanie domen na serwery rządowe. W Polsce od kilku lat [wybrane strony hazardowe](https://hazard.mf.gov.pl/) powinny być blokowane. Powinny, bo wygląda na to, że Orange nie przejmuje się ustawą i ich serwery nie przekierowują ruchu na stronę ministerstwa.

```text
Server:  ...netia.com.pl       dns.tpsa.pl
Address: 5.226.78.34#53        194.204.159.1#53

Non-authoritative answer:
Name:    reloadbet42.com       reloadbet42.com
Address: 145.237.235.240       104.28.28.185
Name:    reloadbet42.com       reloadbet42.com
Address: 2001:41b0:0:47::10    2606:4700:30::681c:1cb9
```

![Komunikat Strona internetowa, z którą podjęto próbę połączenia jest wykorzystywana do nielegalnego oferowania gier hazardowych.](../../../../assets/uploads/2019/08/Screenshot_2019-08-22-Komunikat-Finanse-e1566984247222-1024x742.png)

[http://145.237.235.240](http://145.237.235.240)

## Jak naprawić DNS?

Jak widać, DNS nie przystaje do naszych czasów. Wszyscy go używają, bo działa, ale przecież mamy lepsze sposoby na rozwiązywanie nazw.

### Domain Name System Security Extensions ([DNSSEC](https://pl.wikipedia.org/wiki/DNSSEC))

Kiedy zorientowano się, że DNS jest niebezpieczny, podjęto prace nad jego zabezpieczeniem. W 1997 roku pojawiło się pierwsze [RFC 2065](https://tools.ietf.org/html/rfc2065) z opisem nowego standardu, który zapewni spójność danych. Zdecydowano się go oprzeć na kryptografii klucza publicznego. Jednak standard ten nie szyfruje komunikacji, a jedynie potwierdza integralności danych. To znaczy, że nie można podszyć się pod serwer DNS. DNSSEC jest stosowany, w szczególności pomiędzy resolverami i raczej nie ma klientów indywidualnych.

### [DNSCrypt](https://dnscrypt.info/faq)

Prace nad tym protokołem rozpoczęto w 2008. Na początku jako tunel SSH dla [DNS w systemie BSD](http://cvsweb.openbsd.org/cgi-bin/cvsweb/src/share/man/man5/resolv.conf.5?rev=1.30&content-type=text/x-cvsweb-markup). Protokół wspiera pełne szyfrowanie. Niestety nie jest zbyt popularny i nigdy nie miał oficjalnego RFC. Nie wspiera re-używania połączenia, ani multipleksowania żądań.

### DNS over TLS ([DoT](https://en.wikipedia.org/wiki/DNS_over_TLS))

Ogłoszony w 2016 wspiera pełne szyfrowanie. Posiada jedną wadę. W większości przypadków działa w trybie oportunistycznym. To znaczy: jeśli nie można nawiązać połączenia TLS, przechodzi na zwykły DNS. Potencjalnie łatwy do zablokowania, gdyż używa niestandardowego portu 853. Niestety nie jest popularny wśród operatorów internetu.

### DNS over HTTPS ([DoH](https://en.wikipedia.org/wiki/DNS_over_HTTPS))

Najmłodszy spośród protokołów pretendujących do zastąpienia DNS. [https://tools.ietf.org/html/rfc8484](https://tools.ietf.org/html/rfc8484) Oparty jest w całości o HTTPS. Co ciekawe, minimalną zalecaną wersją HTTP dla DoH jest HTTP/2. W żądaniu HTTP przesyłamy zwykłe zapytanie DNS. Może to zrobić na dwa sposoby 

-   stare dobre zapytanie DNS – czyli binarna paczka danych w request body
-   Metodą GET z parametrami w URLu 

```bash
curl -H 'accept: application/dns-json' \
'https://mozilla.cloudflare-dns.com/dns-query?name=detektywi.it'
{
  "Status":0,
  "TC":false,
  "RD":true,
  "RA":true,
  "AD":false,
  "CD":false,
  "Question":[{
      "name":"detektywi.it.",
      "type":28
  }],
  "Answer":[{
      "name":"detektywi.it.",
      "type":28,
      "TTL":300,
      "data":"2606:4700:30::681c:1864"
    },{
      "name":"detektywi.it.",
      "type":28,
      "TTL":300,
      "data":"2606:4700:30::681c:1964"
  }]
}%
```

DNS od Googla również wspiera DoH i nie wymaga specjalnego nagłówka, więc zadziała w przeglądarce [https://dns.google/resolve?name=detektywi.it](https://dns.google/resolve?name=detektywi.it&type=AAAA)

Poza pełnym szyfrowaniem i kontrolą zgodności do zalet DoH należy zaliczyć użycie powszechnie używanego protokołu. Dzięki temu bardzo trudne jest wytropienie i zablokowanie zapytań DNS. ISP nie może w łatwy sposób zablokować dostępu do wybranych domen, ani nawet zobaczyć zapytania, dlatego wokół DoH narosło wiele kontrowersji. Brytyjscy dostawcy nazwali [Mozillę czarnym charakterem internetu](https://www.zdnet.com/article/uk-isp-group-names-mozilla-internet-villain-for-supporting-dns-over-https/), a nawet [jeden z twórców](https://en.wikipedia.org/wiki/Paul_Vixie) protokołu DNS [odradza korzystanie z DoH](https://twitter.com/paulvixie/status/1053886628832382977?s=20).

## Co zrobić? Jak żyć?

### Włącz DoH lub DoT

![](../../../../assets/uploads/external/1b056e3211ac.png)

O ile w Firefox działa to już od pewnego czasu, w [Chrome wsparcie dla DoH powinno się pojawić lada](https://support.google.com/chrome/a/thread/10152459?hl=en) dzień. [Android P wspiera DoT](https://security.googleblog.com/2018/04/dns-over-tls-support-in-android-p.html) domyślnie używa DoT, jeśli jest dostępny, co niestety jest rzadkością, więc warto go samemu włączyć, w szczególności po doniesieniach o [złośliwym działaniu Vodafone](https://forum.vodafone.co.uk/t5/Archive/Vodafone-poisoning-DNS-and-injecting-SSL-cert-when-browsing/td-p/2583152):

![](../../../../assets/uploads/external/bfb8b7510ea9.jpg)

### Pi Hole na ratunek

Niestety nie w każdym urządzeniu/przeglądarce możemy łatwo włączyć DoH. Jednak możemy zrobić przejściówkę ze zwykłego DNS w naszej sieci domowej do DoH. Jak to działa? Po pierwsze potrzebujemy zmienić adres DNS na naszym routerze na lokalny serwer DNS. Czasem tego nie da się zrobić, gdyż urządzenia, które dostajemy od ISP nie mają możliwości zmiany ustawień. Co wtedy? Wystarczy, że nasz serwer będzie również serwerem DHCP. Wtedy wraz z adresem IP przyzna poprawny adres serwera DNS (czyli swój). Możemy to zrobić tylko wtedy, gdy nasz router pozwala na wyłączenie DHCP.

![](../../../../assets/uploads/external/82f1de1e2229.png)

Na szczęście takie oprogramowanie już istnieje i jest bajecznie proste w konfiguracji. Projekt Pi Hole. Wystarczy zainstalować Pi Hole na raspberry pi albo jakimkolwiek innej maszynie (pi zero w zupełności wystarczy). Ja do tego celu wykorzystałem nieużywane ci20 – mały komputerek oparty o procesor MIPS (temat na inny post). Instrukcja krok po kroku znajduje się [tu](https://docs.pi-hole.net/main/basic-install/).

![](../../../../assets/uploads/external/c44a35e837ff.png)

Pi Hole to coś więcej niż tylko serwer DNS. Pozwala on na monitorowanie i, co ważniejsze, blokowanie niechcianych domen. Dzięki temu możemy bez adblocka wyłączyć niektóre reklamy, skrypty czy potencjalnie niebezpieczne strony.  

![](../../../../assets/uploads/external/17bb4dff8763.png)

### Zróbmy sobie proxy

Niestety sam Pi Hole to nie wszystko. Domyślnie pozwala na wybranie nam docelowego resolvera. Niestety domyślnie nie korzysta z DoH (co prawda można włączyć DNSSEC). Aby zapewnić sobie pełną prywatność, potrzebujemy w jakiś sposób zamienić zapytania DNS na HTTPS. Do tego celu możemy skorzystać z projektu [cloudflared](https://github.com/cloudflare/cloudflared). Stworzony przez Cloudflare zestaw narzędzi do korzystania z ich ekosystemu posiada most DNS→DoH. Jeśli z jakiegoś powodu nie chcemy korzystać z rozwiązań Cloudflare, napisanie prostego proxy DNS jest w zasięgu każdego. W internecie jest mnóstwo gotowych projektów, w tym jeden od facebooka – [doh-proxy](https://facebookexperimental.github.io/doh-proxy/).

Po uruchomieniu proxy musimy skonfigurować pi.hole do korzystania z lokalnego serwera DNS. I już możemy cieszyć się bezpiecznym, bardziej prywatnym Internetem. Wszystko jest opisane [tu](https://docs.pi-hole.net/guides/dns-over-https/). Warto skorzystać z [https://mozilla.cloudflare-dns.com/dns-query](https://mozilla.cloudflare-dns.com/dns-query) niż [https://1.1.1.1/dns-query](https://1.1.1.1/dns-query), gdyż [zbiera o nas mniej danych](https://developers.cloudflare.com/1.1.1.1/commitment-to-privacy/privacy-policy/firefox/). Oczywiście nic nie stoi na przeszkodzie, aby dodać więcej serwerów.

Jeśli z jakiegoś powodu nie chcemy korzystać z DoH, warto chociaż skorzystać z DoT. W podobny sposób można skonfigurować most DNS na DoT korzystając ze [Stubby](https://dnsprivacy.org/wiki/m/mobile.action#page/3145784) lub [Unbound](https://bartonbytes.com/posts/configure-pi-hole-for-dns-over-tls/). Ten drugi może nam zupełnie zastąpić Pi Hole, gdyż ma podobne funkcje, ale mniej przyjazny interfejs. Można też włączyć DoT na serwerze z Pi Hole, aby nawet w lokalnej sieci zapytania DNS były szyfrowane.

### 1.1.1.1 czy 8.8.8.8, a może 9.9.9.9?

Niestety nie ma dobrej odpowiedzi na to, któremu dostawcy najlepiej zaufać. Możemy wybrać ten, który najszybciej odpowiada. W [tym artykule](https://404.g-net.pl/2019/01/stad-do-internetu-1-1-1-1-8-8-8-8-a-moze-9-9-9-9/) opisano sposób na przetestowanie prędkości różnych serwerów. Co prawda namebench nie korzysta ani z DoT ani z DoH, ale zawsze może to być jakaś wskazówka, który serwer wybrać.  

![](../../../../assets/uploads/2021/12/Plot-4.jpeg)

[Czas odpowiedzi serwera DNS](https://chart-studio.plotly.com/~janisz/6.embed)

Oczywiście sam czas odpowiedzi to nie wszystko. Ważne jest również to, co dostajemy od serwera. Lokalny ISP może być zobowiązany do filtrowania odpowiedzi oraz udostępniania danych organom ścigania. Z drugiej strony DNS od dużego gracza może używać historii naszch zapytań do profilowania. Niektóre serwery wspierają technikę Extended Client Subnet ([ECS](https://en.wikipedia.org/wiki/EDNS_Client_Subnet)), która z jednej strony pozwala resolwerowy podać nam optymalny gelokalizacyjnie adres IP, a z drugiej strony zmniejsza naszą prywatność.

Jako followup do posta zostawiam [panel dyskusyjny na temat prywatności w kontekście DNS](https://youtu.be/Sd3QWZ76IZg).

A odpowiedź na pytanie postawione w tytule pytanie jest tu: [https://1.1.1.1/help](https://1.1.1.1/help)
