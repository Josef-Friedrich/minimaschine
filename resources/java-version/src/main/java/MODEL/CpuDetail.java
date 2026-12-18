package MODEL;

class CpuDetail extends Cpu {
   private MikroSchritte mikroStatus = MikroSchritte.fetch_opcode;
   private int op1;
   private int op2;
   private int res;
   private int pcAlt = 0;

   CpuDetail(Speicher var1) {
      super(var1);
   }

   @Override
   public void ZurückSetzen() {
      this.mikroStatus = MikroSchritte.fetch_opcode;
      this.pcAlt = 0;
      super.ZurückSetzen();
   }

   @Override
   public void Schritt() {
      do {
         this.MikroSchritt();
      } while (this.mikroStatus != MikroSchritte.fetch_opcode);

      this.Melden("", "", "", "", "", true, this.pc.WertGeben(), -1, this.sp.WertGeben(), "", "");
   }

   @Override
   public void MikroSchritt() {
      switch (this.mikroStatus) {
         case komplett:
            this.mikroStatus = MikroSchritte.fetch_opcode;
            this.steuerbusAnzeige = "";
            this.Melden("", "", "", "", "", true, this.pc.WertGeben(), -1, this.sp.WertGeben(), "complete", "");
            if (this.befehlscode == 99 || this.befehlscode == -1) {
               for (CpuBeobachter var6 : this.beobachter) {
                  var6.KnöpfeAktivieren(false);
               }
            }
            break;
         case fetch_opcode:
            this.steuerbusAnzeige = "lesen";
            this.pcAlt = this.pc.WertGeben();
            int var1 = this.speicher.WortOhneVorzeichenGeben(this.pcAlt);
            this.pc.Inkrementieren(1);
            this.adressmodus = var1 / 256;
            this.befehlscode = var1 % 256;
            this.adressmodusStart = this.adressmodus;
            this.mikroStatus = MikroSchritte.fetch_adressteil;
            this.Melden(
               var1 + "", (this.pcAlt < 0 ? 65536 + this.pcAlt : this.pcAlt) + "", "", "", "", false, this.pcAlt, -1, this.sp.WertGeben(), "fetch_operator", ""
            );
            break;
         case fetch_adressteil:
            this.steuerbusAnzeige = "lesen";
            this.pcAlt = this.pc.WertGeben();
            this.adresse = this.speicher.WortMitVorzeichenGeben(this.pcAlt);
            this.pc.Inkrementieren(1);
            if (this.adressmodus == 4 || this.adressmodus == 5) {
               String var5 = this.adresse + "";
               this.adresse = this.adresse + this.sp.WertGeben();
               if (this.adressmodus == 5) {
                  this.mikroStatus = MikroSchritte.fetch_indirekt;
               } else {
                  this.mikroStatus = MikroSchritte.decode;
               }

               this.adressmodus = 1;
               this.Melden(
                  this.adresse + "(SP)",
                  (this.pcAlt < 0 ? 65536 + this.pcAlt : this.pcAlt) + "",
                  var5,
                  this.sp.WertGeben() + "",
                  this.adresse + "",
                  false,
                  -1,
                  -1,
                  -1,
                  "fetch_operand",
                  ""
               );
            } else if (this.adressmodus == 6) {
               String var4 = this.adresse + "";
               this.adresse = this.adresse + this.sp.WertGeben();
               this.adressmodus = 2;
               this.mikroStatus = MikroSchritte.decode;
               this.Melden(
                  "$" + this.adresse + "(SP)",
                  (this.pcAlt < 0 ? 65536 + this.pcAlt : this.pcAlt) + "",
                  var4,
                  this.sp.WertGeben() + "",
                  this.adresse + "",
                  false,
                  -1,
                  -1,
                  -1,
                  "fetch_operand",
                  ""
               );
            } else {
               if (this.adressmodus == 3) {
                  this.mikroStatus = MikroSchritte.fetch_indirekt;
                  this.adressmodus = 1;
               } else {
                  this.mikroStatus = MikroSchritte.decode;
               }

               this.Melden(this.adresse + "", (this.pcAlt < 0 ? 65536 + this.pcAlt : this.pcAlt) + "", "", "", "", false, -1, -1, -1, "fetch_operand", "");
            }
            break;
         case fetch_indirekt:
            this.steuerbusAnzeige = "lesen";
            this.mikroStatus = MikroSchritte.decode;
            int var2 = this.adresse;
            this.adresse = this.speicher.WortMitVorzeichenGeben(this.adresse);
            this.Melden(this.adresse + "", var2 + "", "", "", "", false, -1, -1, -1, "fetch_indir", "");
            break;
         case decode:
            this.steuerbusAnzeige = "";
            this.OpcodeTesten();
            this.mikroStatus = MikroSchritte.execute_1;
            this.Melden("", "", "", "", "", true, -1, -1, -1, "decode", "");
            break;
         case execute_1:
            this.Excecute1();
            break;
         case execute_2:
            this.Excecute2();
      }
   }

