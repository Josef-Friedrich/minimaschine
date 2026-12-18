package MODEL.PSEUDOCODE;

import MODEL.FehlerVerwaltung;
import java.util.ArrayList;
import java.util.HashMap;

class BezeichnerAusdruck extends Ausdruck {
   private String bezeichner;
   private Ausdruck index;
   private boolean istZiel;

   BezeichnerAusdruck(int var1, String var2, Ausdruck var3) {
      super(var1);
      this.bezeichner = var2;
      this.index = var3;
      this.istZiel = false;
   }

   void IstZielSetzen() {
      this.istZiel = true;
   }

   boolean HatIndex() {
      return this.index != null;
   }

   private Bezeichner BezeichnerSuchen(String var1, HashMap<String, Bezeichner> var2, HashMap<String, Bezeichner> var3, ArrayList<Bezeichner> var4) {
      for (int var5 = 0; var5 < var4.size(); var5++) {
         if (var1.equals(((Bezeichner)var4.get(var5)).NamenGeben())) {
            return (Bezeichner)var4.get(var5);
         }
      }

      if (var3.containsKey(var1)) {
         return (Bezeichner)var3.get(var1);
      } else {
         return var2.containsKey(var1) ? (Bezeichner)var2.get(var1) : null;
      }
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
      TypenBeschreibung var8 = this.index != null ? new TypFeld(10, new TypGanzzahl()) : new TypGanzzahl();
      Bezeichner var9 = this.BezeichnerSuchen(this.bezeichner, var3, var4, var5);
      if (var9 == null) {
         var6.FehlerEintragen("Unbekannter Bezeichner " + this.bezeichner, this.dateiPosition);
      } else if (var9.ArtGeben() != Bezeichner.Bezeichnerart.variable && var9.ArtGeben() != Bezeichner.Bezeichnerart.konstante) {
         var6.FehlerEintragen("Variablenbezeichner oder Konstantenbezeichner erwartet: " + this.bezeichner, this.dateiPosition);
      } else {
         var8 = var9.TypGeben();
         if (var9.ArtGeben() == Bezeichner.Bezeichnerart.konstante && this.istZiel) {
            var6.FehlerEintragen("Variable erwartet: " + this.bezeichner, this.dateiPosition);
         }
      }

      Attribut var7;
      if (var9 == null) {
         var7 = new AttributVariable(var1, var8, this.bezeichner);
      } else if (var9 instanceof BezeichnerKonstante) {
         var7 = new AttributKonstante(var1, var8, ((BezeichnerKonstante)var9).WertGeben());
      } else if (var9 instanceof BezeichnerFrame) {
         var7 = new AttributStack(var1, var8, var2, ((BezeichnerFrame)var9).OffsetGeben(), false);
      } else {
         var7 = new AttributVariable(var1, var8, var9.NamenGeben());
      }

      if (this.index != null) {
         if (var8.TypGeben() == TypenBeschreibung.Typ.feld) {
            var8 = ((TypFeld)var8).ElementTypGeben();
         } else {
            var8 = new TypGanzzahl();
            var6.FehlerEintragen("Feldbezeichner erwartet", this.dateiPosition);
         }

         Attribut var10 = this.index.Abarbeiten(var1, var2, var3, var4, var5, var6);
         var10.Laden();
         var7.AdresseLaden(true);
         var1.BefehlEintragen("PUSH", "");
         if (this.istZiel) {
            var2.Dekrementieren();
            var7 = new AttributStack(var1, var8, var2, var2.OffsetGeben(), true);
         } else {
            var1.BefehlEintragen("LOAD", "@0(SP)");
            var1.BefehlEintragen("REL", "$1");
            var7 = new AttributGeladen(var1, var8);
         }
      }

      return var7;
   }
}
