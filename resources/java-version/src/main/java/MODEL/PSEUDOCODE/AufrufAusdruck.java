package MODEL.PSEUDOCODE;

import MODEL.FehlerVerwaltung;
import java.util.ArrayList;
import java.util.HashMap;

class AufrufAusdruck extends Ausdruck {
   private String methodenName;
   private ArrayList<Ausdruck> parameter;

   AufrufAusdruck(int var1, String var2, ArrayList<Ausdruck> var3) {
      super(var1);
      this.methodenName = var2;
      this.parameter = var3;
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
      return this.Abarbeiten(var1, var2, var3, var4, var5, var6, null);
   }

   Attribut Abarbeiten(
      CodeAblage var1,
      StackVerwaltung var2,
      HashMap<String, Bezeichner> var3,
      HashMap<String, Bezeichner> var4,
      ArrayList<Bezeichner> var5,
      FehlerVerwaltung var6,
      Attribut var7
   ) {
      BezeichnerMethode var8 = null;
      if (!var3.containsKey(this.methodenName)) {
         var6.FehlerEintragen("Unbekannter Bezeichner " + this.methodenName, this.dateiPosition);
      } else if (var3.get(this.methodenName) instanceof BezeichnerMethode) {
         var8 = (BezeichnerMethode)var3.get(this.methodenName);
      } else {
         var6.FehlerEintragen("Methodenbezeichner erwartet", this.dateiPosition);
      }

      if (var8 == null) {
         return new AttributGeladen(var1, new TypGanzzahl());
      }

      TypenBeschreibung var9 = var8.TypGeben();
      ArrayList var10 = var8.ParameterlisteGeben();
      if (var10.size() != this.parameter.size()) {
         var6.FehlerEintragen("Anzahl formaler und aktueller Parameter unterschiedlich", this.dateiPosition);
      }

      if (var9.TypGeben() == TypenBeschreibung.Typ.leer) {
         var6.FehlerEintragen("Methode muss Ergebnis haben", this.dateiPosition);
         var9 = new TypGanzzahl();
      }

      int var11 = var2.OffsetGeben();

      for (int var12 = 0; var12 < this.parameter.size(); var12++) {
         if (var12 >= var10.size()) {
            this.parameter.get(var12).Abarbeiten(var1, var2, var3, var4, var5, var6);
         } else if (((BezeichnerFrame)var10.get(var12)).TypGeben().TypGeben() == TypenBeschreibung.Typ.feld
            && this.parameter.get(var12) instanceof AufrufAusdruck) {
            int var17 = ((TypFeld)((BezeichnerFrame)var10.get(var12)).TypGeben()).SpeicherbedarfGeben();
            var1.BefehlEintragen("RSV", "$" + var17);
            var2.Dekrementieren(var17);
            AttributStack var18 = new AttributStack(var1, ((BezeichnerFrame)var10.get(var12)).TypGeben(), var2, var2.OffsetGeben(), false);
            ((AufrufAusdruck)this.parameter.get(var12)).Abarbeiten(var1, var2, var3, var4, var5, var6, var18);
         } else {
            Attribut var13 = this.parameter.get(var12).Abarbeiten(var1, var2, var3, var4, var5, var6);
            if (!var13.TypGeben().TypIstGleich(((BezeichnerFrame)var10.get(var12)).TypGeben())) {
               var6.FehlerEintragen("Typ des formalen und aktuellen Parameters " + (var12 + 1) + " unterschiedlich", this.dateiPosition);
            }

            if (var13.TypGeben().TypGeben() != TypenBeschreibung.Typ.feld) {
               var13.Laden();
               var1.BefehlEintragen("PUSH", "");
               var2.Dekrementieren();
            } else {
               int var14 = ((TypFeld)var13.TypGeben()).SpeicherbedarfGeben();
               var1.BefehlEintragen("RSV", "$" + var14);
               var1.BefehlEintragen("LOAD", "$0(SP)");
               var1.BefehlEintragen("PUSH", "");
               var2.Dekrementieren(var14 + 1);
               var13.AdresseLaden(false);
               var1.BefehlEintragen("PUSH", "");
               var2.Dekrementieren();

               for (int var15 = 0; var15 < var14; var15++) {
                  var1.BefehlEintragen("LOAD", "@0(SP)");
                  var1.BefehlEintragen("STORE", "@1(SP)");
                  var1.BefehlEintragen("LOAD", "0(SP)");
                  var1.BefehlEintragen("ADDI", "1");
                  var1.BefehlEintragen("STORE", "0(SP)");
                  var1.BefehlEintragen("LOAD", "1(SP)");
                  var1.BefehlEintragen("ADDI", "1");
                  var1.BefehlEintragen("STORE", "1(SP)");
               }

               var1.BefehlEintragen("REL", "$2");
               var2.Inkrementieren(2);
            }
         }
      }

      if (var9.TypGeben() == TypenBeschreibung.Typ.feld) {
         if (var7 == null) {
            var6.FehlerEintragen("Interner Fehler: Ergebnisadresse fehlt", this.dateiPosition);
            var1.BefehlEintragen("LOADI", "0");
         } else {
            if (!var7.TypGeben().TypIstGleich(var8.TypGeben())) {
               var6.FehlerEintragen("Typ von Methodenergebnis und Ziel stimmen nicht überein.", this.dateiPosition);
            }

            var7.AdresseLaden(false);
         }

         var1.BefehlEintragen("PUSH", "");
         var2.Dekrementieren();
      }

      int var16 = var11 - var2.OffsetGeben();
      var1.BefehlEintragen("JSR", this.methodenName);
      if (var16 > 0) {
         var1.BefehlEintragen("REL", "$" + var16);
         var2.Inkrementieren(var16);
      }

      return new AttributGeladen(var1, var8.TypGeben());
   }
}