   private void Excecute1() {
      this.steuerbusAnzeige = "";
      switch (this.befehlscode) {
         case 0:
            this.mikroStatus = MikroSchritte.komplett;
            this.Melden("", "", "", "", "", true, -1, -1, -1, "exec_1", "");
            break;
         case 1:
            this.ZurückSetzen();
            this.speicher.SpeicherLöschen();
            this.mikroStatus = MikroSchritte.komplett;
            this.Melden("", "", "", "", "", true, -1, -1, -1, "exec_1", "");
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
                     this.mikroStatus = MikroSchritte.execute_2;
                     int var11 = this.sp.WertGeben() < 0 ? this.sp.WertGeben() + 65536 : this.sp.WertGeben();
                     this.Melden("", "", var11 + "", "-1", var11 - 1 + "", true, -1, -1, -1, "exec_1", "");
                     this.sp.Dekrementieren(1);
                     return;
                  case 6:
                     this.steuerbusAnzeige = "lesen";
                     this.mikroStatus = MikroSchritte.execute_2;
                     int var10 = this.speicher.WortMitVorzeichenGeben(this.sp.WertGeben());
                     this.pc.WertSetzen(var10);
                     this.Melden(
                        (var10 < 0 ? var10 + 65536 : var10) + "",
                        (this.sp.WertGeben() < 0 ? this.sp.WertGeben() + 65536 : this.sp.WertGeben()) + "",
                        "",
                        "",
                        "",
                        true,
                        this.pc.WertGeben(),
                        -1,
                        -1,
                        "exec_1",
                        ""
                     );
                     return;
                  case 7:
                     this.mikroStatus = MikroSchritte.komplett;
                     int var12 = this.sp.WertGeben() < 0 ? this.sp.WertGeben() + 65536 : this.sp.WertGeben();
                     this.sp.Dekrementieren(this.adresse);
                     int var9 = this.sp.WertGeben() < 0 ? this.sp.WertGeben() + 65536 : this.sp.WertGeben();
                     this.Melden("", "", var12 + "", this.adresse + "", var9 + "", true, -1, -1, this.sp.WertGeben(), "exec_1", "");
                     return;
                  case 8:
                     this.mikroStatus = MikroSchritte.komplett;
                     int var2 = this.sp.WertGeben() < 0 ? this.sp.WertGeben() + 65536 : this.sp.WertGeben();
                     this.sp.Inkrementieren(this.adresse);
                     int var8 = this.sp.WertGeben() < 0 ? this.sp.WertGeben() + 65536 : this.sp.WertGeben();
                     this.Melden("", "", var2 + "", this.adresse + "", var8 + "", true, -1, -1, this.sp.WertGeben(), "exec_1", "");
                     return;
                  case 25:
                     this.mikroStatus = MikroSchritte.execute_2;
                     int var7 = this.sp.WertGeben() < 0 ? this.sp.WertGeben() + 65536 : this.sp.WertGeben();
                     this.Melden("", "", var7 + "", "-1", var7 - 1 + "", true, -1, -1, -1, "exec_1", "");
                     this.sp.Dekrementieren(1);
                     return;
                  case 26:
                     this.mikroStatus = MikroSchritte.execute_2;
                     this.a.WertSetzen(this.speicher.WortMitVorzeichenGeben(this.sp.WertGeben()));
                     this.ovflag = false;
                     this.crflag = false;
                     int var5 = this.a.WertGeben();
                     this.ltflag = var5 < 0;
                     this.eqflag = var5 == 0;
                     var5 = this.sp.WertGeben() < 0 ? this.sp.WertGeben() + 65536 : this.sp.WertGeben();
                     this.Melden(this.a.WertGeben() + "", var5 + "", "", "", "", true, -1, -1, this.sp.WertGeben(), "exec_1", "");
                     return;
                  default:
                     this.mikroStatus = MikroSchritte.komplett;
                     this.Melden("", "", "", "", "", false, -1, -1, -1, "exec_1", "");
                     this.Fehlermeldung("Illegaler Befehlscode");
                     this.befehlscode = -1;
               }
            } else {
               this.mikroStatus = MikroSchritte.komplett;
               this.Melden("", "", "", "", "", false, -1, -1, -1, "exec_1", "");
               this.Fehlermeldung("Illegaler Befehlscode");
               this.befehlscode = -1;
            }
            break;
         case 10:
         case 11:
         case 12:
         case 13:
         case 14:
         case 15:
         case 16:
         case 17:
         case 18:
         case 19:
         case 50:
         case 51:
         case 52:
         case 53:
         case 54:
         case 55:
            this.op1 = this.a.WertGeben();
            this.op2 = this.OperandenwertGeben(this.adresse, this.adressmodus);
            this.mikroStatus = MikroSchritte.execute_2;
            String var3 = "";
            if (this.befehlscode == 10) {
               var3 = "+";
            } else if (this.befehlscode == 11) {
               var3 = "-";
            } else if (this.befehlscode == 12 || this.befehlscode == 18 || this.befehlscode == 19) {
               var3 = "*";
            } else if (this.befehlscode == 13 || this.befehlscode == 16) {
               var3 = "/";
            } else if (this.befehlscode == 14 || this.befehlscode == 17) {
               var3 = "%";
            } else if (this.befehlscode == 15) {
               var3 = "-";
            } else if (this.befehlscode == 50) {
               var3 = "&";
            } else if (this.befehlscode == 51) {
               var3 = "|";
            } else if (this.befehlscode == 52) {
               var3 = "^";
            } else if (this.befehlscode == 53) {
               var3 = "<<";
            } else if (this.befehlscode == 54) {
               var3 = ">>";
            } else if (this.befehlscode == 55) {
               var3 = ">>";
            }

