package MODEL.PSEUDOCODE;

import MODEL.FehlerVerwaltung;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;

public class ParserEinfach extends Parser {
   private int akthilfsplatz = 0;
   private int maxhilfsplatz = 0;
   private HashSet<String> hilfsbezeichner = new HashSet<>();
   private ArrayList<Bezeichner> hilfsStack = new ArrayList<>();

   public ParserEinfach(String var1, FehlerVerwaltung var2) {
      super(var1, var2, false);
   }

   @Override
   public String Parse() {
      this.Programm();
      this.VariableAusgeben();
      return this.ausgabe.AssemblerGeben();
   }

   private Bezeichner BezeichnerSuchen(String var1) {
      for (int var2 = 0; var2 < this.hilfsStack.size(); var2++) {
         String var3 = this.hilfsStack.get(var2).NamenGeben();
         int var4 = var3.indexOf(36);
         if (var1.equals(var3.substring(0, var4))) {
            return this.hilfsStack.get(var2);
         }
      }

      return this.bezeichner.containsKey(var1) ? this.bezeichner.get(var1) : null;
   }

   private void Programm() {
      if (this.aktToken == 10) {
         this.aktToken = this.scanner.NächstesToken();
         if (this.aktToken == 2) {
            this.programmname = this.scanner.BezeichnerGeben();
            this.aktToken = this.scanner.NächstesToken();
         } else {
            this.fehler.FehlerEintragen("Bezeichner erwartet", this.scanner.PositionGeben());
         }

         if (this.aktToken == 4) {
            this.aktToken = this.scanner.NächstesToken();
         } else {
            this.fehler.FehlerEintragen("Neue Zeile erwartet", this.scanner.PositionGeben());
         }

         while (this.aktToken == 12 || this.aktToken == 4) {
            if (this.aktToken == 12) {
               this.Variablenvereinbarung();
            } else {
               this.aktToken = this.scanner.NächstesToken();
            }
         }

         if (this.aktToken != 11) {
            this.Block();
            if (this.aktToken != 11) {
               this.fehler.FehlerEintragen("'endeprogramm' erwartet", this.scanner.PositionGeben());
            }

            this.aktToken = this.scanner.NächstesToken();
         }

         while (this.aktToken == 4) {
            this.aktToken = this.scanner.NächstesToken();
         }

         if (this.aktToken != 0) {
            this.fehler.FehlerEintragen("unzulässige Zeichen am Programmende", this.scanner.PositionGeben());
         }
      } else {
         this.fehler.FehlerEintragen("'programm' erwartet", this.scanner.PositionGeben());
      }

      this.ausgabe.BefehlEintragen("HOLD", "");
   }

   private void Variablenvereinbarung() {
      ArrayList<String> var2 = new ArrayList<String>();
      TypenBeschreibung var3 = new TypGanzzahl();
      this.aktToken = this.scanner.NächstesToken();
      if (this.aktToken != 2) {
         this.fehler.FehlerEintragen("Bezeichner erwartet", this.scanner.PositionGeben());
         this.SkipBisZeile();
         this.aktToken = this.scanner.NächstesToken();
      } else {
         do {
            String var1 = this.scanner.BezeichnerGeben();
            if (!this.bezeichner.containsKey(var1) && !var2.contains(var1)) {
               var2.add(var1);
            } else {
               this.fehler.FehlerEintragen("Bezeichner schon vereinbart", this.scanner.PositionGeben());
            }

            this.aktToken = this.scanner.NächstesToken();
            if (this.aktToken == 52) {
               this.aktToken = this.scanner.NächstesToken();
            }
         } while (this.aktToken == 2);

         if (this.aktToken == 50) {
            this.aktToken = this.scanner.NächstesToken();
            String var7 = this.scanner.BezeichnerGeben();
            if (this.aktToken == 2) {
               if (this.bezeichner.containsKey(var7) && this.bezeichner.get(var7).ArtGeben() == Bezeichner.Bezeichnerart.typ) {
                  var3 = this.bezeichner.get(var7).TypGeben();
               } else {
                  this.fehler.FehlerEintragen("Typenbezeichner erwartet", this.scanner.PositionGeben());
               }

               this.aktToken = this.scanner.NächstesToken();
            } else if (this.aktToken != 13) {
               this.fehler.FehlerEintragen("Typenbezeichner erwartet", this.scanner.PositionGeben());
               this.SkipBisZeile();
            } else {
               this.aktToken = this.scanner.NächstesToken();
               TypenBeschreibung var4 = new TypGanzzahl();
               int var5 = 10;
               if (this.aktToken == 62) {
                  this.aktToken = this.scanner.NächstesToken();
                  if (this.aktToken == 2) {
                     var7 = this.scanner.BezeichnerGeben();
                     if (this.bezeichner.containsKey(var7) && this.bezeichner.get(var7).ArtGeben() == Bezeichner.Bezeichnerart.typ) {
                        var4 = this.bezeichner.get(var7).TypGeben();
                     } else {
                        this.fehler.FehlerEintragen("Typenbezeichner erwartet", this.scanner.PositionGeben());
                     }

                     this.aktToken = this.scanner.NächstesToken();
                     if (this.aktToken == 64) {
                        this.aktToken = this.scanner.NächstesToken();
                        if (this.aktToken == 72) {
                           this.aktToken = this.scanner.NächstesToken();
                           if (this.aktToken == 3) {
                              int var6 = this.scanner.ZahlGeben();
                              if (var6 > 0 && var6 <= 32767) {
                                 var5 = var6;
                              } else {
                                 this.fehler.FehlerEintragen("Die Elementanzahl muss größer 0 und kleiner als 32768 sein.", this.scanner.PositionGeben());
                              }

                              this.aktToken = this.scanner.NächstesToken();
                              if (this.aktToken == 73) {
                                 this.aktToken = this.scanner.NächstesToken();
                              } else {
                                 this.fehler.FehlerEintragen("']' erwartet", this.scanner.PositionGeben());
                                 this.SkipBisZeile();
                              }
                           } else {
                              this.fehler.FehlerEintragen("Zahl erwartet", this.scanner.PositionGeben());
                              this.SkipBisZeile();
                           }
                        } else {
                           this.fehler.FehlerEintragen("'[' erwartet", this.scanner.PositionGeben());
                           this.SkipBisZeile();
                        }
                     } else {
                        this.fehler.FehlerEintragen("'>' erwartet", this.scanner.PositionGeben());
                        this.SkipBisZeile();
                     }
                  }
               } else {
                  this.fehler.FehlerEintragen("'<' erwartet", this.scanner.PositionGeben());
                  this.SkipBisZeile();
               }

               var3 = new TypFeld(var5, var4);
            }

            this.aktToken = this.scanner.NächstesToken();
         } else {
            this.fehler.FehlerEintragen("':' erwartet", this.scanner.PositionGeben());
            this.SkipBisZeile();
            this.aktToken = this.scanner.NächstesToken();
         }
      }

      for (String var10 : var2) {
         this.bezeichner.put(var10, new Bezeichner(var10, Bezeichner.Bezeichnerart.variable, var3));
      }
   }

