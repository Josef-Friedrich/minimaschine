package MODEL;

class CpuEinfach extends Cpu {
   CpuEinfach(Speicher var1) {
      super(var1);
   }

   @Override
   public void Schritt() {
      this.befehlscode = this.speicher.WortOhneVorzeichenGeben(this.pc.WertGeben());
      this.pc.Inkrementieren(1);
      this.adressmodus = this.befehlscode / 256;
      this.befehlscode %= 256;
      this.adressmodusStart = this.adressmodus;
      this.adresse = this.speicher.WortMitVorzeichenGeben(this.pc.WertGeben());
      this.OpcodeTesten();
      this.pc.Inkrementieren(1);
      this.steuerbusAnzeige = "";
      label442:
      switch (this.befehlscode) {
         case 0:
         case 99:
            break;
         case 1:
            this.ZurückSetzen();
            this.speicher.SpeicherLöschen();
            break;
         case 2:
         case 3:
         case 4:
         case 5:
         case 6:
         case 7:
         case 8:
         case 9:
         case 23:
         case 24:
         case 25:
         case 26:
         case 27:
         case 28:
         case 29:
         case 39:
         case 44:
         case 45:
         case 46:
         case 47:
         case 48:
         case 49:
         case 57:
         case 58:
         case 59:
         case 60:
         case 61:
         case 62:
         case 63:
         case 64:
         case 65:
         case 66:
         case 67:
         case 68:
         case 69:
         case 70:
         case 71:
         case 72:
         case 73:
         case 74:
         case 75:
         case 76:
         case 77:
         case 78:
         case 79:
         case 80:
         case 81:
         case 82:
         case 83:
         case 84:
         case 85:
         case 86:
         case 87:
         case 88:
         case 89:
         case 90:
         case 91:
         case 92:
         case 93:
         case 94:
         case 95:
         case 96:
         case 97:
         case 98:
         default:
            if (this.erweitert) {
               switch (this.befehlscode) {
                  case 5:
                     if (this.adressmodus == 3) {
                        this.adresse = this.speicher.WortOhneVorzeichenGeben(this.adresse);
                     }

                     this.sp.Dekrementieren(1);
                     this.speicher.WortSetzen(this.sp.WertGeben(), this.pc.WertGeben());
                     this.pc.WertSetzen(this.adresse);
                     break label442;
                  case 6:
                     this.pc.WertSetzen(this.speicher.WortMitVorzeichenGeben(this.sp.WertGeben()));
                     this.sp.Inkrementieren(1);
                     break label442;
                  case 7:
                     this.sp.Dekrementieren(this.adresse);
                     break label442;
                  case 8:
                     this.sp.Inkrementieren(this.adresse);
                     break label442;
                  case 25:
                     this.sp.Dekrementieren(1);
                     this.speicher.WortSetzen(this.sp.WertGeben(), this.a.WertGeben());
                     this.steuerbusAnzeige = "schreiben";
                     break label442;
                  case 26:
                     this.a.WertSetzen(this.speicher.WortMitVorzeichenGeben(this.sp.WertGeben()));
                     this.steuerbusAnzeige = "lesen";
                     this.sp.Inkrementieren(1);
                     this.ovflag = false;
                     this.crflag = false;
                     int var72 = this.a.WertGeben();
                     this.ltflag = var72 < 0;
                     this.eqflag = var72 == 0;
                     break label442;
                  default:
                     this.Fehlermeldung("Illegaler Befehlscode");
                     this.befehlscode = -1;
               }
            } else {
               this.Fehlermeldung("Illegaler Befehlscode");
               this.befehlscode = -1;
            }
            break;
         case 11:
            int var22 = this.a.WertGeben();
            int var37 = this.OperandenwertGeben(this.adresse, this.adressmodus);
            int var70 = var22 - var37;
            this.ovflag = var70 > 32767 || var70 < -32768;
            this.crflag = this.NachVorzeichenlosKonvertieren(var22) - this.NachVorzeichenlosKonvertieren(var37) < 0;
            this.a.WertSetzen(var70);
            var70 = this.a.WertGeben();
            this.ltflag = var70 < 0;
            this.eqflag = var70 == 0;
            break;
         case 12:
            int var21 = this.a.WertGeben();
            int var36 = this.OperandenwertGeben(this.adresse, this.adressmodus);
            int var68 = var21 * var36;
            this.ovflag = var68 > 32767 || var68 < -32768;
            this.crflag = this.NachVorzeichenlosKonvertieren(var21) * this.NachVorzeichenlosKonvertieren(var36) > 65535;
            this.a.WertSetzen(var68);
            var68 = this.a.WertGeben();
            this.ltflag = var68 < 0;
            this.eqflag = var68 == 0;
            break;
         case 13:
            int var20 = this.a.WertGeben();
            int var35 = this.OperandenwertGeben(this.adresse, this.adressmodus);
            int var66;
            if (var35 == 0) {
               this.Fehlermeldung("Division durch 0");
               var66 = var20;
               this.ovflag = true;
               this.crflag = true;
            } else {
               var66 = var20 / var35;
               this.ovflag = false;
               this.crflag = false;
            }

            this.a.WertSetzen(var66);
            var66 = this.a.WertGeben();
            this.ltflag = var66 < 0;
            this.eqflag = var66 == 0;
            break;
         case 14:
            int var19 = this.a.WertGeben();
            int var34 = this.OperandenwertGeben(this.adresse, this.adressmodus);
            int var64;
            if (var34 == 0) {
               this.Fehlermeldung("Division durch 0");
               var64 = 0;
               this.ovflag = true;
               this.crflag = true;
            } else {
               var64 = var19 % var34;
               this.ovflag = false;
               this.crflag = false;
            }

            this.a.WertSetzen(var64);
            var64 = this.a.WertGeben();
            this.ltflag = var64 < 0;
            this.eqflag = var64 == 0;
            break;
         case 15:
            int var18 = this.a.WertGeben();
            int var33 = this.OperandenwertGeben(this.adresse, this.adressmodus);
            int var63 = var18 - var33;
            this.ovflag = var63 > 32767 || var63 < -32768;
            this.crflag = this.NachVorzeichenlosKonvertieren(var18) - this.NachVorzeichenlosKonvertieren(var33) < 0;
            this.ltflag = (var63 & 32768) != 0;
            this.eqflag = var18 == var33;
            break;
         case 16:
            int var17 = this.NachVorzeichenlosKonvertieren(this.a.WertGeben());
            int var32 = this.NachVorzeichenlosKonvertieren(this.OperandenwertGeben(this.adresse, this.adressmodus));
            int var61;
            if (var32 == 0) {
               this.Fehlermeldung("Division durch 0");
               var61 = var17;
               this.ovflag = true;
               this.crflag = true;
            } else {
               var61 = var17 / var32;
               this.ovflag = false;
               this.crflag = false;
            }

            this.a.WertSetzen(var61);
            var61 = this.a.WertGeben();
            this.ltflag = false;
            this.eqflag = var61 == 0;
            break;
         case 17:
            int var16 = this.NachVorzeichenlosKonvertieren(this.a.WertGeben());
            int var31 = this.NachVorzeichenlosKonvertieren(this.OperandenwertGeben(this.adresse, this.adressmodus));
            int var59;
            if (var31 == 0) {
               this.Fehlermeldung("Division durch 0");
               var59 = 0;
               this.ovflag = true;
               this.crflag = true;
            } else {
               var59 = var16 % var31;
               this.ovflag = false;
               this.crflag = false;
            }

            this.a.WertSetzen(var59);
            var59 = this.a.WertGeben();
            this.ltflag = false;
            this.eqflag = var59 == 0;
            break;
         case 18:
            int var15 = this.a.WertGeben();
            int var30 = this.OperandenwertGeben(this.adresse, this.adressmodus);
            int var57 = var15 * var30 / 65536;
            this.ovflag = false;
            this.crflag = false;
            this.a.WertSetzen(var57);
            var57 = this.a.WertGeben();
            this.ltflag = var57 < 0;
            this.eqflag = var57 == 0;
            break;
         case 19:
            int var14 = this.NachVorzeichenlosKonvertieren(this.a.WertGeben());
            int var29 = this.NachVorzeichenlosKonvertieren(this.OperandenwertGeben(this.adresse, this.adressmodus));
            int var55 = var14 * var29 / 65536;
            this.ovflag = false;
            this.crflag = false;
            this.a.WertSetzen(var55);
            var55 = this.a.WertGeben();
            this.ltflag = false;
            this.eqflag = var55 == 0;
            break;
         case 20:
            this.a.WertSetzen(this.OperandenwertGeben(this.adresse, this.adressmodus));
            this.ovflag = false;
            this.crflag = false;
            int var54 = this.a.WertGeben();
            this.ltflag = var54 < 0;
            this.eqflag = var54 == 0;
            break;
         case 21:
            if (this.adressmodus == 3) {
               this.adresse = this.speicher.WortOhneVorzeichenGeben(this.adresse);
            } else if (this.adressmodus == 4) {
               this.adresse = this.adresse + this.sp.WertGeben();
            } else if (this.adressmodus == 5) {
               this.adresse = this.speicher.WortOhneVorzeichenGeben(this.adresse + this.sp.WertGeben());
            }

            this.steuerbusAnzeige = "schreiben";
            this.speicher.WortSetzen(this.adresse, this.a.WertGeben());
            break;
         case 22:
            this.a.WertSetzen(this.crflag ? 1 : 0);
            this.ovflag = false;
            this.crflag = false;
            int var53 = this.a.WertGeben();
            this.ltflag = false;
            this.eqflag = var53 == 0;
            break;
         case 30:
            if (!this.eqflag && this.ltflag == this.ovflag) {
               if (this.adressmodus == 3) {
                  this.adresse = this.speicher.WortOhneVorzeichenGeben(this.adresse);
               }

               this.pc.WertSetzen(this.adresse);
            }
            break;
         case 31:
            if (this.ltflag == this.ovflag) {
               if (this.adressmodus == 3) {
                  this.adresse = this.speicher.WortOhneVorzeichenGeben(this.adresse);
               }

               this.pc.WertSetzen(this.adresse);
            }
            break;
         case 32:
            if (this.ltflag != this.ovflag) {
               if (this.adressmodus == 3) {
                  this.adresse = this.speicher.WortOhneVorzeichenGeben(this.adresse);
               }

               this.pc.WertSetzen(this.adresse);
            }
            break;
         case 33:
            if (this.ltflag != this.ovflag || this.eqflag) {
               if (this.adressmodus == 3) {
                  this.adresse = this.speicher.WortOhneVorzeichenGeben(this.adresse);
               }

               this.pc.WertSetzen(this.adresse);
            }
            break;
         case 34:
            if (this.eqflag) {
               if (this.adressmodus == 3) {
                  this.adresse = this.speicher.WortOhneVorzeichenGeben(this.adresse);
               }

               this.pc.WertSetzen(this.adresse);
            }
            break;
         case 35:
            if (!this.eqflag) {
               if (this.adressmodus == 3) {
                  this.adresse = this.speicher.WortOhneVorzeichenGeben(this.adresse);
               }

               this.pc.WertSetzen(this.adresse);
            }
            break;
         case 36:
            if (this.adressmodus == 3) {
               this.adresse = this.speicher.WortOhneVorzeichenGeben(this.adresse);
            }

            this.pc.WertSetzen(this.adresse);
            break;
         case 37:
            if (this.ovflag) {
               if (this.adressmodus == 3) {
                  this.adresse = this.speicher.WortOhneVorzeichenGeben(this.adresse);
               }

               this.pc.WertSetzen(this.adresse);
            }
            break;
         case 38:
            if (this.crflag) {
               if (this.adressmodus == 3) {
                  this.adresse = this.speicher.WortOhneVorzeichenGeben(this.adresse);
               }

               this.pc.WertSetzen(this.adresse);
            }
            break;
         case 40:
            if (!this.eqflag && !this.crflag) {
               if (this.adressmodus == 3) {
                  this.adresse = this.speicher.WortOhneVorzeichenGeben(this.adresse);
               }

               this.pc.WertSetzen(this.adresse);
            }
            break;
         case 41:
            if (!this.crflag) {
               if (this.adressmodus == 3) {
                  this.adresse = this.speicher.WortOhneVorzeichenGeben(this.adresse);
               }

               this.pc.WertSetzen(this.adresse);
            }
            break;
         case 42:
            if (this.crflag) {
               if (this.adressmodus == 3) {
                  this.adresse = this.speicher.WortOhneVorzeichenGeben(this.adresse);
               }

               this.pc.WertSetzen(this.adresse);
            }
            break;
         case 43:
            if (this.crflag || this.eqflag) {
               if (this.adressmodus == 3) {
                  this.adresse = this.speicher.WortOhneVorzeichenGeben(this.adresse);
               }

               this.pc.WertSetzen(this.adresse);
            }
            break;
         case 50:
            int var13 = this.a.WertGeben();
            int var28 = this.OperandenwertGeben(this.adresse, this.adressmodus);
            int var51 = var13 & var28;
            this.ovflag = false;
            this.crflag = false;
            this.a.WertSetzen(var51);
            var51 = this.a.WertGeben();
            this.ltflag = var51 < 0;
            this.eqflag = var51 == 0;
            break;
         case 51:
            int var12 = this.a.WertGeben();
            int var27 = this.OperandenwertGeben(this.adresse, this.adressmodus);
            int var49 = var12 | var27;
            this.ovflag = false;
            this.crflag = false;
            this.a.WertSetzen(var49);
            var49 = this.a.WertGeben();
            this.ltflag = var49 < 0;
            this.eqflag = var49 == 0;
            break;
         case 52:
            int var11 = this.a.WertGeben();
            int var26 = this.OperandenwertGeben(this.adresse, this.adressmodus);
            int var47 = var11 ^ var26;
            this.ovflag = false;
            this.crflag = false;
            this.a.WertSetzen(var47);
            var47 = this.a.WertGeben();
            this.ltflag = var47 < 0;
            this.eqflag = var47 == 0;
            break;
         case 53:
            int var10 = this.a.WertGeben();
            int var25 = this.OperandenwertGeben(this.adresse, this.adressmodus);
            int var45 = var10 << var25;
            this.ovflag = false;
            this.crflag = (this.NachVorzeichenlosKonvertieren(var10) << var25 & 65536) != 0;
            this.a.WertSetzen(var45);
            var45 = this.a.WertGeben();
            this.ltflag = var45 < 0;
            this.eqflag = var45 == 0;
            break;
         case 54:
            int var9 = this.a.WertGeben();
            int var24 = this.OperandenwertGeben(this.adresse, this.adressmodus);
            int var43 = (var9 & 65535) >> var24;
            this.ovflag = false;
            this.crflag = false;
            this.a.WertSetzen(var43);
            var43 = this.a.WertGeben();
            this.ltflag = var43 < 0;
            this.eqflag = var43 == 0;
            break;
         case 55:
            int var8 = this.a.WertGeben();
            int var23 = this.OperandenwertGeben(this.adresse, this.adressmodus);
            int var41 = var8 >> var23;
            this.ovflag = false;
            this.crflag = false;
            this.a.WertSetzen(var41);
            var41 = this.a.WertGeben();
            this.ltflag = var41 < 0;
            this.eqflag = var41 == 0;
            break;
         case 56:
            int var1 = this.a.WertGeben();
            int var3 = ~var1;
            this.ovflag = false;
            this.crflag = false;
            this.a.WertSetzen(var3);
            var3 = this.a.WertGeben();
            this.ltflag = var3 < 0;
            this.eqflag = var3 == 0;
         case 10:
            int var7 = this.a.WertGeben();
            int var2 = this.OperandenwertGeben(this.adresse, this.adressmodus);
            int var39 = var7 + var2;
            this.ovflag = var39 > 32767 || var39 < -32768;
            this.crflag = this.NachVorzeichenlosKonvertieren(var7) + this.NachVorzeichenlosKonvertieren(var2) > 65535;
            this.a.WertSetzen(var39);
            var39 = this.a.WertGeben();
            this.ltflag = var39 < 0;
            this.eqflag = var39 == 0;
      }

      this.Melden("", "", "", "", "", true, this.pc.WertGeben() - 2, this.adressmodus == 1 ? this.adresse : -1, this.sp.WertGeben(), "", "");
      if (this.befehlscode == 99 || this.befehlscode == -1) {
         for (CpuBeobachter var6 : this.beobachter) {
            var6.KnöpfeAktivieren(false);
         }
      }
   }

   @Override
   public void MikroSchritt() {
   }
}
