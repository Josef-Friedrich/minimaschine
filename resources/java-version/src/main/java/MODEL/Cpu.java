package MODEL;

import MODEL.MINISPRACHE.ParserEinfach;
import MODEL.MINISPRACHE.ParserErweitert;
import java.util.ArrayList;

public abstract class Cpu implements CpuMeldungsErzeuger {
   static final int noop = 0;
   static final int reset = 1;
   static final int jsr = 5;
   static final int rts = 6;
   static final int rsv = 7;
   static final int rel = 8;
   static final int add = 10;
   static final int sub = 11;
   static final int mul = 12;
   static final int div = 13;
   static final int mod = 14;
   static final int cmp = 15;
   static final int divu = 16;
   static final int modu = 17;
   static final int mulh = 18;
   static final int mulhu = 19;
   static final int load = 20;
   static final int store = 21;
   static final int loadc = 22;
   static final int push = 25;
   static final int pop = 26;
   static final int jgt = 30;
   static final int jge = 31;
   static final int jlt = 32;
   static final int jle = 33;
   static final int jeq = 34;
   static final int jne = 35;
   static final int jmp = 36;
   static final int jov = 37;
   static final int joc = 38;
   static final int jhi = 40;
   static final int jhs = 41;
   static final int jlo = 42;
   static final int jls = 43;
   static final int and = 50;
   static final int or = 51;
   static final int xor = 52;
   static final int shl = 53;
   static final int shr = 54;
   static final int shra = 55;
   static final int not = 56;
   static final int halt = 99;
   static final int ill = -1;
   public static final int keineadr = 0;
   public static final int absadr = 1;
   public static final int immedadr = 2;
   public static final int indadr = 3;
   public static final int offsetadr = 4;
   public static final int offsetindadr = 5;
   public static final int offsetimmedadr = 6;
   protected Register pc;
   protected Register a;
   protected Register sp;
   protected boolean ltflag;
   protected boolean eqflag;
   protected boolean ovflag;
   protected boolean crflag;
   protected Speicher speicher;
   protected AssemblerBefehle mnemos;
   protected ArrayList<CpuBeobachter> beobachter;
   protected int befehlscode;
   protected int adressmodus;
   protected int adressmodusStart;
   protected int adresse;
   private String[] progadr = new String[4];
   private String[] progmem = new String[4];
   private String[] dataadr = new String[2];
   private String[] datamem = new String[2];
   private String[] stackadr = new String[3];
   private String[] stackmem = new String[3];
   private int progAdrAlt;
   private int dataAdrAlt;
   private int stackAdrAlt;
   private long schranke;
   private boolean hexaAnzeige;
   private boolean unsignedAnzeige;
   private String datenWert_letzter;
   private String adressWert_letzter;
   private String alu1_letzter;
   private String alu2_letzter;
   private String alu3_letzter;
   private String mikro_letzter;
   private boolean opMnemo_letzter;
   private boolean letzterDa;
   protected boolean erweitert;
   protected String steuerbusAnzeige;
   protected String aluOp_Letzter;

   Cpu(Speicher var1) {
      this.speicher = var1;
      this.pc = new Register();
      this.a = new Register();
      this.sp = new Register();
      this.sp.WertSetzen(-2);
      this.mnemos = AssemblerBefehle.AssemblerbefehleGeben();
      this.beobachter = new ArrayList<>();
      this.ZurückSetzen();
      this.schranke = 5L;
      this.hexaAnzeige = false;
      this.unsignedAnzeige = false;
      this.letzterDa = false;
      this.erweitert = false;
      this.steuerbusAnzeige = "";
   }

   @Override
   public void Registrieren(CpuBeobachter var1) {
      this.beobachter.add(var1);
   }

   @Override
   public void Abmelden(CpuBeobachter var1) {
      this.beobachter.remove(var1);
   }

   public void HexaSetzen(boolean var1) {
      this.hexaAnzeige = var1;
      this.AnzeigeWiederholen();
   }

   public void UnsigendSetzen(boolean var1) {
      this.unsignedAnzeige = var1;
      this.AnzeigeWiederholen();
   }

   public void ErweitertSetzen(boolean var1) {
      this.erweitert = var1;
   }

   private String HexaString(String var1) {
      if (var1.length() > 0 && !" ".equals(var1)) {
         int var2 = Integer.parseInt(var1);
         if (var2 < 0) {
            var2 += 65536;
         }

         var1 = "0000" + Integer.toHexString(var2);
         var1 = var1.substring(var1.length() - 4);
      }

      return var1;
   }