   private void Block() {
      while (!this.BlockendeTesten() && this.aktToken != 0) {
         if (this.aktToken != 4) {
            this.ausgabe.MarkeEintragen("#Zeile " + this.scanner.ZeileGeben());
         }

         if (this.aktToken == 2) {
            this.Zuweisung();
         } else if (this.aktToken == 20) {
            this.BedingteAnweisung();
         } else if (this.aktToken == 30) {
            this.aktToken = this.scanner.NächstesToken();
            if (this.aktToken == 31) {
               this.aktToken = this.scanner.NächstesToken();
               this.WiederholungEingang();
            } else {
               this.WiederholungEnde();
            }
         } else if (this.aktToken == 35) {
            this.WiederholungZaehl();
         } else if (this.aktToken == 40) {
            this.WiederholungAlle();
         } else if (this.aktToken == 45) {
            this.MehrfachAuswahl();
         }

         if (this.aktToken == 4) {
            this.aktToken = this.scanner.NächstesToken();
         } else if (!this.BlockendeTesten()) {
            this.fehler.FehlerEintragen("'\n' erwartet", this.scanner.PositionGeben());
            if (this.aktToken != 2 && this.aktToken != 20 && this.aktToken != 30 && this.aktToken != 35) {
               this.aktToken = this.scanner.NächstesToken();
            }
         }
      }
   }

   private void Zuweisung() {
      String var1 = this.scanner.BezeichnerGeben();
      this.aktToken = this.scanner.NächstesToken();
      Bezeichner var3 = this.BezeichnerSuchen(var1);
      if (var3 == null) {
         this.fehler.FehlerEintragen("Unbekannte Variable " + var1, this.scanner.PositionGeben());
         var3 = new Bezeichner(var1, Bezeichner.Bezeichnerart.variable, this.aktToken == 72 ? new TypFeld(10, new TypGanzzahl()) : new TypGanzzahl());
      } else if (var3.ArtGeben() != Bezeichner.Bezeichnerart.variable) {
         this.fehler.FehlerEintragen("Variable erwartet", this.scanner.PositionGeben());
      }

      AttributVariable var4 = new AttributVariable(this.ausgabe, var3.TypGeben(), var3.NamenGeben());
      boolean var5 = this.aktToken == 72;
      TypenBeschreibung var6 = null;
      if (var5) {
         if (var3.TypGeben().TypGeben() != TypenBeschreibung.Typ.feld) {
            this.fehler.FehlerEintragen("Feld erwartet", this.scanner.PositionGeben());
         } else {
            var6 = ((TypFeld)var3.TypGeben()).ElementTypGeben();
         }

         this.aktToken = this.scanner.NächstesToken();
         Attribut var7 = this.Ausdruck();
         if (var7.TypGeben().TypGeben() != TypenBeschreibung.Typ.ganzzahl) {
            this.fehler.FehlerEintragen("Ganze Zahl erwartet", this.scanner.PositionGeben());
         }

         var7.Laden();
         var4.AdresseLaden(true);
         this.akthilfsplatz++;
         if (this.akthilfsplatz > this.maxhilfsplatz) {
            this.maxhilfsplatz = this.akthilfsplatz;
         }

         this.ausgabe.BefehlEintragen("STORE", "hi$" + this.akthilfsplatz);
         var4 = new AttributVariable(this.ausgabe, var3.TypGeben(), "hi$" + this.akthilfsplatz);
         if (this.aktToken == 73) {
            this.aktToken = this.scanner.NächstesToken();
         } else {
            this.fehler.FehlerEintragen("']' erwartet", this.scanner.PositionGeben());
         }
      }

      if (this.aktToken == 53) {
         this.aktToken = this.scanner.NächstesToken();
      } else {
         this.fehler.FehlerEintragen("'=' erwartet", this.scanner.PositionGeben());
         if (this.aktToken == 60) {
            this.aktToken = this.scanner.NächstesToken();
         }
      }

      Attribut var2 = this.Ausdruck();
      TypenBeschreibung var10 = var2.TypGeben();
      if (var5) {
         var2.Laden();
         if (!var6.TypIstGleich(var10)) {
            this.fehler.FehlerEintragen("Elementtyp erwartet", this.scanner.PositionGeben());
         }

         this.ausgabe.BefehlEintragen("STORE", "(hi$" + this.akthilfsplatz + ")");
         this.akthilfsplatz--;
      } else if (var4.TypGeben().TypGeben() == TypenBeschreibung.Typ.feld) {
         TypFeld var8 = (TypFeld)var4.TypGeben();
         if (var2.TypGeben().TypGeben() != TypenBeschreibung.Typ.feld) {
            this.fehler.FehlerEintragen("Feld erwartet", this.scanner.PositionGeben());
         } else {
            TypFeld var9 = (TypFeld)var2.TypGeben();
            if (var9.SpeicherbedarfGeben() != var8.SpeicherbedarfGeben()) {
               this.fehler.FehlerEintragen("Die Felder müssen gleiche Länge haben", this.scanner.PositionGeben());
            } else if (var9.TypGeben() != var8.TypGeben()) {
               this.fehler.FehlerEintragen("Die Felder müssen gleichen Elementtyp haben", this.scanner.PositionGeben());
            }
         }

         if (var8.SpeicherbedarfGeben() == 1) {
            var2.Laden();
            this.ausgabe.BefehlEintragen("STORE", var1);
         } else {
            if (this.maxhilfsplatz < 2) {
               this.maxhilfsplatz = 2;
            }

            var2.AdresseLaden(false);
            this.ausgabe.BefehlEintragen("STORE", "hi$1");
            var4.AdresseLaden(false);
            this.ausgabe.BefehlEintragen("STORE", "hi$2");
            this.ausgabe.BefehlEintragen("LOAD", "(hi$1)");
            this.ausgabe.BefehlEintragen("STORE", "(hi$2)");

            for (int var11 = 2; var11 <= var8.SpeicherbedarfGeben(); var11++) {
               this.ausgabe.BefehlEintragen("LOAD", "hi$1");
               this.ausgabe.BefehlEintragen("ADDI", "1");
               this.ausgabe.BefehlEintragen("STORE", "hi$1");
               this.ausgabe.BefehlEintragen("LOAD", "hi$2");
               this.ausgabe.BefehlEintragen("ADDI", "1");
               this.ausgabe.BefehlEintragen("STORE", "hi$2");
               this.ausgabe.BefehlEintragen("LOAD", "(hi$1)");
               this.ausgabe.BefehlEintragen("STORE", "(hi$2)");
            }
         }
      } else {
         var2.Laden();
         if (!var3.TypGeben().TypIstGleich(var10)) {
            this.fehler.FehlerEintragen("gleiche Typen erwartet", this.scanner.PositionGeben());
         }

         this.ausgabe.BefehlEintragen("STORE", var3.NamenGeben());
      }
   }

