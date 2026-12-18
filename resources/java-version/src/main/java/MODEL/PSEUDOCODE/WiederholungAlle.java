package MODEL.PSEUDOCODE;

import MODEL.FehlerVerwaltung;
import java.util.ArrayList;
import java.util.HashMap;

class WiederholungAlle extends Anweisung {
   String werteName;
   Ausdruck werte;
   ArrayList<Anweisung> anweisungen;

   WiederholungAlle(int var1, int var2, String var3, Ausdruck var4, ArrayList<Anweisung> var5) {
      super(var1, var2);
      this.werteName = var3;
      this.werte = var4;
      this.anweisungen = var5;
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
      Attribut var10 = this.werte.Abarbeiten(var1, var2, var3, var4, var5, var6);
      TypFeld var11;
      if (var10.TypGeben().TypGeben() == TypenBeschreibung.Typ.feld) {
         var11 = (TypFeld)var10.TypGeben();
      } else {
         var6.FehlerEintragen("Feld erwartet", this.dateiPosition);
         var11 = new TypFeld(10, new TypGanzzahl());
      }

      var1.BefehlEintragen("LOADI", "0");
      var1.BefehlEintragen("PUSH", "");
      var2.Dekrementieren();
      var1.MarkeEintragen("M$" + var7);
      var1.BefehlEintragen("LOAD", "0(SP)");
      var1.BefehlEintragen("CMPI", var11.SpeicherbedarfGeben() - 1 + "");
      var1.BefehlEintragen("JMPP", "M$" + var8);
      var10.AdresseLaden(true);
      var1.BefehlEintragen("PUSH", "");
      var2.Dekrementieren();
      var1.BefehlEintragen("LOAD", "@0(SP)");
      var9.Operation("STORE");
      var1.BefehlEintragen("REL", "$1");
      var2.Inkrementieren();
      BezeichnerFrame var12 = new BezeichnerFrame(this.werteName, Bezeichner.Bezeichnerart.konstante, new TypGanzzahl(), var5.size() - var2.LokalenPlatzGeben());
      var5.add(var12);

      for (Anweisung var14 : this.anweisungen) {
         var14.Abarbeiten(var1, var2, var3, var4, var5, var6);
      }

      var1.BefehlEintragen("LOAD", "0(SP)");
      var1.BefehlEintragen("ADDI", "1");
      var1.BefehlEintragen("JMPV", "M$" + var8);
      var1.BefehlEintragen("STORE", "0(SP)");
      var1.BefehlEintragen("JMP", "M$" + var7);
      var1.MarkeEintragen("M$" + var8);
      var1.BefehlEintragen("REL", "$1");
      var2.Inkrementieren();
      var5.remove(var12);
   }
}
