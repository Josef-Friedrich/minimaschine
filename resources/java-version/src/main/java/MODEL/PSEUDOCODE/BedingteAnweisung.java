package MODEL.PSEUDOCODE;

import MODEL.FehlerVerwaltung;
import java.util.ArrayList;
import java.util.HashMap;

class BedingteAnweisung extends Anweisung {
   Ausdruck bedingungFalls;
   ArrayList<Anweisung> anweisungenFalls;
   ArrayList<Ausdruck> bedingungenSonstFalls;
   ArrayList<ArrayList<Anweisung>> anweisungenSonstFalls;
   ArrayList<Anweisung> anweisungenSonst;

   BedingteAnweisung(
      int var1, int var2, Ausdruck var3, ArrayList<Anweisung> var4, ArrayList<Ausdruck> var5, ArrayList<ArrayList<Anweisung>> var6, ArrayList<Anweisung> var7
   ) {
      super(var1, var2);
      this.bedingungFalls = var3;
      this.anweisungenFalls = var4;
      this.bedingungenSonstFalls = var5;
      this.anweisungenSonstFalls = var6;
      this.anweisungenSonst = var7;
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
      Attribut var8 = this.bedingungFalls.Abarbeiten(var1, var2, var3, var4, var5, var6);
      if (var8.TypGeben().TypGeben() != TypenBeschreibung.Typ.wahrheitswert) {
         var6.FehlerEintragen("Wahrheitswert erwartet", this.dateiPosition);
      }

      AttributBedingung var9 = AttributBedingung.BedingungErzeugen(var8, var1);
      ArrayList var10 = var9.SprunglisteFixierenundGeben(true);

      for (Anweisung var12 : this.anweisungenFalls) {
         var12.Abarbeiten(var1, var2, var3, var4, var5, var6);
      }

      if (this.anweisungenSonstFalls.size() > 0 || this.anweisungenSonst.size() > 0) {
         var1.BefehlEintragen("JMP", "M$" + var7);
      }

      for (int var15 = 0; var15 < this.bedingungenSonstFalls.size(); var15++) {
         var9.SprüngeFixieren(var10);
         var8 = this.bedingungenSonstFalls.get(var15).Abarbeiten(var1, var2, var3, var4, var5, var6);
         if (var8.TypGeben().TypGeben() != TypenBeschreibung.Typ.wahrheitswert) {
            var6.FehlerEintragen("Wahrheitswert erwartet", this.bedingungenSonstFalls.get(var15).dateiPosition);
         }

         var9 = AttributBedingung.BedingungErzeugen(var8, var1);
         var10 = var9.SprunglisteFixierenundGeben(true);

         for (Anweisung var13 : this.anweisungenSonstFalls.get(var15)) {
            var13.Abarbeiten(var1, var2, var3, var4, var5, var6);
         }

         if (var15 < this.bedingungenSonstFalls.size() - 1 || this.anweisungenSonst.size() > 0) {
            var1.BefehlEintragen("JMP", "M$" + var7);
         }
      }

      var9.SprüngeFixieren(var10);
      if (this.anweisungenSonst.size() > 0) {
         for (Anweisung var18 : this.anweisungenSonst) {
            var18.Abarbeiten(var1, var2, var3, var4, var5, var6);
         }
      }

      var1.MarkeEintragen("M$" + var7);
   }
}