   private Attribut Ausdruck() {
      Attribut var1 = this.AusdruckUnd();
      if (this.aktToken == 67) {
         if (var1.TypGeben().TypGeben() != TypenBeschreibung.Typ.wahrheitswert) {
            this.fehler.FehlerEintragen("Wahrheitswert erwartet", this.scanner.PositionGeben());
         }

         var1 = AttributBedingung.BedingungErzeugen(var1, this.ausgabe);

         while (this.aktToken == 67) {
            this.aktToken = this.scanner.NächstesToken();
            ArrayList var2 = ((AttributBedingung)var1).SprunglisteFixierenundGeben(false);
            var1 = this.AusdruckUnd();
            if (var1.TypGeben().TypGeben() != TypenBeschreibung.Typ.wahrheitswert) {
               this.fehler.FehlerEintragen("Wahrheitswert erwartet", this.scanner.PositionGeben());
            }

            var1 = AttributBedingung.BedingungErzeugen(var1, this.ausgabe);
            ((AttributBedingung)var1).SprüngeAnfügen(true, var2);
         }
      }

      return var1;
   }

   private Attribut AusdruckUnd() {
      Attribut var1 = this.AusdruckVergleich();
      if (this.aktToken == 66) {
         if (var1.TypGeben().TypGeben() != TypenBeschreibung.Typ.wahrheitswert) {
            this.fehler.FehlerEintragen("Wahrheitswert erwartet", this.scanner.PositionGeben());
         }

         var1 = AttributBedingung.BedingungErzeugen(var1, this.ausgabe);

         while (this.aktToken == 66) {
            this.aktToken = this.scanner.NächstesToken();
            ArrayList var2 = ((AttributBedingung)var1).SprunglisteFixierenundGeben(true);
            var1 = this.AusdruckVergleich();
            if (var1.TypGeben().TypGeben() != TypenBeschreibung.Typ.wahrheitswert) {
               this.fehler.FehlerEintragen("Wahrheitswert erwartet", this.scanner.PositionGeben());
            }

            var1 = AttributBedingung.BedingungErzeugen(var1, this.ausgabe);
            ((AttributBedingung)var1).SprüngeAnfügen(false, var2);
         }
      }

      return var1;
   }

   private Attribut AusdruckVergleich() {
      Attribut var3 = this.AusdruckStrich();
      String var2 = "";
      if (this.aktToken == 60) {
         var2 = "JMPZ";
      } else if (this.aktToken == 61) {
         var2 = "JMPNZ";
      } else if (this.aktToken == 62) {
         var2 = "JMPN";
      } else if (this.aktToken == 63) {
         var2 = "JMPNP";
      } else if (this.aktToken == 64) {
         var2 = "JMPP";
      } else {
         if (this.aktToken != 65) {
            return var3;
         }

         var2 = "JMPNN";
      }

      int var1 = 0;
      if (var3 instanceof AttributGeladen) {
         this.akthilfsplatz++;
         if (this.akthilfsplatz > this.maxhilfsplatz) {
            this.maxhilfsplatz = this.akthilfsplatz;
         }

         this.ausgabe.BefehlEintragen("STORE", "hi$" + this.akthilfsplatz);
         var3 = new AttributVariable(this.ausgabe, var3.TypGeben(), "hi$" + this.akthilfsplatz);
         var1 = 1;
      }

      this.aktToken = this.scanner.NächstesToken();
      Attribut var4 = this.AusdruckStrich();
      if (var3.TypGeben().TypGeben() != TypenBeschreibung.Typ.ganzzahl && var3.TypGeben().TypGeben() != TypenBeschreibung.Typ.wahrheitswert) {
         this.fehler.FehlerEintragen("Vergleiche nur für ganze Zahlen oder Wahrheitswerte erlaubt", this.scanner.PositionGeben());
      } else if (!var3.TypGeben().TypIstGleich(var4.TypGeben())) {
         this.fehler.FehlerEintragen("gleiche Typen erwartet", this.scanner.PositionGeben());
      }

      if (var4 instanceof AttributBedingung) {
         var4.Laden();
         var4 = new AttributGeladen(this.ausgabe, var4.TypGeben());
      }

      if (var4 instanceof AttributGeladen) {
         this.akthilfsplatz++;
         if (this.akthilfsplatz > this.maxhilfsplatz) {
            this.maxhilfsplatz = this.akthilfsplatz;
         }

         this.ausgabe.BefehlEintragen("STORE", "hi$" + this.akthilfsplatz);
         var4 = new AttributVariable(this.ausgabe, var4.TypGeben(), "hi$" + this.akthilfsplatz);
         var1++;
      }

      var3.Laden();
      var4.Operation("CMP");
      this.akthilfsplatz -= var1;
      this.ausgabe.BefehlEintragen(var2, "M$");
      return new AttributBedingung(this.ausgabe, this.ausgabe.CodepositionGeben());
   }

