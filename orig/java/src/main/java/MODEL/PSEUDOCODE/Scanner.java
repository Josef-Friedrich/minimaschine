package MODEL.PSEUDOCODE;

class Scanner {
   static final int eof = 0;
   static final int illegal = 1;
   static final int bezeichner = 2;
   static final int zahl = 3;
   static final int zeile = 4;
   static final int programm_token = 10;
   static final int endeprogramm_token = 11;
   static final int var_token = 12;
   static final int feld_token = 13;
   static final int falls_token = 20;
   static final int dann_token = 21;
   static final int sonstfalls_token = 22;
   static final int sonst_token = 23;
   static final int endefalls_token = 24;
   static final int wiederhole_token = 30;
   static final int solange_token = 31;
   static final int endewiederhole_token = 32;
   static final int bis_token = 33;
   static final int zähle_token = 35;
   static final int von_token = 36;
   static final int schritt_token = 37;
   static final int endezähle_token = 38;
   static final int für_token = 40;
   static final int alle_token = 41;
   static final int in_token = 42;
   static final int endefür_token = 43;
   static final int unterscheide_token = 45;
   static final int fall_token = 46;
   static final int endeunterscheide_token = 47;
   static final int pfeil = 48;
   static final int doppelpunkt = 50;
   static final int punkt = 51;
   static final int komma = 52;
   static final int zuweisung = 53;
   static final int plus = 54;
   static final int minus = 55;
   static final int mal = 56;
   static final int geteilt = 57;
   static final int rest = 58;
   static final int gleich = 60;
   static final int ungleich = 61;
   static final int kleiner = 62;
   static final int kleinergleich = 63;
   static final int größer = 64;
   static final int größergleich = 65;
   static final int und = 66;
   static final int oder = 67;
   static final int nicht = 68;
   static final int klammerauf = 70;
   static final int klammerzu = 71;
   static final int eckigeauf = 72;
   static final int eckigezu = 73;
   static final int methoden_token = 102;
   static final int endemethoden_token = 103;
   static final int return_token = 104;
   private char[] quelle;
   private int pos;
   private int zeilenNummer;
   private char ch;
   private int zahlenwert;
   private String name;
   private boolean erweitert;

   Scanner(String var1, boolean var2) {
      this.quelle = var1.toCharArray();
      this.pos = 0;
      this.zeilenNummer = 1;
      this.erweitert = var2;
      this.NächstesZeichen();
   }

   private void NächstesZeichen() {
      if (this.pos < this.quelle.length) {
         this.ch = this.quelle[this.pos++];
         if (this.ch == '\n') {
            this.zeilenNummer++;
         }
      } else {
         this.ch = 0;
      }
   }

   private int Bezeichner() {
      int var1 = this.pos - 1;
      int var2 = 0;

      for (char var4 = Character.toUpperCase(this.ch);
         'A' <= var4 && var4 <= 'Z' || '0' <= this.ch && this.ch <= '9' || var4 == 196 || var4 == 214 || var4 == 220 || this.ch == 223 || this.ch == '_';
         var2++
      ) {
         this.NächstesZeichen();
         var4 = Character.toUpperCase(this.ch);
      }

      this.name = new String(this.quelle, var1, var2);
      TextToken var3 = TextToken.TokenlisteGeben();
      return var3.BezeichnerTesten(this.name, this.erweitert) ? var3.TokenwertGeben(this.name) : 2;
   }

   private void Kommentar() {
      while (this.ch != '\n') {
         this.NächstesZeichen();
      }

      this.NächstesZeichen();
   }

   private void Zahl() {
      this.zahlenwert = 0;

      while ('0' <= this.ch && this.ch <= '9') {
         this.zahlenwert = this.zahlenwert * 10 + Character.digit(this.ch, 10);
         this.NächstesZeichen();
      }
   }

   int NächstesToken() {
      while (this.ch == ' ' || this.ch == '\t' || this.ch == '\r') {
         this.NächstesZeichen();
      }

      if (this.ch == 0) {
         this.NächstesZeichen();
         return 0;
      }

      if (this.ch == '\n') {
         this.NächstesZeichen();
         return 4;
      }

      if (this.ch == ':') {
         this.NächstesZeichen();
         return 50;
      }

      if (this.ch == '.') {
         this.NächstesZeichen();
         return 51;
      }

      if (this.ch == ',') {
         this.NächstesZeichen();
         return 52;
      }

      if (this.ch == '+') {
         this.NächstesZeichen();
         return 54;
      }

      if (this.ch == '-') {
         this.NächstesZeichen();
         if (this.ch == '>') {
            this.NächstesZeichen();
            return 48;
         } else {
            return 55;
         }
      } else {
         if (this.ch == '*') {
            this.NächstesZeichen();
            return 56;
         }

         if (this.ch == '/') {
            this.NächstesZeichen();
            if (this.ch == '/') {
               this.Kommentar();
               return 4;
            } else {
               return 57;
            }
         } else {
            if (this.ch == '%') {
               this.NächstesZeichen();
               return 58;
            }

            if (this.ch == '=') {
               this.NächstesZeichen();
               if (this.ch == '=') {
                  this.NächstesZeichen();
                  return 60;
               } else {
                  return 53;
               }
            } else if (this.ch == '<') {
               this.NächstesZeichen();
               if (this.ch == '=') {
                  this.NächstesZeichen();
                  return 63;
               } else if (this.ch == '>') {
                  this.NächstesZeichen();
                  return 61;
               } else {
                  return 62;
               }
            } else if (this.ch == '>') {
               this.NächstesZeichen();
               if (this.ch == '=') {
                  this.NächstesZeichen();
                  return 65;
               } else {
                  return 64;
               }
            } else if (this.ch == '!') {
               this.NächstesZeichen();
               if (this.ch == '=') {
                  this.NächstesZeichen();
                  return 61;
               } else {
                  return 1;
               }
            } else if (this.ch == '(') {
               this.NächstesZeichen();
               return 70;
            } else if (this.ch == ')') {
               this.NächstesZeichen();
               return 71;
            } else if (this.ch == '[') {
               this.NächstesZeichen();
               return 72;
            } else if (this.ch == ']') {
               this.NächstesZeichen();
               return 73;
            } else if ('0' <= this.ch && this.ch <= '9') {
               this.Zahl();
               return 3;
            } else if (('a' > this.ch || this.ch > 'z')
               && ('A' > this.ch || this.ch > 'Z')
               && Character.toUpperCase(this.ch) != 196
               && Character.toUpperCase(this.ch) != 214
               && Character.toUpperCase(this.ch) != 220
               && this.ch != 223) {
               this.NächstesZeichen();
               return 1;
            } else {
               return this.Bezeichner();
            }
         }
      }
   }

   String BezeichnerGeben() {
      return this.name;
   }

   int ZahlGeben() {
      return this.zahlenwert;
   }

   int PositionGeben() {
      return this.pos;
   }

   int ZeileGeben() {
      return this.zeilenNummer;
   }
}
