package MODEL.PSEUDOCODE;

import MODEL.FehlerVerwaltung;
import java.util.ArrayList;
import java.util.HashMap;

class WiederholungEingang extends Anweisung {
   Ausdruck bedingung;
   ArrayList<Anweisung> anweisungen;

   WiederholungEingang(int var1, int var2, Ausdruck var3, ArrayList<Anweisung> var4) {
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
      Attribut var8 = this.bedingung.Abarbeiten(var1, var2, var3, var4, var5, var6);
      if (var8.TypGeben().TypGeben() != TypenBeschreibung.Typ.wahrheitswert) {
         var6.FehlerEintragen("Wahrheitswert erwartet", this.dateiPosition);
      }

      AttributBedingung var9 = AttributBedingung.BedingungErzeugen(var8, var1);
      ArrayList var10 = var9.SprunglisteFixierenundGeben(true);

      for (Anweisung var12 : this.anweisungen) {
         var12.Abarbeiten(var1, var2, var3, var4, var5, var6);
      }

      var1.BefehlEintragen("JMP", "M$" + var7);
      var9.SprüngeFixieren(var10);
   }
}