   private Attribut AusdruckStrich() {
      Attribut var3 = this.AusdruckPunkt();

      while (this.aktToken == 54 || this.aktToken == 55) {
         String var2 = "";
         if (this.aktToken == 54) {
            var2 = "ADD";
         } else if (this.aktToken == 55) {
            var2 = "SUB";
         }

         int var1 = 0;
         if (var3 instanceof AttributGeladen) {
            this.akthilfsplatz++;
            if (this.akthilfsplatz > this.maxhilfsplatz) {
               this.maxhilfsplatz = this.akthilfsplatz;
            }

            this.ausgabe.BefehlEintragen("STORE", "hi$" + this.akthilfsplatz);
            var3 = new AttributVariable(this.ausgabe, var3.TypGeben(), "hi$" + this.akthilfsplatz);
            var1 = 1;
         }

         this.aktToken = this.scanner.NächstesToken();
         Attribut var4 = this.AusdruckPunkt();
         if (var4.TypGeben().TypGeben() != TypenBeschreibung.Typ.ganzzahl || var3.TypGeben().TypGeben() != TypenBeschreibung.Typ.ganzzahl) {
            this.fehler.FehlerEintragen("'+' und '-' nur für ganze Zahlen möglich", this.scanner.PositionGeben());
         }

         if (var4 instanceof AttributGeladen && var2.equals("ADD")) {
            var3.Operation(var2);
         } else {
            if (var4 instanceof AttributGeladen) {
               this.akthilfsplatz++;
               if (this.akthilfsplatz > this.maxhilfsplatz) {
                  this.maxhilfsplatz = this.akthilfsplatz;
               }

               this.ausgabe.BefehlEintragen("STORE", "hi$" + this.akthilfsplatz);
               var4 = new AttributVariable(this.ausgabe, var4.TypGeben(), "hi$" + this.akthilfsplatz);
               var1++;
            }

            var3.Laden();
            var4.Operation(var2);
         }

         var3 = new AttributGeladen(this.ausgabe, var3.TypGeben());
         this.akthilfsplatz -= var1;
      }

      return var3;
   }

   private Attribut AusdruckPunkt() {
      Attribut var3 = this.Faktor();

      while (this.aktToken == 56 || this.aktToken == 57 || this.aktToken == 58) {
         String var2 = "";
         if (this.aktToken == 56) {
            var2 = "MUL";
         } else if (this.aktToken == 57) {
            var2 = "DIV";
         } else if (this.aktToken == 58) {
            var2 = "MOD";
         }

         int var1 = 0;
         if (var3 instanceof AttributGeladen) {
            this.akthilfsplatz++;
            if (this.akthilfsplatz > this.maxhilfsplatz) {
               this.maxhilfsplatz = this.akthilfsplatz;
            }

            this.ausgabe.BefehlEintragen("STORE", "hi$" + this.akthilfsplatz);
            var3 = new AttributVariable(this.ausgabe, var3.TypGeben(), "hi$" + this.akthilfsplatz);
            var1 = 1;
         }

         this.aktToken = this.scanner.NächstesToken();
         Attribut var4 = this.Faktor();
         if (var3.TypGeben().TypGeben() != TypenBeschreibung.Typ.ganzzahl || var3.TypGeben().TypGeben() != TypenBeschreibung.Typ.ganzzahl) {
            this.fehler.FehlerEintragen("'*', '/' und '%' nur für ganze Zahlen möglich", this.scanner.PositionGeben());
         }

         if (var4 instanceof AttributGeladen && var2.equals("MUL")) {
            var3.Operation(var2);
         } else {
            if (var4 instanceof AttributGeladen) {
               this.akthilfsplatz++;
               if (this.akthilfsplatz > this.maxhilfsplatz) {
                  this.maxhilfsplatz = this.akthilfsplatz;
               }

               this.ausgabe.BefehlEintragen("STORE", "hi$" + this.akthilfsplatz);
               var4 = new AttributVariable(this.ausgabe, var4.TypGeben(), "hi$" + this.akthilfsplatz);
               var1++;
            }

            var3.Laden();
            var4.Operation(var2);
         }

         var3 = new AttributGeladen(this.ausgabe, new TypGanzzahl());
         this.akthilfsplatz -= var1;
      }

      return var3;
   }

