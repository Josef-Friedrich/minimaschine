package MODEL.PSEUDOCODE;

import MODEL.FehlerVerwaltung;
import java.util.ArrayList;
import java.util.HashMap;

public class ParserErweitert extends Parser {
   private ArrayList<Anweisung> anweisungenRumpf;
   private int aktTiefe = 0;
   private int maxTiefe = 0;
   private int maxTiefeProgramm = 0;

   public ParserErweitert(String var1, FehlerVerwaltung var2) {
      super(var1, var2, true);
      this.anweisungenRumpf = new ArrayList<>();
   }

   @Override
   public String Parse() {
      this.Pass1();
      if (!this.fehler.FehlerAufgetreten()) {
         this.Pass2();
      }

      this.VariableAusgeben();
      return this.ausgabe.AssemblerGeben();
   }

   private void Pass1() {
      this.Programm();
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

         while (this.aktToken == 12 || this.aktToken == 102 || this.aktToken == 4) {
            if (this.aktToken == 12) {
               ArrayList<String> var5 = this.NamenslisteAuswerten(this.bezeichner);
               if (this.aktToken == 50) {
                  this.aktToken = this.scanner.NächstesToken();
                  TypenBeschreibung var2 = this.TypenangabeAuswerten();

                  for (String var4 : var5) {
                     this.bezeichner.put(var4, new Bezeichner(var4, Bezeichner.Bezeichnerart.variable, var2));
                  }
               } else {
                  this.fehler.FehlerEintragen("Typenbezeichner erwartet", this.scanner.PositionGeben());
                  this.SkipBisZeile();
               }

               this.aktToken = this.scanner.NächstesToken();
            } else if (this.aktToken == 102) {
               BezeichnerMethode var1 = this.MethodenVereinbarung();
               this.bezeichner.put(var1.NamenGeben(), var1);
            } else {
               this.aktToken = this.scanner.NächstesToken();
            }
         }

         if (this.aktToken != 11) {
            this.aktTiefe = 0;
            this.maxTiefe = 0;
            this.maxTiefeProgramm = 0;
            this.anweisungenRumpf = this.Block();
            this.maxTiefeProgramm = this.maxTiefe;
            if (this.aktToken != 11) {
               this.fehler.FehlerEintragen("'endeprogramm' erwartet", this.scanner.PositionGeben());
            }

            this.aktToken = this.scanner.NächstesToken();
         } else {
            this.aktToken = this.scanner.NächstesToken();
            this.anweisungenRumpf = new ArrayList<>();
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
   }

   private ArrayList<String> NamenslisteAuswerten(HashMap<String, Bezeichner> var1) {
      ArrayList var3 = new ArrayList();
      this.aktToken = this.scanner.NächstesToken();
      if (this.aktToken != 2) {
         this.fehler.FehlerEintragen("Bezeichner erwartet", this.scanner.PositionGeben());
         this.SkipBisZeile();
         this.aktToken = this.scanner.NächstesToken();
      } else {
         do {
            String var2 = this.scanner.BezeichnerGeben();
            if (!this.bezeichner.containsKey(var2) && !var3.contains(var2)) {
               var3.add(var2);
            } else {
               this.fehler.FehlerEintragen("Bezeichner schon vereinbart", this.scanner.PositionGeben());
            }

            this.aktToken = this.scanner.NächstesToken();
            if (this.aktToken == 52) {
               this.aktToken = this.scanner.NächstesToken();
            }
         } while (this.aktToken == 2);
      }

      return var3;
   }

   private TypenBeschreibung TypenangabeAuswerten() {
      TypenBeschreibung var2 = new TypGanzzahl();
      if (this.aktToken == 2) {
         String var1 = this.scanner.BezeichnerGeben();
         if (this.bezeichner.containsKey(var1) && this.bezeichner.get(var1).ArtGeben() == Bezeichner.Bezeichnerart.typ) {
            var2 = this.bezeichner.get(var1).TypGeben();
         } else {
            this.fehler.FehlerEintragen("Typenbezeichner erwartet", this.scanner.PositionGeben());
         }

         this.aktToken = this.scanner.NächstesToken();
      } else if (this.aktToken == 13) {
         this.aktToken = this.scanner.NächstesToken();
         TypenBeschreibung var3 = new TypGanzzahl();
         int var4 = 10;
         if (this.aktToken == 62) {
            this.aktToken = this.scanner.NächstesToken();
            if (this.aktToken == 2) {
               String var6 = this.scanner.BezeichnerGeben();
               if (this.bezeichner.containsKey(var6) && this.bezeichner.get(var6).ArtGeben() == Bezeichner.Bezeichnerart.typ) {
                  var3 = this.bezeichner.get(var6).TypGeben();
               } else {
                  this.fehler.FehlerEintragen("Typenbezeichner erwartet", this.scanner.PositionGeben());
               }

               this.aktToken = this.scanner.NächstesToken();
               if (this.aktToken != 64) {
                  this.fehler.FehlerEintragen("'>' erwartet", this.scanner.PositionGeben());
                  this.SkipBisZeile();
               } else {
                  this.aktToken = this.scanner.NächstesToken();
                  if (this.aktToken == 72) {
                     this.aktToken = this.scanner.NächstesToken();
                     if (this.aktToken != 3) {
                        this.fehler.FehlerEintragen("Zahl erwartet", this.scanner.PositionGeben());
                        this.SkipBisZeile();
                     } else {
                        int var5 = this.scanner.ZahlGeben();
                        if (var5 > 0 && var5 <= 32767) {
                           var4 = var5;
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
                     }
                  } else {
                     this.fehler.FehlerEintragen("'[' erwartet", this.scanner.PositionGeben());
                     this.SkipBisZeile();
                  }
               }
            }
         } else {
            this.fehler.FehlerEintragen("'<' erwartet", this.scanner.PositionGeben());
            this.SkipBisZeile();
         }

         var2 = new TypFeld(var4, var3);
      }

      return var2;
   }

   private BezeichnerMethode MethodenVereinbarung() {
      ArrayList<BezeichnerFrame> var1 = new ArrayList<BezeichnerFrame>();
      HashMap var2 = new HashMap();
      TypenBeschreibung var3 = new TypLeer();
      ArrayList var4 = new ArrayList();
      String var5 = "dummy";
      this.aktToken = this.scanner.NächstesToken();
      if (this.aktToken == 2) {
         var5 = this.scanner.BezeichnerGeben();
         this.aktToken = this.scanner.NächstesToken();
      } else {
         this.fehler.FehlerEintragen("Methodenname erwartet", this.scanner.PositionGeben());
         if (this.aktToken != 70) {
            this.aktToken = this.scanner.NächstesToken();
         }
      }

      if (this.aktToken == 70) {
         this.aktToken = this.scanner.NächstesToken();
      } else {
         this.fehler.FehlerEintragen("'(' erwartet", this.scanner.PositionGeben());
         if (this.aktToken != 71 && this.aktToken != 2 && this.aktToken != 4) {
            this.aktToken = this.scanner.NächstesToken();
         }
      }

      while (this.aktToken == 2) {
         String var6 = this.scanner.BezeichnerGeben();
         this.aktToken = this.scanner.NächstesToken();
         if (this.aktToken != 50) {
            this.fehler.FehlerEintragen("':' erwartet", this.scanner.PositionGeben());
         } else {
            this.aktToken = this.scanner.NächstesToken();
            TypenBeschreibung var7 = this.TypenangabeAuswerten();

            for (BezeichnerFrame var9 : var1) {
               var9.OffestErhöhen(var7.SpeicherbedarfGeben());
            }

            BezeichnerFrame var15 = new BezeichnerFrame(var6, Bezeichner.Bezeichnerart.variable, var7, 1);
            var1.add(var15);
            var2.put(var6, var15);
         }

         if (this.aktToken == 52) {
            this.aktToken = this.scanner.NächstesToken();
         } else if (this.aktToken != 71) {
            this.fehler.FehlerEintragen("')' erwartet", this.scanner.PositionGeben());
            if (this.aktToken != 4) {
               this.aktToken = this.scanner.NächstesToken();
            }
         }
      }

      if (this.aktToken == 71) {
         this.aktToken = this.scanner.NächstesToken();
      } else {
         this.fehler.FehlerEintragen("')' erwartet", this.scanner.PositionGeben());
         if (this.aktToken != 4 && this.aktToken != 48) {
            this.aktToken = this.scanner.NächstesToken();
         }
      }

      if (this.aktToken == 48) {
         this.aktToken = this.scanner.NächstesToken();
         var3 = this.TypenangabeAuswerten();
         if (var3.TypGeben() == TypenBeschreibung.Typ.feld) {
            for (BezeichnerFrame var13 : var1) {
               var13.OffestErhöhen(1);
            }
         }
      }

      if (this.aktToken != 4) {
         this.fehler.FehlerEintragen("Zeilenwechsel erwartet", this.scanner.PositionGeben());
         this.SkipBisZeile();
      }

      this.aktToken = this.scanner.NächstesToken();
      int var12 = -1;

      while (this.aktToken == 12 || this.aktToken == 4) {
         if (this.aktToken == 12) {
            ArrayList<String> var14 = this.NamenslisteAuswerten(var2);
            if (this.aktToken == 50) {
               this.aktToken = this.scanner.NächstesToken();
               TypenBeschreibung var16 = this.TypenangabeAuswerten();

               for (String var10 : var14) {
                  var2.put(var10, new BezeichnerFrame(var10, Bezeichner.Bezeichnerart.variable, var16, var12));
                  var12 -= var16.SpeicherbedarfGeben();
               }
            } else {
               this.fehler.FehlerEintragen("Typenbezeichner erwartet", this.scanner.PositionGeben());
               this.SkipBisZeile();
            }

            this.aktToken = this.scanner.NächstesToken();
         } else {
            this.aktToken = this.scanner.NächstesToken();
         }
      }

      if (this.aktToken != 103) {
         this.aktTiefe = 0;
         this.maxTiefe = 0;
         var4 = this.Block();
         if (this.aktToken != 103) {
            this.fehler.FehlerEintragen("'endemethode' erwartet", this.scanner.PositionGeben());
         }

         this.aktToken = this.scanner.NächstesToken();
      }

      return new BezeichnerMethode(var5, -var12 + this.maxTiefe - 1, var3, var2, var1, var4);
   }

   private ArrayList<Anweisung> Block() {
      ArrayList var1 = new ArrayList();

      while (!this.BlockendeTesten() && this.aktToken != 0) {
         if (this.aktToken == 2) {
            String var2 = this.scanner.BezeichnerGeben();
            this.aktToken = this.scanner.NächstesToken();
            if (this.aktToken == 70) {
               var1.add(this.Prozeduraufruf(var2));
            } else {
               var1.add(this.Zuweisung(var2));
            }
         } else if (this.aktToken == 20) {
            var1.add(this.BedingteAnweisung());
         } else if (this.aktToken == 30) {
            this.aktToken = this.scanner.NächstesToken();
            if (this.aktToken == 31) {
               this.aktToken = this.scanner.NächstesToken();
               var1.add(this.WiederholungEingang());
            } else {
               var1.add(this.WiederholungEnde());
            }
         } else if (this.aktToken == 35) {
            var1.add(this.WiederholungZaehl());
         } else if (this.aktToken == 40) {
            var1.add(this.WiederholungAlle());
         } else if (this.aktToken == 45) {
            var1.add(this.MehrfachAuswahl());
         } else if (this.aktToken == 104) {
            var1.add(this.RückkehrAnweisung());
         }

         if (this.aktToken == 4) {
            this.aktToken = this.scanner.NächstesToken();
         } else {
            this.fehler.FehlerEintragen("Zeilenwechsel erwartet", this.scanner.PositionGeben());
            this.SkipBisZeile();
            this.aktToken = this.scanner.NächstesToken();
         }
      }

      return var1;
   }

   private Anweisung Zuweisung(String var1) {
      Ausdruck var2 = null;
      if (this.aktToken == 72) {
         this.aktToken = this.scanner.NächstesToken();
         var2 = this.AusdruckOder();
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

      BezeichnerAusdruck var3 = new BezeichnerAusdruck(this.scanner.PositionGeben(), var1, var2);
      var3.IstZielSetzen();
      int var4 = this.scanner.PositionGeben();
      int var5 = this.scanner.ZeileGeben();
      Ausdruck var6 = this.AusdruckOder();
      return new Zuweisung(var4, var5, var3, var6);
   }

   private Anweisung Prozeduraufruf(String var1) {
      int var2 = this.scanner.PositionGeben();
      int var3 = this.scanner.ZeileGeben();
      this.aktToken = this.scanner.NächstesToken();
      ArrayList var4 = new ArrayList();
      if (this.aktToken != 71) {
         var4.add(this.AusdruckOder());

         while (this.aktToken == 52) {
            this.aktToken = this.scanner.NächstesToken();
            var4.add(this.AusdruckOder());
         }
      }

      if (this.aktToken != 71) {
         this.fehler.FehlerEintragen("')' erwartet", this.scanner.PositionGeben());
         this.SkipBisZeile();
      } else {
         this.aktToken = this.scanner.NächstesToken();
      }

      return new ProzedurAufruf(var2, var3, var1, var4);
   }

   private Ausdruck AusdruckOder() {
      Ausdruck var1;
      for (var1 = this.AusdruckUnd(); this.aktToken == 67; var1 = new BinaerAusdruck(this.scanner.PositionGeben(), 67, var1, this.AusdruckUnd())) {
         this.aktToken = this.scanner.NächstesToken();
      }

      return var1;
   }

   private Ausdruck AusdruckUnd() {
      Ausdruck var1;
      for (var1 = this.AusdruckVergleich(); this.aktToken == 66; var1 = new BinaerAusdruck(this.scanner.PositionGeben(), 66, var1, this.AusdruckVergleich())) {
         this.aktToken = this.scanner.NächstesToken();
      }

      return var1;
   }

   private Ausdruck AusdruckVergleich() {
      Ausdruck var1 = this.AusdruckStrich();
      if (this.aktToken >= 60 && this.aktToken <= 65) {
         int var3 = this.aktToken;
         this.aktToken = this.scanner.NächstesToken();
         int var4 = this.scanner.PositionGeben();
         Ausdruck var2 = this.AusdruckStrich();
         var1 = new BinaerAusdruck(var4, var3, var1, var2);
      }

      return var1;
   }

   private Ausdruck AusdruckStrich() {
      Ausdruck var1 = this.AusdruckPunkt();

      while (this.aktToken == 54 || this.aktToken == 55) {
         int var3 = this.aktToken;
         this.aktToken = this.scanner.NächstesToken();
         int var4 = this.scanner.PositionGeben();
         Ausdruck var2 = this.AusdruckPunkt();
         var1 = new BinaerAusdruck(var4, var3, var1, var2);
      }

      return var1;
   }

   private Ausdruck AusdruckPunkt() {
      Ausdruck var1 = this.Faktor();

      while (this.aktToken == 56 || this.aktToken == 57 || this.aktToken == 58) {
         int var3 = this.aktToken;
         this.aktToken = this.scanner.NächstesToken();
         int var4 = this.scanner.PositionGeben();
         Ausdruck var2 = this.Faktor();
         var1 = new BinaerAusdruck(var4, var3, var1, var2);
      }

      return var1;
   }

   private Ausdruck Faktor() {
      Ausdruck var1;
      if (this.aktToken == 2) {
         String var2 = this.scanner.BezeichnerGeben();
         this.aktToken = this.scanner.NächstesToken();
         if (this.aktToken == 70) {
            this.aktToken = this.scanner.NächstesToken();
            ArrayList var3 = new ArrayList();
            if (this.aktToken != 71) {
               var3.add(this.AusdruckOder());

               while (this.aktToken == 52) {
                  this.aktToken = this.scanner.NächstesToken();
                  var3.add(this.AusdruckOder());
               }
            }

            if (this.aktToken != 71) {
               this.fehler.FehlerEintragen("')' erwartet", this.scanner.PositionGeben());
               this.SkipBisZeile();
            } else {
               this.aktToken = this.scanner.NächstesToken();
            }

            var1 = new AufrufAusdruck(this.scanner.PositionGeben(), var2, var3);
         } else {
            Ausdruck var4 = null;
            if (this.aktToken == 72) {
               this.aktToken = this.scanner.NächstesToken();
               var4 = this.AusdruckOder();
               if (this.aktToken == 73) {
                  this.aktToken = this.scanner.NächstesToken();
               } else {
                  this.fehler.FehlerEintragen("']' erwartet", this.scanner.PositionGeben());
                  if (!this.BlockendeTesten() && this.aktToken != 4) {
                     this.aktToken = this.scanner.NächstesToken();
                  }
               }
            }

            var1 = new BezeichnerAusdruck(this.scanner.PositionGeben(), var2, var4);
         }
      } else if (this.aktToken == 3) {
         var1 = new KonstantenAusdruck(this.scanner.PositionGeben(), this.scanner.ZahlGeben());
         this.aktToken = this.scanner.NächstesToken();
      } else if (this.aktToken == 70) {
         this.aktToken = this.scanner.NächstesToken();
         var1 = this.AusdruckOder();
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
         var1 = new UnaerAusdruck(this.scanner.PositionGeben(), 68, this.Faktor());
      } else if (this.aktToken == 54) {
         this.aktToken = this.scanner.NächstesToken();
         var1 = new UnaerAusdruck(this.scanner.PositionGeben(), 54, this.Faktor());
      } else if (this.aktToken == 55) {
         this.aktToken = this.scanner.NächstesToken();
         var1 = new UnaerAusdruck(this.scanner.PositionGeben(), 55, this.Faktor());
      } else {
         this.fehler.FehlerEintragen("Bezeichner, Zahl 'nicht' oder '(' erwartet", this.scanner.PositionGeben());
         var1 = new KonstantenAusdruck(this.scanner.PositionGeben(), 0);
         if (!this.BlockendeTesten()) {
            this.aktToken = this.scanner.NächstesToken();
         }
      }

      return var1;
   }

   private Anweisung BedingteAnweisung() {
      this.aktToken = this.scanner.NächstesToken();
      int var1 = this.scanner.PositionGeben();
      int var2 = this.scanner.ZeileGeben();
      Ausdruck var3 = this.AusdruckOder();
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

      ArrayList var4 = this.Block();
      ArrayList var5 = new ArrayList();
      ArrayList var6 = new ArrayList();

      while (this.aktToken == 22) {
         this.aktToken = this.scanner.NächstesToken();
         var6.add(this.AusdruckOder());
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

         var5.add(this.Block());
      }

      ArrayList var7 = new ArrayList();
      if (this.aktToken == 23) {
         this.aktToken = this.scanner.NächstesToken();
         if (this.aktToken == 4) {
            this.aktToken = this.scanner.NächstesToken();
         } else {
            this.fehler.FehlerEintragen("Zeilenwechsel erwartet", this.scanner.PositionGeben());
         }

         var7 = this.Block();
      }

      if (this.aktToken != 24) {
         this.fehler.FehlerEintragen("'endefalls' erwartet", this.scanner.PositionGeben());
      }

      this.aktToken = this.scanner.NächstesToken();
      return new BedingteAnweisung(var1, var2, var3, var4, var6, var5, var7);
   }

   private Anweisung MehrfachAuswahl() {
      ArrayList<ArrayList<Integer>> var1 = new ArrayList<ArrayList<Integer>>();
      ArrayList<ArrayList<Anweisung>> var2 = new ArrayList<ArrayList<Anweisung>>();
      ArrayList<Anweisung> var3 = new ArrayList<Anweisung>();
      this.aktToken = this.scanner.NächstesToken();
      int var4 = this.scanner.PositionGeben();
      int var5 = this.scanner.ZeileGeben();
      Ausdruck var6 = this.AusdruckOder();
      if (this.aktToken == 4) {
         this.aktToken = this.scanner.NächstesToken();
      } else {
         this.fehler.FehlerEintragen("Zeilenwechsel erwartet", this.scanner.PositionGeben());
      }

      for (; this.aktToken == 46; var2.add(this.Block())) {
         this.aktToken = this.scanner.NächstesToken();
         int var7 = 0;
         if (this.aktToken == 3) {
            var7 = this.scanner.ZahlGeben();
            this.aktToken = this.scanner.NächstesToken();
         } else {
            this.fehler.FehlerEintragen("Zahl erwartet", this.scanner.PositionGeben());
         }

         boolean var8 = true;

         for (ArrayList<Integer> var10 : var1) {
            if (var10.contains(var7)) {
               this.fehler.FehlerEintragen("Auswahlwert darf nicht doppelt vorkommen", this.scanner.PositionGeben());
               var8 = false;
            }
         }

         if (var8) {
            ArrayList<Integer> var13 = new ArrayList<Integer>();
            var13.add(var7);
            var1.add(var13);
         }

         while (this.aktToken == 52) {
            this.aktToken = this.scanner.NächstesToken();
            var7 = 0;
            if (this.aktToken == 3) {
               var7 = this.scanner.ZahlGeben();
               this.aktToken = this.scanner.NächstesToken();
            } else {
               this.fehler.FehlerEintragen("Zahl erwartet", this.scanner.PositionGeben());
            }

            var8 = true;

            for (ArrayList<Integer> var15 : var1) {
               if (var15.contains(var7)) {
                  this.fehler.FehlerEintragen("Auswahlwert darf nicht doppelt vorkommen", this.scanner.PositionGeben());
                  var8 = false;
               }
            }

            if (var8) {
               ((ArrayList)var1.get(var1.size() - 1)).add(var7);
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
      }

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

         var3 = this.Block();
      }

      if (this.aktToken == 47) {
         this.aktToken = this.scanner.NächstesToken();
      } else {
         this.fehler.FehlerEintragen("'endeunterscheide' erwartet", this.scanner.PositionGeben());
      }

      return new MehrfachAuswahl(var4, var5, var6, var1, var2, var3);
   }

   private Anweisung WiederholungEingang() {
      int var1 = this.scanner.PositionGeben();
      int var2 = this.scanner.ZeileGeben();
      Ausdruck var3 = this.AusdruckOder();
      if (this.aktToken == 4) {
         this.aktToken = this.scanner.NächstesToken();
      } else {
         this.fehler.FehlerEintragen("Zeilenwechsel erwartet", this.scanner.PositionGeben());
      }

      ArrayList var4 = this.Block();
      if (this.aktToken != 32) {
         this.fehler.FehlerEintragen("'endewiederhole' erwartet", this.scanner.PositionGeben());
      } else {
         this.aktToken = this.scanner.NächstesToken();
      }

      return new WiederholungEingang(var1, var2, var3, var4);
   }

   private Anweisung WiederholungEnde() {
      ArrayList var1 = this.Block();
      if (this.aktToken == 33) {
         this.aktToken = this.scanner.NächstesToken();
      } else {
         this.fehler.FehlerEintragen("'bis' erwartet", this.scanner.PositionGeben());
      }

      int var2 = this.scanner.PositionGeben();
      int var3 = this.scanner.ZeileGeben();
      Ausdruck var4 = this.AusdruckOder();
      return new WiederholungEnde(var2, var3, var4, var1);
   }

   private Anweisung WiederholungZaehl() {
      this.aktTiefe++;
      if (this.aktTiefe > this.maxTiefe) {
         this.maxTiefe = this.aktTiefe;
      }

      this.aktToken = this.scanner.NächstesToken();
      String var3;
      if (this.aktToken == 2) {
         var3 = this.scanner.BezeichnerGeben();
         this.aktToken = this.scanner.NächstesToken();
      } else {
         this.fehler.FehlerEintragen("Bezeichner erwartet", this.scanner.PositionGeben());
         var3 = "dummy";
      }

      int var4 = this.scanner.PositionGeben();
      int var5 = this.scanner.ZeileGeben();
      if (this.aktToken == 36) {
         this.aktToken = this.scanner.NächstesToken();
      } else {
         this.fehler.FehlerEintragen("'von' erwartet", this.scanner.PositionGeben());
      }

      Ausdruck var6 = this.AusdruckOder();
      if (this.aktToken == 33) {
         this.aktToken = this.scanner.NächstesToken();
      } else {
         this.fehler.FehlerEintragen("'bis' erwartet", this.scanner.PositionGeben());
      }

      Ausdruck var7 = this.AusdruckOder();
      int var1;
      if (this.aktToken == 37) {
         this.aktToken = this.scanner.NächstesToken();
         boolean var2 = false;
         if (this.aktToken == 54) {
            this.aktToken = this.scanner.NächstesToken();
         } else if (this.aktToken == 55) {
            this.aktToken = this.scanner.NächstesToken();
            var2 = true;
         }

         if (this.aktToken == 3) {
            var1 = this.scanner.ZahlGeben();
            this.aktToken = this.scanner.NächstesToken();
         } else {
            this.fehler.FehlerEintragen("Zahl erwartet", this.scanner.PositionGeben());
            var1 = 1;
         }

         if (var2) {
            var1 = -var1;
         }

         if (var1 == 0) {
            this.fehler.FehlerEintragen("Die Schrittweite darf nicht 0 sein", this.scanner.PositionGeben());
            var1 = 1;
         }
      } else {
         var1 = 1;
      }

      if (this.aktToken == 4) {
         this.aktToken = this.scanner.NächstesToken();
      } else {
         this.fehler.FehlerEintragen("Zeilenwechsel erwartet", this.scanner.PositionGeben());
      }

      ArrayList var8 = this.Block();
      if (this.aktToken == 38) {
         this.aktToken = this.scanner.NächstesToken();
      } else {
         this.fehler.FehlerEintragen("'endezähle' erwartet", this.scanner.PositionGeben());
      }

      this.aktTiefe--;
      return new WiederholungZaehler(var4, var5, var3, var6, var7, var1, var8);
   }

   private Anweisung WiederholungAlle() {
      this.aktTiefe++;
      if (this.aktTiefe > this.maxTiefe) {
         this.maxTiefe = this.aktTiefe;
      }

      this.aktToken = this.scanner.NächstesToken();
      if (this.aktToken == 41) {
         this.aktToken = this.scanner.NächstesToken();
      } else {
         this.fehler.FehlerEintragen("'alle' erwartet", this.scanner.PositionGeben());
      }

      String var1;
      if (this.aktToken == 2) {
         var1 = this.scanner.BezeichnerGeben();
         this.aktToken = this.scanner.NächstesToken();
      } else {
         this.fehler.FehlerEintragen("Bezeichner erwartet", this.scanner.PositionGeben());
         var1 = "dummy";
      }

      int var2 = this.scanner.PositionGeben();
      int var3 = this.scanner.ZeileGeben();
      if (this.aktToken == 42) {
         this.aktToken = this.scanner.NächstesToken();
      } else {
         this.fehler.FehlerEintragen("'in' erwartet", this.scanner.PositionGeben());
      }

      Ausdruck var4 = this.AusdruckOder();
      if (this.aktToken == 4) {
         this.aktToken = this.scanner.NächstesToken();
      } else {
         this.fehler.FehlerEintragen("Zeilenwechsel erwartet", this.scanner.PositionGeben());
      }

      ArrayList var5 = this.Block();
      if (this.aktToken != 43) {
         this.fehler.FehlerEintragen("'endefür' erwartet", this.scanner.PositionGeben());
      }

      this.aktToken = this.scanner.NächstesToken();
      this.aktTiefe--;
      return new WiederholungAlle(var2, var3, var1, var4, var5);
   }

   private Anweisung RückkehrAnweisung() {
      this.aktToken = this.scanner.NächstesToken();
      int var1 = this.scanner.PositionGeben();
      int var2 = this.scanner.ZeileGeben();
      Ausdruck var3 = null;
      if (this.aktToken != 4) {
         var3 = this.AusdruckOder();
      }

      return new RueckkehrAnweisung(var1, var2, var3);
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
   }

   private void Pass2() {
      this.ausgabe.BefehlEintragen("JMP", "M$Start");

      for (Bezeichner var3 : this.bezeichner.values()) {
         if (var3 instanceof BezeichnerMethode) {
            BezeichnerMethode var4 = (BezeichnerMethode)var3;
            StackVerwaltung var1 = new StackVerwaltung();
            int var5 = var4.FramegrößeGeben();
            int var6 = this.ausgabe.MarkennummerGeben();
            RueckkehrAnweisung.aussprungMarke = var6;
            RueckkehrAnweisung.resTyp = var4.TypGeben();
            this.ausgabe.MarkeEintragen(var4.NamenGeben());
            if (var5 > 0) {
               this.ausgabe.BefehlEintragen("RSV", "$" + var5);
               var1.LokalenPlatzBelegen(var5);
            }

            this.aktTiefe = 0;

            for (Anweisung var8 : var4.AnweisungenGeben()) {
               var8.Abarbeiten(this.ausgabe, var1, this.bezeichner, var4.LokaleVariableGeben(), new ArrayList<>(), this.fehler);
            }

            this.ausgabe.MarkeEintragen("M$" + var6);
            if (var5 > 0) {
               this.ausgabe.BefehlEintragen("REL", "$" + var5);
               var1.Inkrementieren(var5);
            }

            this.ausgabe.BefehlEintragen("RTS", "");
         }
      }

      this.aktTiefe = 0;
      int var10 = this.ausgabe.MarkennummerGeben();
      StackVerwaltung var9 = new StackVerwaltung();
      RueckkehrAnweisung.aussprungMarke = var10;
      this.ausgabe.MarkeEintragen("M$Start");
      if (this.maxTiefeProgramm > 0) {
         this.ausgabe.BefehlEintragen("RSV", "$" + this.maxTiefeProgramm);
         var9.LokalenPlatzBelegen(this.maxTiefeProgramm);
      }

      for (Anweisung var12 : this.anweisungenRumpf) {
         var12.Abarbeiten(this.ausgabe, var9, this.bezeichner, new HashMap<>(), new ArrayList<>(), this.fehler);
      }

      this.ausgabe.MarkeEintragen("M$" + var10);
      if (this.maxTiefeProgramm > 0) {
         this.ausgabe.BefehlEintragen("REL", "$" + this.maxTiefeProgramm);
         var9.Inkrementieren(this.maxTiefeProgramm);
      }

      this.ausgabe.BefehlEintragen("HALT", "");
   }
}