            if (this.adressmodus == 1) {
               this.Melden(
                  this.op2 + "",
                  (this.adresse < 0 ? 65536 + this.adresse : this.adresse) + "",
                  this.op1 + "",
                  this.op2 + "",
                  "",
                  true,
                  -1,
                  this.adresse,
                  -1,
                  "exec_1",
                  var3
               );
            } else {
               this.Melden("", "", this.op1 + "", this.op2 + "", "", true, -1, -1, -1, "exec_1", var3);
            }
            break;
         case 20:
            this.a.WertSetzen(this.OperandenwertGeben(this.adresse, this.adressmodus));
            this.ovflag = false;
            this.crflag = false;
            int var4 = this.a.WertGeben();
            this.ltflag = var4 < 0;
            this.eqflag = var4 == 0;
            this.mikroStatus = MikroSchritte.komplett;
            if (this.adressmodus == 1) {
               this.Melden(var4 + "", (this.adresse < 0 ? 65536 + this.adresse : this.adresse) + "", "", "", "", true, -1, this.adresse, -1, "exec_1", "");
            } else {
               this.Melden("", "", "", "", "", true, -1, -1, -1, "exec_1", "");
            }
            break;
         case 21:
            this.steuerbusAnzeige = "schreiben";
            this.speicher.WortSetzen(this.adresse, this.a.WertGeben());
            this.mikroStatus = MikroSchritte.komplett;
            this.Melden(
               this.a.WertGeben() + "", (this.adresse < 0 ? 65536 + this.adresse : this.adresse) + "", "", "", "", true, -1, this.adresse, -1, "exec_1", ""
            );
            break;
         case 22:
            this.a.WertSetzen(this.crflag ? 1 : 0);
            this.ovflag = false;
            this.crflag = false;
            int var1 = this.a.WertGeben();
            this.ltflag = false;
            this.eqflag = var1 == 0;
            this.mikroStatus = MikroSchritte.komplett;
            this.Melden("", "", "", "", "", true, -1, -1, -1, "exec_1", "");
            break;
         case 30:
            if (!this.eqflag && this.ltflag == this.ovflag) {
               this.pc.WertSetzen(this.adresse);
            }