   private Attribut Faktor() {
      Attribut var1;
      if (this.aktToken == 2) {
         String var2 = this.scanner.BezeichnerGeben();
         TypenBeschreibung var3 = new TypGanzzahl();
         Bezeichner var4 = this.BezeichnerSuchen(var2);
         if (var4 == null) {
            this.fehler.FehlerEintragen("Unbekannter Bezeichner " + var2, this.scanner.PositionGeben());
         } else if (var4.ArtGeben() != Bezeichner.Bezeichnerart.variable && var4.ArtGeben() != Bezeichner.Bezeichnerart.konstante) {
            this.fehler.FehlerEintragen("Variablenbezeichner oder Konstantenbezeichner erwartet: " + var2, this.scanner.PositionGeben());
         } else {
            var3 = var4.TypGeben();
         }

         if (var4 == null) {
            var1 = new AttributVariable(this.ausgabe, var3, var2);
         } else if (var4 instanceof BezeichnerKonstante) {
            var1 = new AttributKonstante(this.ausgabe, var3, ((BezeichnerKonstante)var4).WertGeben());
         } else {
            var1 = new AttributVariable(this.ausgabe, var3, var4.NamenGeben());
         }

         this.aktToken = this.scanner.NächstesToken();
         if (this.aktToken == 72) {
            if (var3.TypGeben() == TypenBeschreibung.Typ.feld) {
               var3 = ((TypFeld)var3).ElementTypGeben();
            } else {
               var3 = new TypGanzzahl();
               this.fehler.FehlerEintragen("Feldbezeichner erwartet", this.scanner.PositionGeben());
            }

            this.aktToken = this.scanner.NächstesToken();
            Attribut var5 = this.Ausdruck();
            if (this.aktToken == 73) {
               this.aktToken = this.scanner.NächstesToken();
            } else {
               this.fehler.FehlerEintragen("']' erwartet", this.scanner.PositionGeben());
               if (!this.BlockendeTesten() && this.aktToken != 4) {
                  this.aktToken = this.scanner.NächstesToken();
               }
            }

            var5.Laden();
            var1.AdresseLaden(true);
            this.akthilfsplatz++;
            if (this.akthilfsplatz > this.maxhilfsplatz) {
               this.maxhilfsplatz = this.akthilfsplatz;
            }

            this.ausgabe.BefehlEintragen("STORE", "hi$" + this.akthilfsplatz);
            this.ausgabe.BefehlEintragen("LOAD", "(hi$" + this.akthilfsplatz + ")");
            this.akthilfsplatz--;
            var1 = new AttributGeladen(this.ausgabe, var3);
         }
      } else if (this.aktToken == 3) {
         var1 = new AttributKonstante(this.ausgabe, new TypGanzzahl(), this.scanner.ZahlGeben());
         this.aktToken = this.scanner.NächstesToken();
      } else if (this.aktToken == 70) {
         this.aktToken = this.scanner.NächstesToken();
         var1 = this.Ausdruck();
         if (this.aktToken == 71) {
            this.aktToken = this.scanner.NächstesToken();
         } else {
            this.fehler.FehlerEintragen("')' erwartet", this.scanner.PositionGeben());
            if (!this.BlockendeTesten() && this.aktToken != 4) {
               this.aktToken = this.scanner.NächstesToken();
            }
         }
      } else if (this.aktToken == 68) {
         this.aktToken = this.scanner.NächstesToken();
         var1 = this.Faktor();
         if (var1.TypGeben().TypGeben() != TypenBeschreibung.Typ.wahrheitswert) {
            this.fehler.FehlerEintragen("Wahrheitswert erwartet", this.scanner.PositionGeben());
         }

         if (var1 instanceof AttributBedingung) {
            ((AttributBedingung)var1).SprüngeVertauschen();
         } else {
            var1.Laden();
            this.ausgabe.BefehlEintragen("ADDI", "1");
            this.ausgabe.BefehlEintragen("MODI", "2");
            var1 = new AttributGeladen(this.ausgabe, new TypWahrheitswert());
         }
      } else if (this.aktToken == 54) {
         this.aktToken = this.scanner.NächstesToken();
         var1 = this.Faktor();
         if (var1.TypGeben().TypGeben() != TypenBeschreibung.Typ.ganzzahl) {
            this.fehler.FehlerEintragen("Ganze Zahl erwartet", this.scanner.PositionGeben());
         }
      } else if (this.aktToken == 55) {
         this.aktToken = this.scanner.NächstesToken();
         var1 = this.Faktor();
         if (var1.TypGeben().TypGeben() != TypenBeschreibung.Typ.ganzzahl) {
            this.fehler.FehlerEintragen("Ganze Zahl erwartet", this.scanner.PositionGeben());
         }

         byte var7 = 0;
         if (var1 instanceof AttributGeladen) {
            this.akthilfsplatz++;
            if (this.akthilfsplatz > this.maxhilfsplatz) {
               this.maxhilfsplatz = this.akthilfsplatz;
            }

            this.ausgabe.BefehlEintragen("STORE", "hi$" + this.akthilfsplatz);
            var1 = new AttributVariable(this.ausgabe, var1.TypGeben(), "hi$" + this.akthilfsplatz);
            var7 = 1;
         }

         this.ausgabe.BefehlEintragen("LOADI", "0");
         var1.Operation("SUB");
         var1 = new AttributGeladen(this.ausgabe, var1.TypGeben());
         this.akthilfsplatz -= var7;
      } else {
         this.fehler.FehlerEintragen("Bezeichner, Zahl 'nicht' oder '(' erwartet", this.scanner.PositionGeben());
         var1 = new AttributKonstante(this.ausgabe, new TypGanzzahl(), 0);
         if (!this.BlockendeTesten()) {
            this.aktToken = this.scanner.NächstesToken();
         }
      }

      return var1;
   }

   private void BedingteAnweisung() {
      int var1 = this.ausgabe.MarkennummerGeben();
      this.aktToken = this.scanner.NächstesToken();
      Attribut var2 = this.Ausdruck();
      if (var2.TypGeben().TypGeben() != TypenBeschreibung.Typ.wahrheitswert) {
         this.fehler.FehlerEintragen("Wahrheitswert erwartet", this.scanner.PositionGeben());
      }

      AttributBedingung var3 = AttributBedingung.BedingungErzeugen(var2, this.ausgabe);
      ArrayList var4 = var3.SprunglisteFixierenundGeben(true);
      if (this.aktToken == 21) {
         this.aktToken = this.scanner.NächstesToken();
      } else {
         this.fehler.FehlerEintragen("'dann' erwartet", this.scanner.PositionGeben());
      }

      if (this.aktToken == 4) {
         this.aktToken = this.scanner.NächstesToken();
      } else {
         this.fehler.FehlerEintragen("Zeilenwechsel erwartet", this.scanner.PositionGeben());
      }

      this.Block();
      if (this.aktToken == 22 || this.aktToken == 23) {
         this.ausgabe.BefehlEintragen("JMP", "M$" + var1);
      }

      while (this.aktToken == 22) {
         var3.SprüngeFixieren(var4);
         this.aktToken = this.scanner.NächstesToken();
         var2 = this.Ausdruck();
         if (var2.TypGeben().TypGeben() != TypenBeschreibung.Typ.wahrheitswert) {
            this.fehler.FehlerEintragen("Wahrheitswert erwartet", this.scanner.PositionGeben());
         }

         var3 = AttributBedingung.BedingungErzeugen(var2, this.ausgabe);
         var4 = var3.SprunglisteFixierenundGeben(true);
         if (this.aktToken == 21) {
            this.aktToken = this.scanner.NächstesToken();
         } else {
            this.fehler.FehlerEintragen("'dann' erwartet", this.scanner.PositionGeben());
         }

         if (this.aktToken == 4) {
            this.aktToken = this.scanner.NächstesToken();
         } else {
            this.fehler.FehlerEintragen("Zeilenwechsel erwartet", this.scanner.PositionGeben());
         }

         this.Block();
         if (this.aktToken == 22 || this.aktToken == 23) {
            this.ausgabe.BefehlEintragen("JMP", "M$" + var1);
         }
      }

      var3.SprüngeFixieren(var4);
      if (this.aktToken == 23) {
         this.aktToken = this.scanner.NächstesToken();
         if (this.aktToken == 4) {
            this.aktToken = this.scanner.NächstesToken();
         } else {
            this.fehler.FehlerEintragen("Zeilenwechsel erwartet", this.scanner.PositionGeben());
         }

         this.Block();
      }

      this.ausgabe.MarkeEintragen("M$" + var1);
      if (this.aktToken != 24) {
         this.fehler.FehlerEintragen("'endefalls' erwartet", this.scanner.PositionGeben());
      }

      this.aktToken = this.scanner.NächstesToken();
   }

