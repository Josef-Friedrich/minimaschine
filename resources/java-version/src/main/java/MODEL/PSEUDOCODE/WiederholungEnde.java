package MODEL.PSEUDOCODE;

import MODEL.FehlerVerwaltung;
import java.util.ArrayList;
import java.util.HashMap;

class WiederholungEnde extends Anweisung {
   Ausdruck bedingung;
   ArrayList<Anweisung> anweisungen;

   WiederholungEnde(int var1, int var2, Ausdruck var3, ArrayList<Anweisung> var4) {
      super(var1, var2);
      this.bedingung = var3;
      this.anweisungen = var4;
   }

   @Override
   void Abarbeiten(
      CodeAblage var1,
      StackVerwaltung var2,
      HashMap<String, Bezeichner> var3,
      HashMap<String, Bezeichner> var4,
      ArrayList<Bezeichner> var5,
      FehlerVerwaltung var6
   ) {
      super.Abarbeiten(var1, var2, var3, var4, var5, var6);
      int var7 = var1.MarkennummerGeben();
      var1.MarkeEintragen("M$" + var7);

      for (Anweisung var9 : this.anweisungen) {
         var9.Abarbeiten(var1, var2, var3, var4, var5, var6);
      }

      Attribut var11 = this.bedingung.Abarbeiten(var1, var2, var3, var4, var5, var6);
      if (var11.TypGeben().TypGeben() != TypenBeschreibung.Typ.wahrheitswert) {
         var6.FehlerEintragen("Wahrheitswert erwartet", this.bedingung.DateiPositionGeben());
      }

      AttributBedingung var12 = AttributBedingung.BedingungErzeugen(var11, var1);
      ArrayList var10 = var12.SprunglisteFixierenundGeben(true);
      var12.SprüngeFixierenAnMarke(var10, var7);
   }
}
