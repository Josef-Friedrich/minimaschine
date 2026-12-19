package MODEL.PSEUDOCODE;

import MODEL.FehlerVerwaltung;
import java.util.ArrayList;
import java.util.HashMap;

class MehrfachAuswahl extends Anweisung {
   Ausdruck selektor;
   ArrayList<ArrayList<Integer>> label;
   ArrayList<ArrayList<Anweisung>> anweisungen;
   ArrayList<Anweisung> anweisungenSonst;

   MehrfachAuswahl(int var1, int var2, Ausdruck var3, ArrayList<ArrayList<Integer>> var4, ArrayList<ArrayList<Anweisung>> var5, ArrayList<Anweisung> var6) {
      super(var1, var2);
      this.selektor = var3;
      this.label = var4;
      this.anweisungen = var5;
      this.anweisungenSonst = var6;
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
      int var7 = Integer.MAX_VALUE;
      int var8 = Integer.MIN_VALUE;
      int var9 = var1.MarkennummerGeben();
      int var10 = var1.MarkennummerGeben();
      int var11 = var1.MarkennummerGeben();
      HashMap var12 = new HashMap();
      Attribut var15 = this.selektor.Abarbeiten(var1, var2, var3, var4, var5, var6);
      if (var15.TypGeben().TypGeben() != TypenBeschreibung.Typ.ganzzahl) {
         var6.FehlerEintragen("ganze Zahl erwartet", this.dateiPosition);
      }

      var15.Laden();
      var1.BefehlEintragen("PUSH", "");
      var2.Dekrementieren();
      var1.BefehlEintragen("CMPI", "0");
      int var14 = var1.CodepositionGeben();
      var1.BefehlEintragen("JMPP", "M$" + var10);
      var1.BefehlEintragen("SUBI", "0");
      int var13 = var1.CodepositionGeben();
      var1.BefehlEintragen("JMPN", "M$" + var10);
      var1.BefehlEintragen("ADDI", "M$" + var11);
      var1.BefehlEintragen("STORE", "0(SP)");
      var1.BefehlEintragen("LOAD", "@0(SP)");
      var1.BefehlEintragen("STORE", "0(SP)");
      var1.BefehlEintragen("JMP", "@0(SP)");

      for (int var16 = 0; var16 < this.label.size(); var16++) {
         String var17 = "M$" + var1.MarkennummerGeben();

         for (Integer var19 : this.label.get(var16)) {
            var12.put(var19, var17);
            if (var19 < var7) {
               var7 = var19;
            }

            if (var19 > var8) {
               var8 = var19;
            }
         }

         var1.MarkeEintragen(var17);

         for (Anweisung var24 : this.anweisungen.get(var16)) {
            var24.Abarbeiten(var1, var2, var3, var4, var5, var6);
         }

         var1.BefehlEintragen("JMP", "M$" + var9);
      }

      var1.MarkeEintragen("M$" + var10);

      for (Anweisung var22 : this.anweisungenSonst) {
         var22.Abarbeiten(var1, var2, var3, var4, var5, var6);
      }

      var1.BefehlEintragen("JMP", "M$" + var9);
      var1.AdressteilSetzen(var14, var8 + "");
      var1.AdressteilSetzen(var13, var7 + "");
      var1.MarkeEintragen("M$" + var11);
      if (var7 <= var8) {
         for (int var21 = var7; var21 <= var8; var21++) {
            if (var12.containsKey(var21)) {
               var1.BefehlEintragen("WORD", (String)var12.get(var21));
            } else {
               var1.BefehlEintragen("WORD", "M$" + var10);
            }
         }
      } else {
         var1.BefehlEintragen("WORD", "M$" + var10);
      }

      var1.MarkeEintragen("M$" + var9);
      var1.BefehlEintragen("REL", "$1");
      var2.Inkrementieren();
   }
}