   private void MehrfachAuswahl() {
      int var1 = Integer.MAX_VALUE;
      int var2 = Integer.MIN_VALUE;
      int var3 = this.ausgabe.MarkennummerGeben();
      int var4 = this.ausgabe.MarkennummerGeben();
      int var5 = this.ausgabe.MarkennummerGeben();
      HashMap var6 = new HashMap();
      this.aktToken = this.scanner.NächstesToken();
      Attribut var9 = this.Ausdruck();
      if (var9.TypGeben().TypGeben() != TypenBeschreibung.Typ.ganzzahl) {
         this.fehler.FehlerEintragen("ganze Zahl erwartet", this.scanner.PositionGeben());
      }

      if (this.aktToken == 4) {
         this.aktToken = this.scanner.NächstesToken();
      } else {
         this.fehler.FehlerEintragen("Zeilenwechsel erwartet", this.scanner.PositionGeben());
      }

      var9.Laden();
      this.ausgabe.BefehlEintragen("CMP", "0");
      int var8 = this.ausgabe.CodepositionGeben();
      this.ausgabe.BefehlEintragen("JMPP", "M$" + var4);
      this.ausgabe.BefehlEintragen("SUB", "0");
      int var7 = this.ausgabe.CodepositionGeben();
      this.ausgabe.BefehlEintragen("JMPN", "M$" + var4);
      this.ausgabe.BefehlEintragen("ADDI", "M$" + var5);
      this.akthilfsplatz++;
      if (this.akthilfsplatz > this.maxhilfsplatz) {
         this.maxhilfsplatz = this.akthilfsplatz;
      }

      this.ausgabe.BefehlEintragen("STORE", "hi$" + this.akthilfsplatz);
      this.ausgabe.BefehlEintragen("LOAD", "(hi$" + this.akthilfsplatz + ")");
      this.ausgabe.BefehlEintragen("STORE", "hi$" + this.akthilfsplatz);
      this.ausgabe.BefehlEintragen("JMP", "(hi$" + this.akthilfsplatz + ")");
      this.akthilfsplatz--;

      while (this.aktToken == 46) {
         this.aktToken = this.scanner.NächstesToken();
         String var10 = "M$" + this.ausgabe.MarkennummerGeben();
         int var11 = 0;
         if (this.aktToken == 3) {
            var11 = this.scanner.ZahlGeben();
            this.aktToken = this.scanner.NächstesToken();
         } else {
            this.fehler.FehlerEintragen("Zahl erwartet", this.scanner.PositionGeben());
         }

         if (var6.containsKey(var11)) {
            this.fehler.FehlerEintragen("Auswahlwert darf nicht doppelt vorkommen", this.scanner.PositionGeben());
         } else {
            var6.put(var11, var10);
         }

         if (var11 < var1) {
            var1 = var11;
         }

         if (var11 > var2) {
            var2 = var11;
         }

         while (this.aktToken == 52) {
            this.aktToken = this.scanner.NächstesToken();
            var11 = 0;
            if (this.aktToken == 3) {
               var11 = this.scanner.ZahlGeben();
               this.aktToken = this.scanner.NächstesToken();
            } else {
               this.fehler.FehlerEintragen("Zahl erwartet", this.scanner.PositionGeben());
            }

            if (var6.containsKey(var11)) {
               this.fehler.FehlerEintragen("Auswahlwert darf nicht doppelt vorkommen", this.scanner.PositionGeben());
            } else {
               var6.put(var11, var10);
            }

            if (var11 < var1) {
               var1 = var11;
            }

            if (var11 > var2) {
               var2 = var11;
            }
         }

         if (this.aktToken == 50) {
            this.aktToken = this.scanner.NächstesToken();
         } else {
            this.fehler.FehlerEintragen("':' erwartet", this.scanner.PositionGeben());
         }

         if (this.aktToken == 4) {
            this.aktToken = this.scanner.NächstesToken();
         } else {
            this.fehler.FehlerEintragen("Zeilenwechsel erwartet", this.scanner.PositionGeben());
         }

         this.ausgabe.MarkeEintragen(var10);
         this.Block();
         this.ausgabe.BefehlEintragen("JMP", "M$" + var3);
      }

      this.ausgabe.MarkeEintragen("M$" + var4);
      if (this.aktToken == 23) {
         this.aktToken = this.scanner.NächstesToken();
         if (this.aktToken == 50) {
            this.aktToken = this.scanner.NächstesToken();
         } else {
            this.fehler.FehlerEintragen("':' erwartet", this.scanner.PositionGeben());
         }

         if (this.aktToken == 4) {
            this.aktToken = this.scanner.NächstesToken();
         } else {
            this.fehler.FehlerEintragen("Zeilenwechsel erwartet", this.scanner.PositionGeben());
         }

         this.Block();
      }

      this.ausgabe.BefehlEintragen("JMP", "M$" + var3);
      if (this.aktToken != 47) {
         this.fehler.FehlerEintragen("'endeunterscheide' erwartet", this.scanner.PositionGeben());
      }

      this.aktToken = this.scanner.NächstesToken();
      this.ausgabe.AdressteilSetzen(var8, var2 + "");
      this.ausgabe.AdressteilSetzen(var7, var1 + "");
      this.ausgabe.MarkeEintragen("M$" + var5);
      if (var1 <= var2) {
         for (int var12 = var1; var12 <= var2; var12++) {
            if (var6.containsKey(var12)) {
               this.ausgabe.BefehlEintragen("WORD", (String)var6.get(var12));
            } else {
               this.ausgabe.BefehlEintragen("WORD", "M$" + var4);
            }
         }
      } else {
         this.ausgabe.BefehlEintragen("WORD", "M$" + var4);
      }

      this.ausgabe.MarkeEintragen("M$" + var3);
   }

