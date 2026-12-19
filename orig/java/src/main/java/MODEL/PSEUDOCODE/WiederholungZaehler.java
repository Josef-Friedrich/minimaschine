package MODEL.PSEUDOCODE;

import MODEL.FehlerVerwaltung;
import java.util.ArrayList;
import java.util.HashMap;

class WiederholungZaehler extends Anweisung {
   String zählerName;
   Ausdruck startWert;
   Ausdruck endWert;
   int schrittweite;
   ArrayList<Anweisung> anweisungen;

   WiederholungZaehler(int var1, int var2, String var3, Ausdruck var4, Ausdruck var5, int var6, ArrayList<Anweisung> var7) {
      super(var1, var2);
      this.zählerName = var3;
      this.startWert = var4;
      this.endWert = var5;
      this.schrittweite = var6;
      this.anweisungen = var7;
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
      int var8 = var1.MarkennummerGeben();
      AttributStack var9 = new AttributStack(var1, new TypGanzzahl(), var2, var5.size() - var2.LokalenPlatzGeben(), false);
      Attribut var10 = this.startWert.Abarbeiten(var1, var2, var3, var4, var5, var6);
      if (var10.TypGeben().TypGeben() != TypenBeschreibung.Typ.ganzzahl) {
         var6.FehlerEintragen("ganze Zahl erwartet", this.dateiPosition);
      }

      var10.Laden();
      var9.Operation("STORE");
      var10 = this.endWert.Abarbeiten(var1, var2, var3, var4, var5, var6);
      var10.Laden();
      if (var10.TypGeben().TypGeben() != TypenBeschreibung.Typ.ganzzahl) {
         var6.FehlerEintragen("ganze Zahl erwartet", this.dateiPosition);
      }

      var1.BefehlEintragen("PUSH", "");
      var2.Dekrementieren();
      var1.MarkeEintragen("M$" + var7);
      var9.Laden();
      var1.BefehlEintragen("CMP", "0(SP)");
      if (this.schrittweite > 0) {
         var1.BefehlEintragen("JMPP", "M$" + var8);
      } else {
         var1.BefehlEintragen("JMPN", "M$" + var8);
      }

      BezeichnerFrame var11 = new BezeichnerFrame(
         this.zählerName, Bezeichner.Bezeichnerart.konstante, new TypGanzzahl(), var5.size() - var2.LokalenPlatzGeben()
      );
      var5.add(var11);

      for (Anweisung var13 : this.anweisungen) {
         var13.Abarbeiten(var1, var2, var3, var4, var5, var6);
      }

      var9.Laden();
      var1.BefehlEintragen("ADDI", this.schrittweite + "");
      var1.BefehlEintragen("JMPV", "M$" + var8);
      var9.Operation("STORE");
      var1.BefehlEintragen("JMP", "M$" + var7);
      var1.MarkeEintragen("M$" + var8);
      var1.BefehlEintragen("REL", "$1");
      var2.Inkrementieren();
      var5.remove(var11);
   }
}