   private String UnsigendString(String var1) {
      if (var1.length() > 0 && !" ".equals(var1)) {
         int var2 = Integer.parseInt(var1);
         if (var2 < 0) {
            var2 += 65536;
         }

         var1 = Integer.toString(var2) + "";
      }

      return var1;
   }

   int NachVorzeichenlosKonvertieren(int var1) {
      return var1 >= 0 ? var1 : var1 + 65536;
   }

   protected void Melden(
      String var1, String var2, String var3, String var4, String var5, boolean var6, int var7, int var8, int var9, String var10, String var11
   ) {
      this.letzterDa = true;
      this.datenWert_letzter = var1;
      this.adressWert_letzter = var2;
      this.alu1_letzter = var3;
      this.alu2_letzter = var4;
      this.alu3_letzter = var5;
      this.mikro_letzter = var10;
      this.opMnemo_letzter = var6;
      this.aluOp_Letzter = var11;
      String var12 = this.a.WertGeben() + "";
      String var13 = this.adresse + "";
      String var14 = this.befehlscode + this.adressmodus * 256 + "";
      String var15 = this.pc.WertGeben() + "";
      if (this.hexaAnzeige) {
         var1 = this.HexaString(var1);
         var3 = this.HexaString(var3);
         var4 = this.HexaString(var4);
         var5 = this.HexaString(var5);
         var12 = this.HexaString(var12);
         var13 = this.HexaString(var13);
         var14 = this.HexaString(var14);
         var15 = this.HexaString(var15);
         if (var2.length() > 0 && !" ".equals(var2)) {
            var2 = var2 + " [" + this.HexaString(var2) + "]";
         }
      } else if (this.unsignedAnzeige) {
         var1 = this.UnsigendString(var1);
         var3 = this.UnsigendString(var3);
         var4 = this.UnsigendString(var4);
         var5 = this.UnsigendString(var5);
         var12 = this.UnsigendString(var12);
         var13 = this.UnsigendString(var13);
         var14 = this.UnsigendString(var14);
         var15 = this.UnsigendString(var15);
         if (var2.length() > 0 && !" ".equals(var2)) {
            var2 = var2 + " [" + this.UnsigendString(var2) + "]";
         }
      }

      if (var7 != -1) {
         this.progAdrAlt = var7;
      }

      if (var8 != -1) {
         this.dataAdrAlt = var8;
      }

      if (var9 != -1) {
         this.stackAdrAlt = var9;
      }

      for (int var16 = 0; var16 < this.progmem.length; var16++) {
         this.progadr[var16] = (this.progAdrAlt + var16 < 0 ? 65536 + this.progAdrAlt + var16 : this.progAdrAlt + var16) + "";
         if (this.hexaAnzeige) {
            this.progmem[var16] = "0000" + Integer.toHexString(this.speicher.WortOhneVorzeichenGeben(this.progAdrAlt + var16));
            this.progmem[var16] = this.progmem[var16].substring(this.progmem[var16].length() - 4);
         } else if (this.unsignedAnzeige) {
            this.progmem[var16] = this.speicher.WortOhneVorzeichenGeben(this.progAdrAlt + var16) + "";
         } else {
            this.progmem[var16] = this.speicher.WortMitVorzeichenGeben(this.progAdrAlt + var16) + "";
         }
      }

      for (int var19 = 0; var19 < this.datamem.length; var19++) {
         this.dataadr[var19] = (this.dataAdrAlt + var19 < 0 ? 65536 + this.dataAdrAlt + var19 : this.dataAdrAlt + var19) + "";
         if (this.hexaAnzeige) {
            this.datamem[var19] = "0000" + Integer.toHexString(this.speicher.WortOhneVorzeichenGeben(this.dataAdrAlt + var19));
            this.datamem[var19] = this.datamem[var19].substring(this.datamem[var19].length() - 4);
         } else if (this.unsignedAnzeige) {
            this.datamem[var19] = this.speicher.WortOhneVorzeichenGeben(this.dataAdrAlt + var19) + "";
         } else {
            this.datamem[var19] = this.speicher.WortMitVorzeichenGeben(this.dataAdrAlt + var19) + "";
         }
      }

      for (int var20 = 0; var20 < this.stackmem.length; var20++) {
         this.stackadr[var20] = (this.stackAdrAlt + var20 < 0 ? 65536 + this.stackAdrAlt + var20 : this.stackAdrAlt + var20) + "";
         if (this.hexaAnzeige) {
            this.stackmem[var20] = "0000" + Integer.toHexString(this.speicher.WortOhneVorzeichenGeben(this.stackAdrAlt + var20));
            this.stackmem[var20] = this.stackmem[var20].substring(this.stackmem[var20].length() - 4);
         } else if (this.unsignedAnzeige) {
            this.stackmem[var20] = this.speicher.WortOhneVorzeichenGeben(this.stackAdrAlt + var20) + "";
         } else {
            this.stackmem[var20] = this.speicher.WortMitVorzeichenGeben(this.stackAdrAlt + var20) + "";
         }
      }

      String var21 = this.mnemos.MnemonicGeben(this.befehlscode);
      switch (this.adressmodusStart) {
         case 2:
            var21 = var21 + "I";
            break;
         case 3:
            var21 = var21 + "()";
            break;
         case 4:
            var21 = var21 + "x(SP)";
            break;
         case 5:
            var21 = var21 + "@x(SP)";
            break;
         case 6:
            var21 = var21 + "$x(SP)";
      }

      for (CpuBeobachter var18 : this.beobachter) {
         var18.Befehlsmeldung(
            var1,
            var2,
            var3,
            var4,
            var5,
            var12,
            this.sp.WertGeben() < 0 ? this.sp.WertGeben() + 65536 + "" : this.sp.WertGeben() + "",
            this.eqflag,
            this.ltflag,
            this.ovflag,
            this.crflag,
            var6 ? var21 : var14,
            var13,
            var15,
            this.progadr,
            this.progmem,
            this.dataadr,
            this.datamem,
            this.stackadr,
            this.stackmem,
            var10,
            this.steuerbusAnzeige,
            var11
         );
      }
   }