   private void WiederholungEingang() {
      int var1 = this.ausgabe.MarkennummerGeben();
      this.ausgabe.MarkeEintragen("M$" + var1);
      Attribut var2 = this.Ausdruck();
      if (var2.TypGeben().TypGeben() != TypenBeschreibung.Typ.wahrheitswert) {
         this.fehler.FehlerEintragen("Wahrheitswert erwartet", this.scanner.PositionGeben());
      }

      AttributBedingung var3 = AttributBedingung.BedingungErzeugen(var2, this.ausgabe);
      ArrayList var4 = var3.SprunglisteFixierenundGeben(true);
      if (this.aktToken == 4) {
         this.aktToken = this.scanner.NächstesToken();
      } else {
         this.fehler.FehlerEintragen("Zeilenwechsel erwartet", this.scanner.PositionGeben());
      }

      this.Block();
      this.ausgabe.BefehlEintragen("JMP", "M$" + var1);
      var3.SprüngeFixieren(var4);
      if (this.aktToken != 32) {
         this.fehler.FehlerEintragen("'endewiederhole' erwartet", this.scanner.PositionGeben());
      }

      if (this.BlockendeTesten()) {
         this.aktToken = this.scanner.NächstesToken();
      }
   }

   private void WiederholungEnde() {
      int var1 = this.ausgabe.MarkennummerGeben();
      this.ausgabe.MarkeEintragen("M$" + var1);
      if (this.aktToken == 4) {
         this.aktToken = this.scanner.NächstesToken();
      } else {
         this.fehler.FehlerEintragen("Zeilenwechsel erwartet", this.scanner.PositionGeben());
      }

      this.Block();
      if (this.aktToken == 33) {
         this.aktToken = this.scanner.NächstesToken();
      } else {
         this.fehler.FehlerEintragen("'bis' erwartet", this.scanner.PositionGeben());
      }

      Attribut var2 = this.Ausdruck();
      if (var2.TypGeben().TypGeben() != TypenBeschreibung.Typ.wahrheitswert) {
         this.fehler.FehlerEintragen("Wahrheitswert erwartet", this.scanner.PositionGeben());
      }

      AttributBedingung var3 = AttributBedingung.BedingungErzeugen(var2, this.ausgabe);
      ArrayList var4 = var3.SprunglisteFixierenundGeben(true);
      var3.SprüngeFixierenAnMarke(var4, var1);
      if (this.aktToken == 4) {
         this.aktToken = this.scanner.NächstesToken();
      } else {
         this.fehler.FehlerEintragen("Zeilenwechsel erwartet", this.scanner.PositionGeben());
      }
   }

   private void WiederholungZaehl() {
      int var1 = this.ausgabe.MarkennummerGeben();
      int var2 = this.ausgabe.MarkennummerGeben();
      this.akthilfsplatz++;
      if (this.akthilfsplatz > this.maxhilfsplatz) {
         this.maxhilfsplatz = this.akthilfsplatz;
      }

      String var6 = "hi$" + this.akthilfsplatz;
      this.aktToken = this.scanner.NächstesToken();
      String var5;
      if (this.aktToken == 2) {
         var5 = this.scanner.BezeichnerGeben() + "$" + (this.hilfsStack.size() + 1);
         this.aktToken = this.scanner.NächstesToken();
      } else {
         this.fehler.FehlerEintragen("Bezeichner erwartet", this.scanner.PositionGeben());
         var5 = "dummy";
      }

      if (this.aktToken == 36) {
         this.aktToken = this.scanner.NächstesToken();
      } else {
         this.fehler.FehlerEintragen("'von' erwartet", this.scanner.PositionGeben());
      }

      Attribut var7 = this.Ausdruck();
      if (var7.TypGeben().TypGeben() != TypenBeschreibung.Typ.ganzzahl) {
         this.fehler.FehlerEintragen("ganze Zahl erwartet", this.scanner.PositionGeben());
      }

      var7.Laden();
      this.ausgabe.BefehlEintragen("STORE", var5);
      if (this.aktToken == 33) {
         this.aktToken = this.scanner.NächstesToken();
      } else {
         this.fehler.FehlerEintragen("'bis' erwartet", this.scanner.PositionGeben());
      }

      var7 = this.Ausdruck();
      if (var7.TypGeben().TypGeben() != TypenBeschreibung.Typ.ganzzahl) {
         this.fehler.FehlerEintragen("ganze Zahl erwartet", this.scanner.PositionGeben());
      }

      var7.Laden();
      this.ausgabe.BefehlEintragen("STORE", var6);
      int var3;
      if (this.aktToken == 37) {
         this.aktToken = this.scanner.NächstesToken();
         boolean var4 = false;
         if (this.aktToken == 54) {
            this.aktToken = this.scanner.NächstesToken();
         } else if (this.aktToken == 55) {
            this.aktToken = this.scanner.NächstesToken();
            var4 = true;
         }

         if (this.aktToken == 3) {
            var3 = this.scanner.ZahlGeben();
            this.aktToken = this.scanner.NächstesToken();
         } else {
            this.fehler.FehlerEintragen("Zahl erwartet", this.scanner.PositionGeben());
            var3 = 1;
         }

         if (var4) {
            var3 = -var3;
         }

         if (var3 == 0) {
            this.fehler.FehlerEintragen("Die Schrittweite darf nicht 0 sein", this.scanner.PositionGeben());
            var3 = 1;
         }
      } else {
         var3 = 1;
      }

      this.hilfsStack.add(0, new Bezeichner(var5, Bezeichner.Bezeichnerart.konstante, new TypGanzzahl()));
      this.hilfsbezeichner.add(var5);
      this.ausgabe.MarkeEintragen("M$" + var1);
      this.ausgabe.BefehlEintragen("LOAD", var5);
      this.ausgabe.BefehlEintragen("CMP", var6);
      if (var3 > 0) {
         this.ausgabe.BefehlEintragen("JMPP", "M$" + var2);
      } else {
         this.ausgabe.BefehlEintragen("JMPN", "M$" + var2);
      }

      if (this.aktToken == 4) {
         this.aktToken = this.scanner.NächstesToken();
      } else {
         this.fehler.FehlerEintragen("Zeilenwechsel erwartet", this.scanner.PositionGeben());
      }

      this.Block();
      this.ausgabe.BefehlEintragen("LOAD", var5);
      this.ausgabe.BefehlEintragen("ADDI", var3 + "");
      this.ausgabe.BefehlEintragen("JMPV", "M$" + var2);
      this.ausgabe.BefehlEintragen("STORE", var5);
      this.ausgabe.BefehlEintragen("JMP", "M$" + var1);
      this.ausgabe.MarkeEintragen("M$" + var2);
      if (this.aktToken != 38) {
         this.fehler.FehlerEintragen("'endezähle' erwartet", this.scanner.PositionGeben());
      }

      this.aktToken = this.scanner.NächstesToken();
      this.akthilfsplatz--;
      this.hilfsStack.remove(0);
      if (this.aktToken == 4) {
         this.aktToken = this.scanner.NächstesToken();
      } else {
         this.fehler.FehlerEintragen("Zeilenwechsel erwartet", this.scanner.PositionGeben());
      }
   }

