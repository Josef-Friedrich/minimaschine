package MODEL.PSEUDOCODE;

import MODEL.FehlerVerwaltung;
import java.util.ArrayList;
import java.util.HashMap;

class BinaerAusdruck extends Ausdruck {
   private int operator;
   private Ausdruck linkerOperand;
   private Ausdruck rechterOperand;

   BinaerAusdruck(int var1, int var2, Ausdruck var3, Ausdruck var4) {
      super(var1);
      this.operator = var2;
      this.linkerOperand = var3;
      this.rechterOperand = var4;
   }

   @Override
   Attribut Abarbeiten(
      CodeAblage var1,
      StackVerwaltung var2,
      HashMap<String, Bezeichner> var3,
      HashMap<String, Bezeichner> var4,
      ArrayList<Bezeichner> var5,
      FehlerVerwaltung var6
   ) {
      String var7;
      switch (this.operator) {
         case 54:
            var7 = "ADD";
            break;
         case 55:
            var7 = "SUB";
            break;
         case 56:
            var7 = "MUL";
            break;
         case 57:
            var7 = "DIV";
            break;
         case 58:
            var7 = "MOD";
            break;
         case 59:
         default:
            var7 = "";
            break;
         case 60:
            var7 = "JMPZ";
            break;
         case 61:
            var7 = "JMPNZ";
            break;
         case 62:
            var7 = "JMPN";
            break;
         case 63:
            var7 = "JMPNP";
            break;
         case 64:
            var7 = "JMPP";
            break;
         case 65:
            var7 = "JMPNN";
      }

      Attribut var8 = null;
      Attribut var9 = null;
      Attribut var10 = null;
      if (this.operator >= 54 && this.operator <= 58) {
         if (!(this.rechterOperand instanceof KonstantenAusdruck)
            && (!(this.rechterOperand instanceof BezeichnerAusdruck) || ((BezeichnerAusdruck)this.rechterOperand).HatIndex())) {
            var10 = this.rechterOperand.Abarbeiten(var1, var2, var3, var4, var5, var6);
            var10.Laden();
            var1.BefehlEintragen("PUSH", "");
            var2.Dekrementieren();
            var9 = this.linkerOperand.Abarbeiten(var1, var2, var3, var4, var5, var6);
            var9.Laden();
            var1.BefehlEintragen(var7, "0(SP)");
            var1.BefehlEintragen("REL", "$1");
            var2.Inkrementieren();
         } else {
            var9 = this.linkerOperand.Abarbeiten(var1, var2, var3, var4, var5, var6);
            var9.Laden();
            var10 = this.rechterOperand.Abarbeiten(var1, var2, var3, var4, var5, var6);
            var10.Operation(var7);
         }

         var8 = new AttributGeladen(var1, new TypGanzzahl());
         if (var9.TypGeben().TypGeben() != TypenBeschreibung.Typ.ganzzahl || var10.TypGeben().TypGeben() != TypenBeschreibung.Typ.ganzzahl) {
            var6.FehlerEintragen("'+', '-', '*', '/' und '%' nur für ganze Zahlen möglich", this.dateiPosition);
         }
      } else if (this.operator >= 60 && this.operator <= 65) {
         if (!(this.rechterOperand instanceof KonstantenAusdruck)
            && (!(this.rechterOperand instanceof BezeichnerAusdruck) || ((BezeichnerAusdruck)this.rechterOperand).HatIndex())) {
            var10 = this.rechterOperand.Abarbeiten(var1, var2, var3, var4, var5, var6);
            var10.Laden();
            var1.BefehlEintragen("PUSH", "");
            var2.Dekrementieren();
            var9 = this.linkerOperand.Abarbeiten(var1, var2, var3, var4, var5, var6);
            var9.Laden();
            var1.BefehlEintragen("CMP", "0(SP)");
            var1.BefehlEintragen("REL", "$1");
            var2.Inkrementieren();
         } else {
            var9 = this.linkerOperand.Abarbeiten(var1, var2, var3, var4, var5, var6);
            var9.Laden();
            var10 = this.rechterOperand.Abarbeiten(var1, var2, var3, var4, var5, var6);
            var10.Operation("CMP");
         }

         if (var9.TypGeben().TypGeben() != TypenBeschreibung.Typ.ganzzahl && var9.TypGeben().TypGeben() != TypenBeschreibung.Typ.wahrheitswert) {
            var6.FehlerEintragen("Vergleiche nur für ganze Zahlen oder Wahrheitswerte erlaubt", this.dateiPosition);
         } else if (!var9.TypGeben().TypIstGleich(var10.TypGeben())) {
            var6.FehlerEintragen("gleiche Typen erwartet", this.dateiPosition);
         }

         var1.BefehlEintragen(var7, "M$");
         var8 = new AttributBedingung(var1, var1.CodepositionGeben());
      } else {
         var9 = this.linkerOperand.Abarbeiten(var1, var2, var3, var4, var5, var6);
         if (var9.TypGeben().TypGeben() != TypenBeschreibung.Typ.wahrheitswert) {
            var6.FehlerEintragen("Wahrheitswert erwartet", this.dateiPosition);
         }

         var9 = AttributBedingung.BedingungErzeugen(var9, var1);
         ArrayList var11 = ((AttributBedingung)var9).SprunglisteFixierenundGeben(this.operator == 66);
         var10 = this.rechterOperand.Abarbeiten(var1, var2, var3, var4, var5, var6);
         if (var10.TypGeben().TypGeben() != TypenBeschreibung.Typ.wahrheitswert) {
            var6.FehlerEintragen("Wahrheitswert erwartet", this.dateiPosition);
         }

         var8 = AttributBedingung.BedingungErzeugen(var10, var1);
         ((AttributBedingung)var8).SprüngeAnfügen(this.operator != 66, var11);
      }

      return var8;
   }
}