   public void AnzeigeWiederholen() {
      if (this.letzterDa) {
         this.Melden(
            this.datenWert_letzter,
            this.adressWert_letzter,
            this.alu1_letzter,
            this.alu2_letzter,
            this.alu3_letzter,
            this.opMnemo_letzter,
            -1,
            -1,
            -1,
            this.mikro_letzter,
            this.aluOp_Letzter
         );
      }
   }

   protected void Fehlermeldung(String var1) {
      for (CpuBeobachter var3 : this.beobachter) {
         var3.Fehlermeldung(var1);
      }
   }

   protected void OpcodeTesten() {
      switch (this.befehlscode) {
         case 0:
         case 1:
         case 22:
         case 56:
         case 99:
            if (this.adressmodus != 0 || this.adresse != 0) {
               this.befehlscode = -1;
            }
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
                     if (this.adressmodus == 0 || this.adressmodus == 2) {
                        this.befehlscode = -1;
                     }

                     return;
                  case 6:
                  case 25:
                  case 26:
                     if (this.adressmodus != 0 || this.adresse != 0) {
                        this.befehlscode = -1;
                     }

                     return;
                  case 7:
                  case 8:
                     if (this.adressmodus != 2) {
                        this.befehlscode = -1;
                     }

                     return;
                  default:
                     this.befehlscode = -1;
               }
            } else {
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
         case 20:
         case 50:
         case 51:
         case 52:
         case 53:
         case 54:
         case 55:
            if (this.adressmodus == 0) {
               this.befehlscode = -1;
            }
            break;
         case 21:
            if (this.adressmodus == 0 || this.adressmodus == 2 || this.adressmodus == 6) {
               this.befehlscode = -1;
            }
            break;
         case 30:
         case 31:
         case 32:
         case 33:
         case 34:
         case 35:
         case 36:
         case 37:
         case 38:
         case 40:
         case 41:
         case 42:
         case 43:
            if (this.adressmodus == 0 || this.adressmodus == 2) {
               this.befehlscode = -1;
            }
      }
   }

   public void Ausführen() {
      long var1 = System.currentTimeMillis() + this.schranke * 1000L;

      do {
         this.Schritt();
      } while (this.befehlscode != 99 && this.befehlscode != -1 && var1 > System.currentTimeMillis());

      if (this.befehlscode != 99 && this.befehlscode != -1) {
         this.Fehlermeldung("Programmabbruch wegen Zeitüberschreitung");
      }

      for (CpuBeobachter var4 : this.beobachter) {
         var4.KnöpfeAktivieren(false);
      }
   }

   public abstract void Schritt();

   public abstract void MikroSchritt();

   protected int OperandenwertGeben(int var1, int var2) {
      this.steuerbusAnzeige = "lesen";
      switch (var2) {
         case 1:
            return this.speicher.WortMitVorzeichenGeben(var1);
         case 2:
            this.steuerbusAnzeige = "";
            return var1;
         case 3:
            return this.speicher.WortMitVorzeichenGeben(this.speicher.WortOhneVorzeichenGeben(var1));
         case 4:
            return this.speicher.WortMitVorzeichenGeben(var1 + this.sp.WertGeben());
         case 5:
            return this.speicher.WortMitVorzeichenGeben(this.speicher.WortOhneVorzeichenGeben(var1 + this.sp.WertGeben()));
         case 6:
            return var1 + this.sp.WertGeben();
         default:
            return 0;
      }
   }

   public void ZurückSetzen() {
      this.pc.WertSetzen(0);
      this.a.WertSetzen(0);
      this.sp.WertSetzen(-2);
      this.ltflag = false;
      this.eqflag = false;
      this.ovflag = false;
      this.crflag = false;
      this.befehlscode = -1;
      this.adressmodus = 0;
      this.adressmodusStart = 0;
      this.adresse = 0;

      for (int var1 = 0; var1 < this.progmem.length; var1++) {
         this.progadr[var1] = "";
         this.progmem[var1] = "";
      }

      for (int var3 = 0; var3 < this.datamem.length; var3++) {
         this.dataadr[var3] = "";
         this.datamem[var3] = "";
      }

      for (int var4 = 0; var4 < this.stackmem.length; var4++) {
         this.stackadr[var4] = "";
         this.stackmem[var4] = "";
      }

      this.progAdrAlt = 0;
      this.dataAdrAlt = 0;
      this.stackAdrAlt = -2;
      this.steuerbusAnzeige = "";
      this.Melden("", "", "", "", "", true, -1, -1, -1, "", "");

      for (CpuBeobachter var2 : this.beobachter) {
         var2.KnöpfeAktivieren(true);
      }
   }

   public void Übertragen(Cpu var1) {
      if (this != var1) {
         var1.pc.WertSetzen(this.pc.WertGeben());
         var1.a.WertSetzen(this.a.WertGeben());
         var1.sp.WertSetzen(this.sp.WertGeben());
         var1.ltflag = this.ltflag;
         var1.eqflag = this.eqflag;
         var1.ovflag = this.ovflag;
         var1.crflag = this.crflag;
         var1.befehlscode = this.befehlscode;
         var1.adressmodus = this.adressmodus;
         var1.adressmodusStart = this.adressmodusStart;
         var1.adresse = this.adresse;
         var1.progAdrAlt = this.progAdrAlt;
         var1.dataAdrAlt = this.dataAdrAlt;
         var1.stackAdrAlt = this.stackAdrAlt;
         var1.erweitert = this.erweitert;
         var1.steuerbusAnzeige = this.steuerbusAnzeige;
         var1.unsignedAnzeige = this.unsignedAnzeige;
         var1.hexaAnzeige = this.hexaAnzeige;
      }
   }

   public static Cpu CpuErzeugen(String var0) {
      if ("einfach" == var0) {
         return new CpuEinfach(Speicher.SpeicherGeben());
      } else {
         return "detail" == var0 ? new CpuDetail(Speicher.SpeicherGeben()) : null;
      }
   }

   public void Assemblieren(String var1, FehlerVerwaltung var2) {
      new Parser(new Scanner(var1), this.speicher, var2, this.erweitert).Parse();
   }

   public void Übersetzen(String var1, FehlerVerwaltung var2) {
      String var3;
      if (this.erweitert) {
         if (var1.startsWith("PROGRAM")) {
            var3 = new ParserErweitert(var1, var2).Parse();
         } else {
            var3 = new MODEL.PSEUDOCODE.ParserErweitert(var1, var2).Parse();
         }
      } else if (var1.startsWith("PROGRAM")) {
         var3 = new ParserEinfach(var1, var2).Parse();
      } else {
         var3 = new MODEL.PSEUDOCODE.ParserEinfach(var1, var2).Parse();
      }

      if (!var2.FehlerAufgetreten()) {
         this.speicher.SpeicherLöschen();
         new Parser(new Scanner(var3), this.speicher, var2, this.erweitert).Parse();
      }
   }

   public void AbbruchSchrankeSetzen(int var1) {
      this.schranke = var1;
   }

   public void SpeicherbeobachterSetzen(SpeicherBeobachter var1) {
      this.speicher.Registrieren(var1);
   }
}