   private void WiederholungAlle() {
      int var1 = this.ausgabe.MarkennummerGeben();
      int var2 = this.ausgabe.MarkennummerGeben();
      this.akthilfsplatz++;
      if (this.akthilfsplatz > this.maxhilfsplatz) {
         this.maxhilfsplatz = this.akthilfsplatz;
      }

      String var3 = "hi$" + this.akthilfsplatz;
      this.aktToken = this.scanner.NächstesToken();
      if (this.aktToken == 41) {
         this.aktToken = this.scanner.NächstesToken();
      } else {
         this.fehler.FehlerEintragen("'alle' erwartet", this.scanner.PositionGeben());
      }

      String var4;
      if (this.aktToken == 2) {
         var4 = this.scanner.BezeichnerGeben() + "$" + (this.hilfsStack.size() + 1);
         this.aktToken = this.scanner.NächstesToken();
      } else {
         this.fehler.FehlerEintragen("Bezeichner erwartet", this.scanner.PositionGeben());
         var4 = "dummy";
      }

      if (this.aktToken == 42) {
         this.aktToken = this.scanner.NächstesToken();
      } else {
         this.fehler.FehlerEintragen("'in' erwartet", this.scanner.PositionGeben());
      }

      Attribut var5 = this.Ausdruck();
      TypFeld var6;
      if (var5.TypGeben().TypGeben() == TypenBeschreibung.Typ.feld) {
         var6 = (TypFeld)var5.TypGeben();
      } else {
         this.fehler.FehlerEintragen("Feld erwartet", this.scanner.PositionGeben());
         var6 = new TypFeld(10, new TypGanzzahl());
      }

      if (this.aktToken == 4) {
         this.aktToken = this.scanner.NächstesToken();
      } else {
         this.fehler.FehlerEintragen("Zeilenwechsel erwartet", this.scanner.PositionGeben());
      }

      this.hilfsStack.add(0, new Bezeichner(var4, Bezeichner.Bezeichnerart.konstante, var6.ElementTypGeben()));
      this.hilfsbezeichner.add(var4);
      this.ausgabe.BefehlEintragen("LOADI", "0");
      this.ausgabe.BefehlEintragen("STORE", var3);
      this.ausgabe.MarkeEintragen("M$" + var1);
      this.ausgabe.BefehlEintragen("LOAD", var3);
      this.ausgabe.BefehlEintragen("CMPI", var6.SpeicherbedarfGeben() - 1 + "");
      this.ausgabe.BefehlEintragen("JMPP", "M$" + var2);
      this.ausgabe.BefehlEintragen("LOAD", var3);
      var5.AdresseLaden(true);
      this.akthilfsplatz++;
      if (this.akthilfsplatz > this.maxhilfsplatz) {
         this.maxhilfsplatz = this.akthilfsplatz;
      }

      this.ausgabe.BefehlEintragen("STORE", "hi$" + this.akthilfsplatz);
      this.ausgabe.BefehlEintragen("LOAD", "(hi$" + this.akthilfsplatz + ")");
      this.ausgabe.BefehlEintragen("STORE", var4);
      this.akthilfsplatz--;
      this.Block();
      this.ausgabe.BefehlEintragen("LOAD", var3);
      this.ausgabe.BefehlEintragen("ADDI", "1");
      this.ausgabe.BefehlEintragen("JMPV", "M$" + var2);
      this.ausgabe.BefehlEintragen("STORE", var3);
      this.ausgabe.BefehlEintragen("JMP", "M$" + var1);
      this.ausgabe.MarkeEintragen("M$" + var2);
      if (this.aktToken != 43) {
         this.fehler.FehlerEintragen("'endefür' erwartet", this.scanner.PositionGeben());
      }

      this.aktToken = this.scanner.NächstesToken();
      this.akthilfsplatz--;
      this.hilfsStack.remove(0);
      if (this.aktToken == 4) {
         this.aktToken = this.scanner.NächstesToken();
      } else {
         this.fehler.FehlerEintragen("Zeilenwechsel erwartet", this.scanner.PositionGeben());
      }
   }

   private void VariableAusgeben() {
      for (Bezeichner var2 : this.bezeichner.values()) {
         if (var2.ArtGeben() == Bezeichner.Bezeichnerart.variable) {
            this.ausgabe.MarkeUndBefehlEintragen(var2.NamenGeben(), "WORD", "0");
            if (var2.TypGeben().SpeicherbedarfGeben() > 1) {
               for (int var3 = 2; var3 <= var2.TypGeben().SpeicherbedarfGeben(); var3++) {
                  this.ausgabe.BefehlEintragen("WORD", "0");
               }
            }
         }
      }

      for (int var4 = 1; var4 <= this.maxhilfsplatz; var4++) {
         this.ausgabe.MarkeUndBefehlEintragen("hi$" + var4, "WORD", "0");
      }

      for (String var6 : this.hilfsbezeichner) {
         this.ausgabe.MarkeUndBefehlEintragen(var6, "WORD", "0");
      }
   }
}
