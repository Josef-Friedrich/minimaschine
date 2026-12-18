package MODEL.PSEUDOCODE;

import MODEL.FehlerVerwaltung;
import java.util.ArrayList;
import java.util.HashMap;

class RueckkehrAnweisung extends Anweisung {
   static int aussprungMarke = -1;
   static TypenBeschreibung resTyp = null;
   private Ausdruck wert;

   RueckkehrAnweisung(int var1, int var2, Ausdruck var3) {
      super(var1, var2);
      this.wert = var3;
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
      if (this.wert == null) {
         if (resTyp.TypGeben() != TypenBeschreibung.Typ.leer) {
            var6.FehlerEintragen("Ergebniswert erwartet", this.dateiPosition);
         }
      } else {
         Attribut var7 = this.wert.Abarbeiten(var1, var2, var3, var4, var5, var6);
         TypenBeschreibung var8 = var7.TypGeben();
         if (!var8.TypIstGleich(resTyp)) {
            var6.FehlerEintragen("Ausdruck hat nicht den erwarteten Rückgabetyp", this.dateiPosition);
         }

         if (var8.TypGeben() == TypenBeschreibung.Typ.feld) {
            TypFeld var9 = (TypFeld)resTyp;
            TypFeld var10 = (TypFeld)var8;
            if (var9.ElementTypGeben().TypIstGleich(var10.ElementTypGeben()) && var9.SpeicherbedarfGeben() == var10.SpeicherbedarfGeben()) {
               var7.AdresseLaden(false);
               var1.BefehlEintragen("PUSH", "");
               var2.Dekrementieren();
               var1.BefehlEintragen("LOAD", "$" + (1 - var2.OffsetGeben()) + "(SP)");
               var1.BefehlEintragen("PUSH", "");
               var2.Dekrementieren();
               var1.BefehlEintragen("LOAD", "@1(SP)");
               var1.BefehlEintragen("STORE", "@0(SP))");

               for (int var11 = 2; var11 <= resTyp.SpeicherbedarfGeben(); var11++) {
                  var1.BefehlEintragen("LOAD", "1(SP)");
                  var1.BefehlEintragen("ADDI", "1");
                  var1.BefehlEintragen("STORE", "1(SP)");
                  var1.BefehlEintragen("LOAD", "0(SP)");
                  var1.BefehlEintragen("ADDI", "1");
                  var1.BefehlEintragen("STORE", "0(SP)");
                  var1.BefehlEintragen("LOAD", "@1(SP)");
                  var1.BefehlEintragen("STORE", "@0(SP)");
               }

               var1.BefehlEintragen("REL", "$2");
               var2.Inkrementieren(2);
            }
         } else {
            var7.Laden();
         }

         var1.BefehlEintragen("JMP", "M$" + aussprungMarke);
      }
   }
}
