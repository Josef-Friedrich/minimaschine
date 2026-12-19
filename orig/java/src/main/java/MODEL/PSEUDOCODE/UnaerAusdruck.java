package MODEL.PSEUDOCODE;

import MODEL.FehlerVerwaltung;
import java.util.ArrayList;
import java.util.HashMap;

class UnaerAusdruck extends Ausdruck {
   private int operator;
   private Ausdruck operand;

   UnaerAusdruck(int var1, int var2, Ausdruck var3) {
      super(var1);
      this.operator = var2;
      this.operand = var3;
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
      Attribut var7 = this.operand.Abarbeiten(var1, var2, var3, var4, var5, var6);
      if (this.operator == 68) {
         if (var7.TypGeben().TypGeben() != TypenBeschreibung.Typ.wahrheitswert) {
            var6.FehlerEintragen("Wahrheitswert erwartet", this.dateiPosition);
         }

         if (var7 instanceof AttributBedingung) {
            ((AttributBedingung)var7).SprüngeVertauschen();
         } else {
            var7.Laden();
            var1.BefehlEintragen("ADDI", "1");
            var1.BefehlEintragen("MODI", "2");
            var7 = new AttributGeladen(var1, new TypWahrheitswert());
         }
      } else if (this.operator == 54) {
         if (var7.TypGeben().TypGeben() != TypenBeschreibung.Typ.ganzzahl) {
            var6.FehlerEintragen("Ganze Zahl erwartet", this.dateiPosition);
         }
      } else {
         if (var7.TypGeben().TypGeben() != TypenBeschreibung.Typ.ganzzahl) {
            var6.FehlerEintragen("Ganze Zahl erwartet", this.dateiPosition);
         }

         if (var7 instanceof AttributGeladen) {
            var1.BefehlEintragen("PUSH", "");
            var2.Dekrementieren();
            var1.BefehlEintragen("LOADI", "0");
            var7.Operation("SUB");
            var2.Inkrementieren();
         } else {
            var1.BefehlEintragen("LOADI", "0");
            var7.Operation("SUB");
         }

         var7 = new AttributGeladen(var1, var7.TypGeben());
      }

      return var7;
   }
}