            this.mikroStatus = MikroSchritte.komplett;
            this.Melden("", "", "", "", "", true, this.pc.WertGeben(), -1, -1, "exec_1", "");
            break;
         case 31:
            if (this.ltflag == this.ovflag) {
               this.pc.WertSetzen(this.adresse);
            }

            this.mikroStatus = MikroSchritte.komplett;
            this.Melden("", "", "", "", "", true, this.pc.WertGeben(), -1, -1, "exec_1", "");
            break;
         case 32:
            if (this.ltflag != this.ovflag) {
               this.pc.WertSetzen(this.adresse);
            }

            this.mikroStatus = MikroSchritte.komplett;
            this.Melden("", "", "", "", "", true, this.pc.WertGeben(), -1, -1, "exec_1", "");
            break;
         case 33:
            if (this.ltflag != this.ovflag || this.eqflag) {
               this.pc.WertSetzen(this.adresse);
            }

            this.mikroStatus = MikroSchritte.komplett;
            this.Melden("", "", "", "", "", true, this.pc.WertGeben(), -1, -1, "exec_1", "");
            break;
         case 34:
            if (this.eqflag) {
               this.pc.WertSetzen(this.adresse);
            }

            this.mikroStatus = MikroSchritte.komplett;
            this.Melden("", "", "", "", "", true, this.pc.WertGeben(), -1, -1, "exec_1", "");
            break;
         case 35:
            if (!this.eqflag) {
               this.pc.WertSetzen(this.adresse);
            }

            this.mikroStatus = MikroSchritte.komplett;
            this.Melden("", "", "", "", "", true, this.pc.WertGeben(), -1, -1, "exec_1", "");
            break;
         case 36:
            this.pc.WertSetzen(this.adresse);
            this.mikroStatus = MikroSchritte.komplett;
            this.Melden("", "", "", "", "", true, this.pc.WertGeben(), -1, -1, "exec_1", "");
            break;
         case 37:
            if (this.ovflag) {
               this.pc.WertSetzen(this.adresse);
            }

            this.mikroStatus = MikroSchritte.komplett;
            this.Melden("", "", "", "", "", true, this.pc.WertGeben(), -1, -1, "exec_1", "");
            break;
         case 38:
            if (this.crflag) {
               this.pc.WertSetzen(this.adresse);
            }

            this.mikroStatus = MikroSchritte.komplett;
            this.Melden("", "", "", "", "", true, this.pc.WertGeben(), -1, -1, "exec_1", "");
            break;
         case 40:
            if (!this.eqflag && !this.crflag) {
               this.pc.WertSetzen(this.adresse);
            }

            this.mikroStatus = MikroSchritte.komplett;
            this.Melden("", "", "", "", "", true, this.pc.WertGeben(), -1, -1, "exec_1", "");
            break;
         case 41:
            if (!this.crflag) {
               this.pc.WertSetzen(this.adresse);
            }

            this.mikroStatus = MikroSchritte.komplett;
            this.Melden("", "", "", "", "", true, this.pc.WertGeben(), -1, -1, "exec_1", "");
            break;
         case 42:
            if (this.crflag) {
               this.pc.WertSetzen(this.adresse);
            }

            this.mikroStatus = MikroSchritte.komplett;
            this.Melden("", "", "", "", "", true, this.pc.WertGeben(), -1, -1, "exec_1", "");
            break;
         case 43:
            if (this.crflag || this.eqflag) {
               this.pc.WertSetzen(this.adresse);
            }

