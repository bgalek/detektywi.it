---
title: "A TY, gdzie trzymasz swoje klucze?"
description: "Na tak postawione pytanie pewnie większość odpowie: w kieszeni, torebce lub plecaku. Jednak oczywiście nie chodzi o klucze do mieszkania, a o klucz prywatny. Dostęp bezhasłowy do serwerów ssh wymaga (oczywiście można…"
pubDate: "2018-11-15T13:00:02Z"
updatedDate: "2018-11-21T21:16:53Z"
author: "janiszt"
tags: ["security"]
wpId: 391
---

Na tak postawione pytanie pewnie większość odpowie: w kieszeni, torebce lub plecaku. Jednak oczywiście nie chodzi o klucze do mieszkania, a o klucz prywatny. Dostęp bezhasłowy do serwerów ssh wymaga (oczywiście można pozwolić na prawdziwie bez hasłowy dostęp, jednak wtedy powstaje pytanie, czy brak hasła nie jest hasłem) posiadania pary kluczy: prywatnego, którego nie udostępniamy nikomu, oraz publicznego, który trzymamy na serwerach, do których chcemy mieć dostęp. Nie będę tu pisał o kryptografi klucza publicznego, bo o tym można przeczytać [tu](http://www.deltami.edu.pl/temat/matematyka/kryptologia/2018/09/26/O_kryptografii_klucza_publicznego/). A o ciekawej aplikacji [krypton](https://krypt.co/), która pozwala trzymać nasz klucz prywatny w jednym miejscu – na telefonie.

Aplikacja Krypton służy jako tak zwany Uniwersalny 2nd Factor ([U2F](https://en.wikipedia.org/wiki/Universal_2nd_Factor)), czyli narzędzie pozwalające nas uwierzytelnić. Innymi przykładami podwójnego uwierzytelnienie są SMSy, kody zdrapki, tokeny, klucze U2F czy innego rodzaju kody czasowe ([TOTP](https://en.wikipedia.org/wiki/Time-based_One-time_Password_algorithm)). Dlaczego więc warto zainteresować się kryptonem?

Do minusów wszelkich kodów czasowych należy to, że są podatne na phishing. To znaczy, że dobrze przeprowadzony atak z człowiekiem w środku (ang. [man in the middle](https://pl.wikipedia.org/wiki/Atak_man_in_the_middle)) może wyłudzić od nas podanie kodu zupełnie nie zaufanej trzeciej stronie (ang. attacker). Jak się chronić przed tego typu atakami? Otóż najlepszym sposobem jest właśnie U2F, czyli narzędzie, które nie tylko pozwoli nas uwierzytelnić, ale również na drugiej strony przez sprawdzenie jej certyfikatu.

Do niedawna jedynym urządzeniem tego rodzaju był Yubikey, jednak wraz z popularyzacją [standardu U2F](https://fidoalliance.org/download/) liczba urządzeń się powiększa, a cena maleje ([patrz porównanie kluczy](https://github.com/hillbrad/U2FReviews#u2freviews)). Jednak te narzędzia również nie są wolne od wad. Wymagają kompatybilnego złącza w komputerze. W praktyce oznacza to, że powinniśmy mieć przy sobie klucz USB A (najlepiej z NFC) oraz przejściówkę na USB-C. Noszenie ich może być problematyczne, nawet jeśli będą częścią biżuterii.

> I made a little handout to go with the earrings and put a few up in my shop. I probably won’t make too many since it’s mostly for fun. [https://t.co/NPrHPnKjaM](https://t.co/NPrHPnKjaM) [pic.twitter.com/3tjBuOauDp](https://t.co/3tjBuOauDp)
> 
> — \*:･ﾟ✧ Samantha ✧･ﾟ:\* (@samantha\_gold) [December 11, 2017](https://twitter.com/samantha_gold/status/940293329836826624?ref_src=twsrc%5Etfw)

Nie musimy polegać tylko na fizycznym kluczu. Możemy mieć aplikację – Krypton. Jest to softwarowa implementacja U2F, która do poprawnego działania wymaga wtyczki do przeglądarki. Po instalacji aplikacji na telefonie i w przeglądarce parujemy urządzenia i już możemy dodać nasz telefon z Kryptonem jako klucz bezpieczeństwa w większości serwisów.

![](../../../../assets/uploads/2018/11/krypcodevops.svg)

Używanie Kryptona zamiast klucza U2F nie jest może najlepszą metodą zwiększania bezpieczeństwa (wciąż bardziej wierzę w klucz fizyczny), jednak to nie jedyna funkcjonalność aplikacji. Potrafi ona również uwierzytelniać nasze sesje SSH i podpisywać komity. Przy czym robi to w taki sposób, że klucz prywatny nigdy nie opuszcza telefonu (a przynajmniej tak obiecują autorzy – kod można podejrzeć [tu](https://github.com/kryptco)).

Aby to zrobić należy zainstalować program kr i sparować nasz telefon kodem QR (podobnie jak przeglądarkę). Pamiętaj instalowanie oprogramowania w poniższy sposób nie jest bezpieczne.

```bash
curl https://krypt.co/kr | sh
kr pair 
```

Następnie możemy dodać nasze zdalne serwery

```bash
kr add -s <USER>@<HOST>
```

Dodać podpisywanie komitów (Przeczytaj dlaczego tu i tam https://mikegerwitz.com/papers/git-horror-story https://stackoverflow.com/a/39708317/1387612)

```bash
kr codesign
kr codesign test
```

![](../../../../assets/uploads/2018/11/krypton_commit.jpg)

Połączyć z aws/bitbucket/digitalocean/gcp/github/ghe/gitlab/heroku

```bash
kr github
```

![](../../../../assets/uploads/2018/11/krypton_login.jpg)

Czy dowolnym innym serwerem poprzez dodanie klucza publicznego

```bash
kr me
```

Gdy ktokolwiek będzie wykonywał operację wymagającą klucza, zostaniemy o tym poinformowani i poproszeni o autoryzację na telefonie za pomocą stosownego powiadomienia.

Niestety Krypton wciąż nie wspiera importowania wcześniej utworzonych kluczy [kryptco/kr#173](https://github.com/kryptco/kr/issues/173)

Miłego podpisywania!  

![](../../../../assets/uploads/2018/11/Loading_green.gif)
