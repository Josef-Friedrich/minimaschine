package MODEL.PSEUDOCODE;

import MODEL.FehlerVerwaltung;
import java.util.ArrayList;
import java.util.HashMap;

class ProzedurAufruf extends Anweisung {
   private String methodenName;
   private ArrayList<Ausdruck> parameter;

   ProzedurAufruf(int var1, int var2, String var3, ArrayList<Ausdruck> var4) {
      super(var1, var2);
      this.methodenName = var3;
      this.parameter = var4;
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
      BezeichnerMethode var7 = null;
      if (!var3.containsKey(this.methodenName)) {
         var6.FehlerEintragen("Unbekannter Bezeichner " + this.methodenName, this.dateiPosition);
      } else if (var3.get(this.methodenName) instanceof BezeichnerMethode) {
         var7 = (BezeichnerMethode)var3.get(this.methodenName);
      } else {
         var6.FehlerEintragen("Methodenbezeichner erwartet", this.dateiPosition);
      }

      if (var7 != null) {
         ArrayList var8 = var7.ParameterlisteGeben();
         if (var8.size() != this.parameter.size()) {
            var6.FehlerEintragen("Anzahl formaler und aktueller Parameter unterschiedlich", this.dateiPosition);
         }

         if (var7.TypGeben().TypGeben() != TypenBeschreibung.Typ.leer) {
            var6.FehlerEintragen("Methode ohne Ergebnis erwartet", this.dateiPosition);
         }

         int var9 = var2.OffsetGeben();

         for (int var10 = 0; var10 < this.parameter.size(); var10++) {
            if (var10 >= var8.size()) {
               this.parameter.get(var10).Abarbeiten(var1, var2, var3, var4, var5, var6);
            } else if (((BezeichnerFrame)var8.get(var10)).TypGeben().TypGeben() == TypenBeschreibung.Typ.feld
               && this.parameter.get(var10) instanceof AufrufAusdruck) {
               int var15 = ((BezeichnerFrame)var8.get(var10)).TypGeben().SpeicherbedarfGeben();
               var1.BefehlEintragen("RSV", "$" + var15);
               var2.Dekrementieren(var15);
               AttributStack var16 = new AttributStack(var1, ((BezeichnerFrame)var8.get(var10)).TypGeben(), var2, var2.OffsetGeben(), false);
               ((AufrufAusdruck)this.parameter.get(var10)).Abarbeiten(var1, var2, var3, var4, var5, var6, var16);
            } else {
               Attribut var11 = this.parameter.get(var10).Abarbeiten(var1, var2, var3, var4, var5, var6);
               if (!var11.TypGeben().TypIstGleich(((BezeichnerFrame)var8.get(var10)).TypGeben())) {
                  var6.FehlerEintragen("Typ des formalen und aktuellen Parameters " + (var10 + 1) + " unterschiedlich", this.dateiPosition);
               }

               if (var11.TypGeben().TypGeben() != TypenBeschreibung.Typ.feld) {
                  var11.Laden();
                  var1.BefehlEintragen("PUSH", "");
                  var2.Dekrementieren();
               } else {
                  int var12 = var11.TypGeben().SpeicherbedarfGeben();
                  var1.BefehlEintragen("RSV", "$" + var12);
                  var1.BefehlEintragen("LOAD", "$0(SP)");
                  var1.BefehlEintragen("PUSH", "");
                  var2.Dekrementieren(var12 + 1);
                  var11.AdresseLaden(false);
                  var1.BefehlEintragen("PUSH", "");
                  var2.Dekrementieren();

                  for (int var13 = 0; var13 < var12; var13++) {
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

         int var14 = var9 - var2.OffsetGeben();
         var1.BefehlEintragen("JSR", this.methodenName);
         if (var14 > 0) {
            var1.BefehlEintragen("REL", "$" + var14);
            var2.Inkrementieren(var14);
         }
      }
   }
}