            this.mikroStatus = MikroSchritte.komplett;
            this.Melden("", "", "", "", "", true, this.pc.WertGeben(), -1, -1, "exec_1", "");
            break;
         case 56:
            this.op1 = this.a.WertGeben();
            this.mikroStatus = MikroSchritte.execute_2;
            this.Melden("", "", this.op1 + "", "", "", true, -1, -1, -1, "exec_1", "");
            break;
         case 99:
            this.mikroStatus = MikroSchritte.komplett;
            this.Melden("", "", "", "", "", true, -1, -1, -1, "exec_1", "");
      }
   }

   private void Excecute2() {
      this.steuerbusAnzeige = "";
      switch (this.befehlscode) {
         case 5:
            this.mikroStatus = MikroSchritte.komplett;
            this.steuerbusAnzeige = "schreiben";
            this.speicher.WortSetzen(this.sp.WertGeben(), this.pc.WertGeben());
            this.res = this.pc.WertGeben() < 0 ? this.pc.WertGeben() + 65536 : this.pc.WertGeben();
            this.pc.WertSetzen(this.adresse);
            this.Melden(
               this.res + "",
               (this.sp.WertGeben() < 0 ? this.sp.WertGeben() + 65536 : this.sp.WertGeben()) + "",
               "",
               "",
               "",
               true,
               this.pc.WertGeben(),
               -1,
               -1,
               "exec_2",
               ""
            );
            break;
         case 6:
         case 26:
            this.mikroStatus = MikroSchritte.komplett;
            this.res = this.sp.WertGeben() < 0 ? this.sp.WertGeben() + 65536 : this.sp.WertGeben();
            this.Melden("", "", this.res + "", "1", this.res + 1 + "", true, -1, -1, -1, "exec_2", "");
            this.sp.Inkrementieren(1);
         case 7:
         case 8:
         case 9:
         case 20:
         case 21:
         case 22:
         case 23:
         case 24:
         case 27:
         case 28:
         case 29:
         case 30:
         case 31:
         case 32:
         case 33:
         case 34:
         case 35:
         case 36:
         case 37:
         case 38:
         case 39:
         case 40:
         case 41:
         case 42:
         case 43:
         case 44:
         case 45:
         case 46:
         case 47:
         case 48:
         case 49:
         default:
            break;
         case 10:
            this.res = this.op1 + this.op2;
            this.ovflag = this.res > 32767 || this.res < -32768;
            this.crflag = this.NachVorzeichenlosKonvertieren(this.op1) + this.NachVorzeichenlosKonvertieren(this.op2) > 65535;
            this.a.WertSetzen(this.res);
            this.res = this.a.WertGeben();
            this.ltflag = this.res < 0;
            this.eqflag = this.res == 0;
            this.mikroStatus = MikroSchritte.komplett;
            this.Melden("", "", this.op1 + "", this.op2 + "", this.res + "", true, -1, -1, -1, "exec_2", "+");
            break;
         case 11:
            this.res = this.op1 - this.op2;
            this.ovflag = this.res > 32767 || this.res < -32768;
            this.crflag = this.NachVorzeichenlosKonvertieren(this.op1) - this.NachVorzeichenlosKonvertieren(this.op2) < 0;
            this.a.WertSetzen(this.res);
            this.res = this.a.WertGeben();
            this.ltflag = this.res < 0;
            this.eqflag = this.res == 0;
            this.mikroStatus = MikroSchritte.komplett;
            this.Melden("", "", this.op1 + "", this.op2 + "", this.res + "", true, -1, -1, -1, "exec_2", "-");
            break;
         case 12:
            this.res = this.op1 * this.op2;
            this.ovflag = this.res > 32767 || this.res < -32768;
            this.crflag = this.NachVorzeichenlosKonvertieren(this.op1) * this.NachVorzeichenlosKonvertieren(this.op2) > 65535;
            this.a.WertSetzen(this.res);
            this.res = this.a.WertGeben();
            this.ltflag = this.res < 0;
            this.eqflag = this.res == 0;
            this.mikroStatus = MikroSchritte.komplett;
            this.Melden("", "", this.op1 + "", this.op2 + "", this.res + "", true, -1, -1, -1, "exec_2", "*");
            break;
         case 13:
            if (this.op2 == 0) {
               this.Fehlermeldung("Division durch 0");
               this.res = this.op1;
               this.ovflag = true;
               this.crflag = true;
            } else {
               this.res = this.op1 / this.op2;
               this.ovflag = false;
               this.crflag = false;
            }

            this.a.WertSetzen(this.res);
            this.res = this.a.WertGeben();
            this.ltflag = this.res < 0;
            this.eqflag = this.res == 0;
            this.mikroStatus = MikroSchritte.komplett;
            this.Melden("", "", this.op1 + "", this.op2 + "", this.res + "", true, -1, -1, -1, "exec_2", "/");
            break;
         case 14:
            if (this.op2 == 0) {
               this.Fehlermeldung("Division durch 0");
               this.res = this.op1;
               this.ovflag = true;
               this.crflag = true;
            } else {
               this.res = this.op1 % this.op2;
               this.ovflag = false;
               this.crflag = false;
            }

            this.a.WertSetzen(this.res);
            this.res = this.a.WertGeben();
            this.ltflag = this.res < 0;
            this.eqflag = this.res == 0;
            this.mikroStatus = MikroSchritte.komplett;
            this.Melden("", "", this.op1 + "", this.op2 + "", this.res + "", true, -1, -1, -1, "exec_2", "%");
            break;
         case 15:
            this.res = this.op1 - this.op2;
            this.ovflag = this.res > 32767 || this.res < -32768;
            this.crflag = this.NachVorzeichenlosKonvertieren(this.op1) - this.NachVorzeichenlosKonvertieren(this.op2) < 0;
            this.ltflag = (this.res & 32768) != 0;
            this.eqflag = this.op1 == this.op2;
            this.mikroStatus = MikroSchritte.komplett;
            this.Melden("", "", this.op1 + "", this.op2 + "", "", true, -1, -1, -1, "exec_2", "-");
            break;
         case 16:
            if (this.op2 == 0) {
               this.Fehlermeldung("Division durch 0");
               this.res = this.op1;
               this.ovflag = true;
               this.crflag = true;
            } else {
               this.res = this.NachVorzeichenlosKonvertieren(this.op1) / this.NachVorzeichenlosKonvertieren(this.op2);
               this.ovflag = false;
               this.crflag = false;
            }

            this.a.WertSetzen(this.res);
            this.ltflag = false;
            this.eqflag = this.res == 0;
            this.mikroStatus = MikroSchritte.komplett;
            this.Melden(
               "",
               "",
               this.NachVorzeichenlosKonvertieren(this.op1) + "",
               this.NachVorzeichenlosKonvertieren(this.op2) + "",
               this.res + "",
               true,
               -1,
               -1,
               -1,
               "exec_2",
               "/"
            );
            this.res = this.a.WertGeben();
            break;
         case 17:
            if (this.op2 == 0) {
               this.Fehlermeldung("Division durch 0");
               this.res = this.op1;
               this.ovflag = true;
               this.crflag = true;
            } else {
               this.res = this.NachVorzeichenlosKonvertieren(this.op1) % this.NachVorzeichenlosKonvertieren(this.op2);
               this.ovflag = false;
               this.crflag = false;
            }

            this.a.WertSetzen(this.res);
            this.ltflag = this.res < 0;
            this.eqflag = this.res == 0;
            this.mikroStatus = MikroSchritte.komplett;
            this.Melden(
               "",
               "",
               this.NachVorzeichenlosKonvertieren(this.op1) + "",
               this.NachVorzeichenlosKonvertieren(this.op2) + "",
               this.res + "",
               true,
               -1,
               -1,
               -1,
               "exec_2",
               "%"
            );
            this.res = this.a.WertGeben();
            break;
         case 18:
            this.res = this.op1 * this.op2 / 65536;
            this.ovflag = false;
            this.crflag = false;
            this.a.WertSetzen(this.res);
            this.res = this.a.WertGeben();
            this.ltflag = this.res < 0;
            this.eqflag = this.res == 0;
            this.mikroStatus = MikroSchritte.komplett;
            this.Melden("", "", this.op1 + "", this.op2 + "", this.res + "", true, -1, -1, -1, "exec_2", "*");
            break;
         case 19:
            this.res = this.NachVorzeichenlosKonvertieren(this.op1) * this.NachVorzeichenlosKonvertieren(this.op2) / 65536;
            this.ovflag = false;
            this.crflag = false;
            this.a.WertSetzen(this.res);
            this.ltflag = false;
            this.eqflag = this.res == 0;
            this.mikroStatus = MikroSchritte.komplett;
            this.Melden(
               "",
               "",
               this.NachVorzeichenlosKonvertieren(this.op1) + "",
               this.NachVorzeichenlosKonvertieren(this.op2) + "",
               this.res + "",
               true,
               -1,
               -1,
               -1,
               "exec_2",
               "*"
            );
            this.res = this.a.WertGeben();
            break;
         case 25:
            this.mikroStatus = MikroSchritte.komplett;
            this.steuerbusAnzeige = "schreiben";
            this.res = this.sp.WertGeben();
            this.Melden(this.a.WertGeben() + "", (this.res < 0 ? 65536 + this.res : this.res) + "", "", "", "", true, -1, -1, this.res, "exec_2", "");
            this.speicher.WortSetzen(this.res, this.a.WertGeben());
            break;
         case 50:
            this.res = this.op1 & this.op2;
            this.ovflag = false;
            this.crflag = false;
            this.a.WertSetzen(this.res);
            this.res = this.a.WertGeben();
            this.ltflag = this.res < 0;
            this.eqflag = this.res == 0;
            this.mikroStatus = MikroSchritte.komplett;
            this.Melden("", "", this.op1 + "", this.op2 + "", this.res + "", true, -1, -1, -1, "exec_2", "&");
            break;
         case 51:
            this.res = this.op1 | this.op2;
            this.ovflag = false;
            this.crflag = false;
            this.a.WertSetzen(this.res);
            this.res = this.a.WertGeben();
            this.ltflag = this.res < 0;
            this.eqflag = this.res == 0;
            this.mikroStatus = MikroSchritte.komplett;
            this.Melden("", "", this.op1 + "", this.op2 + "", this.res + "", true, -1, -1, -1, "exec_2", "|");
            break;
         case 52:
            this.res = this.op1 ^ this.op2;
            this.ovflag = false;
            this.crflag = false;
            this.a.WertSetzen(this.res);
            this.res = this.a.WertGeben();
            this.ltflag = this.res < 0;
            this.eqflag = this.res == 0;
            this.mikroStatus = MikroSchritte.komplett;
            this.Melden("", "", this.op1 + "", this.op2 + "", this.res + "", true, -1, -1, -1, "exec_2", "^");
            break;
         case 53:
            this.res = this.op1 << this.op2;
            this.ovflag = false;
            this.crflag = (this.NachVorzeichenlosKonvertieren(this.op1) << this.op2 & 65536) != 0;
            this.a.WertSetzen(this.res);
            this.res = this.a.WertGeben();
            this.ltflag = this.res < 0;
            this.eqflag = this.res == 0;
            this.mikroStatus = MikroSchritte.komplett;
            this.Melden("", "", this.op1 + "", this.op2 + "", this.res + "", true, -1, -1, -1, "exec_2", "<<");
            break;
         case 54:
            this.res = (this.op1 & 65535) >> this.op2;
            this.ovflag = false;
            this.crflag = false;
            this.a.WertSetzen(this.res);
            this.res = this.a.WertGeben();
            this.ltflag = this.res < 0;
            this.eqflag = this.res == 0;
            this.mikroStatus = MikroSchritte.komplett;
            this.Melden("", "", this.op1 + "", this.op2 + "", this.res + "", true, -1, -1, -1, "exec_2", ">>");
            break;
         case 55:
            this.res = this.op1 >> this.op2;
            this.ovflag = false;
            this.crflag = false;
            this.a.WertSetzen(this.res);
            this.res = this.a.WertGeben();
            this.ltflag = this.res < 0;
            this.eqflag = this.res == 0;
            this.mikroStatus = MikroSchritte.komplett;
            this.Melden("", "", this.op1 + "", this.op2 + "", this.res + "", true, -1, -1, -1, "exec_2", ">>");
            break;
         case 56:
            this.res = ~this.op1;
            this.ovflag = false;
            this.crflag = false;
            this.a.WertSetzen(this.res);
            this.res = this.a.WertGeben();
            this.ltflag = this.res < 0;
            this.eqflag = this.res == 0;
            this.mikroStatus = MikroSchritte.komplett;
            this.Melden("", "", this.op1 + "", "", this.res + "", true, -1, -1, -1, "exec_2", "~");
      }
   }

   @Override
   public void Übertragen(Cpu var1) {
      if (this != var1) {
         while (this.mikroStatus != MikroSchritte.komplett) {
            this.MikroSchritt();
         }
      }

      super.Übertragen(var1);
   }
}
