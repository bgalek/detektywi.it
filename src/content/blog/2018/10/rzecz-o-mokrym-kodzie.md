---
title: "Rzecz o mokrym kodzie"
description: "Jakiś czas temu w Polskiej programistycznej blogosferze pojawił się artykuł o jakości kodu. Autor zaczyna od przypomnienia reguły DRY (do not repeat yourself). W wielkim skrócie chodzi o to aby nie powtarzać kodu…"
pubDate: "2018-10-18T11:00:22Z"
updatedDate: "2018-11-16T12:41:34Z"
author: "janiszt"
tags: ["pol-zartem"]
heroImage: "../../../../assets/uploads/2018/10/725210818127167466-min.jpg"
wpId: 353
---

Jakiś czas temu w Polskiej programistycznej blogosferze pojawił się artykuł o [jakości kodu](www.samouczekprogramisty.pl/jakosc-kodu-a-oschle-pocalunki-jagny/). Autor zaczyna od przypomnienia reguły DRY (*do not repeat yourself*). W wielkim skrócie chodzi o to aby nie powtarzać kodu tylko wspólne części wynosić do współdzielonych modułów/bibliotek/funkcji. Niestety artykuł nie wspomina skrajnie odmiennego paradygmatu – WET (*write everything twice*).

> **Twierdzenie (Copiego-Pasta):** Metoda kopiuj wklej jest zbieżna dla każdego problemu.

Dowód powyższego twierdzenia pozostawiamy czytelnikowi jako samodzielne ćwiczenie.

Kiedy tworzymy mokry kod? Za każdym razem gdy chcemy powielić jakiś kawałek kodu już istniejącego w systemie. Zamiast [ekstrakcji do funkcji/klasy/metody](https://www.jetbrains.com/help/idea/extract-method.html) korzystamy z kopiuj-wklej. Zastanówmy się, jak zaczynamy nowy projekt? W większych firmach, zazwyczaj kopiuje się już istniejący projekt. Wyrzuca całą logikę biznesową i w ten sposób w 3 minuty mamy gotowy szkielet który możemy wypełnić. Gdy brakuje nam jakiejś wewnętrznej funkcjonalności po prostu kopiujemy ją z innego projektu. Co więcej nie jesteśmy ograniczeni do kopiowania tylko z wewnętrznych projektów. Równie dobrze kod możemy kopiować z dokumentacji, GitHuba, czy StackOverflow. Tu dochodzimy do sedna. Ile razy zdarzało Ci się kopiować kod ze StackOverflow. Puryści DRY pewnie zżymają się na takie przypadki: *“Przecież to powinno być zamknięte w bibliotekę i wrzucone do Mavane”* (patrz [incydent leftpada](https://www.theregister.co.uk/2016/03/23/npm_left_pad_chaos/)), ale prawda jest taka że nikt nie ma na to czasu.

![](../../../../assets/uploads/2018/10/Screenshot_2018-10-15-Savant-Elite2-Dual-Pedal-Kinesis-min.png)

Właśnie, nikt nie ma czasu. Jak możemy jeszcze bardziej zoptymalizować kopiowanie i wklejanie. Z pewnością każdy pamięta skrót klawiaturowy Ctrl-C/Ctrl+V czy da się szybciej? Oczywiście, istnieje specjalnie dedykowany sprzęt do tego Co prawda cena wydaje się wygórowana ale przecież czas to pieniądz a taki sprzęt zwróci nam się już po tygodniu. Gdybyśmy jednak chcieli oszczędzić to poniżej przedstawiam przepis jak identyczne pedały zrobić w domu za ułamek ceny oryginału. Do tego celu potrzebne nam będą

1.  [Pedały (najtańsze są te dla maszyn do tatuażu)](https://www.aliexpress.com/item/YAS-Acrylic-Tattoo-Machine-Footswitch-Power-Supply-Foot-Pedal-Controller-Red-Pro/32924323133.html)
2.  [Arduino UNO](https://www.aliexpress.com/item/Mini-USB-ATmega32U4-Pro-Micro-5V-16MHz-Board-Module-For-Arduino-Leonardo-ATMega-32U4-Controller-Pro/32888212119.html)
3.  Kabelki (ze starego komputera)
4.  Oporniki ([dlaczego?](http://www.thebox.myzen.co.uk/Tutorial/Inputs.html))
5.  Lutownica (kable możemy też, skręcić ze sobą i okleić taśmą żeby było taniej)
6.  Kabel USB-MicroUSB (od starego telefonu, teraz wszyscy i tak mają USB-C)

Wszystko łączymy według schematu [

![](../../../../assets/uploads/2018/10/schemat.svg)

](https://github.com/kdutkowski/pianogrammer/blob/master/schemat.svg)

I programujemy poniższym kodem:

```cpp
#include "Keyboard.h"

const int inputPin = 5;
const int inputPin2 = 7;

int buttonState;             
int buttonState2;            
int lastButtonState = LOW;   
int lastButtonState2 = LOW;  

long lastDebounceTime = 0;  
long debounceDelay = 30;    

void setup() {
  pinMode(inputPin, INPUT);
  pinMode(inputPin2, INPUT);
  Keyboard.begin();
  digitalWrite(inputPin2, LOW);
  digitalWrite(inputPin, LOW);
}

void loop() {
  int reading = digitalRead(inputPin);
  int reading2 = digitalRead(inputPin2);

  if (reading != lastButtonState && reading2 != lastButtonState2) {
    lastDebounceTime = millis();
  }

  if ((millis() - lastDebounceTime) > debounceDelay) {
    if (reading != buttonState) {
      buttonState = reading;

      if (buttonState == HIGH) {
        Keyboard.press(KEY_LEFT_CTRL);
        Keyboard.press('v');
        delay(30);
        Keyboard.releaseAll();
      }
    } else if (reading2 != buttonState2) {
      buttonState2 = reading2;

      if (buttonState2 == HIGH) {
        Keyboard.press(KEY_LEFT_CTRL);
        Keyboard.press('c');
        delay(30);
        Keyboard.releaseAll();
      }
    }
  }
  lastButtonState = reading;
  lastButtonState2 = reading2;
}
```

Warto zaznaczyć że kod również powstał o metodykę WET (został skopiowany z dokumentacji). Po wszystkim podłączamy do komputera i możemy cieszyć się naszym mokrym kodem.

Miłego kopiowania!

> These are two arduino powered pedals, guys from my office handed over to a dev, who perhaps does a bit too much "stackoverflow-programming" [pic.twitter.com/yqxSoBboNR](https://t.co/yqxSoBboNR)
> 
> — Jakub Nabrdalik 🇺🇦 (@jnabrdalik) [April 6, 2017](https://twitter.com/jnabrdalik/status/849992910502322176?ref_src=twsrc%5Etfw)

* * *

Całość dostępna jest [tu](https://github.com/kdutkowski/pianogrammer/). Nazwa Pianogrammer wzięła się z wyglądu pedałów które leżąc na podłodze przypominają [pedały fortepianu](https://pl.wikipedia.org/wiki/Fortepian#Peda%C5%82y). Dzięki temu nasza praca nabiera trochę więcej elegancji i nie wyglądamy jak zwykły [klawiszowiec](https://youtu.be/L_EbmueRJjI?t=36) ale jak [pianista](https://youtu.be/-RxqaEs-DvY?t=40)
