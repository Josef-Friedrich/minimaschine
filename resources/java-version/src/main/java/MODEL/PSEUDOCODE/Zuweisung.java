package MODEL.PSEUDOCODE;

import MODEL.FehlerVerwaltung;
import java.util.ArrayList;
import java.util.HashMap;

class Zuweisung extends Anweisung {
   private BezeichnerAusdruck ziel;
   private Ausdruck rechts;

   Zuweisung(int var1, int var2, BezeichnerAusdruck var3, Ausdruck var4) {
      super(var1, var2);
      this.ziel = var3;
      this.rechts = var4;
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
      Attribut var7 = this.ziel.Abarbeiten(var1, var2, var3, var4, var5, var6);
      if (var7.TypGeben().TypGeben() == TypenBeschreibung.Typ.feld && this.rechts instanceof AufrufAusdruck) {
         ((AufrufAusdruck)this.rechts).Abarbeiten(var1, var2, var3, var4, var5, var6, var7);
      } else {
         Attribut var8 = this.rechts.Abarbeiten(var1, var2, var3, var4, var5, var6);
         TypenBeschreibung var9 = var8.TypGeben();
         if (this.ziel.HatIndex()) {
            var8.Laden();
            if (!var9.TypIstGleich(var7.TypGeben())) {
               var6.FehlerEintragen("Elementtyp erwartet", this.dateiPosition);
            }

            var7.Operation("STORE");
            if (var7 instanceof AttributStack) {
               var1.BefehlEintragen("REL", "$1");
               var2.Inkrementieren();
            }
         } else if (var7.TypGeben().TypGeben() == TypenBeschreibung.Typ.feld) {
            TypFeld var10 = (TypFeld)var7.TypGeben();
            if (var9.TypGeben() != TypenBeschreibung.Typ.feld) {
               var6.FehlerEintragen("Feld erwartet", this.dateiPosition);
            } else {
               TypFeld var11 = (TypFeld)var9;
               if (var11.SpeicherbedarfGeben() != var10.SpeicherbedarfGeben()) {
                  var6.FehlerEintragen("Die Felder müssen gleiche Länge haben", this.dateiPosition);
               } else if (var11.TypGeben() != var10.TypGeben()) {
                  var6.FehlerEintragen("Die Felder müssen gleichen Elementtyp haben", this.dateiPosition);
               }
            }

            if (var10.SpeicherbedarfGeben() == 1) {
               var8.Laden();
               var7.Operation("STORE");
            } else {
               var8.AdresseLaden(false);
               var1.BefehlEintragen("PUSH", "");
               var2.Dekrementieren();
               var7.AdresseLaden(false);
               var1.BefehlEintragen("PUSH", "");
               var2.Dekrementieren();
               var1.BefehlEintragen("LOAD", "@1(SP)");
               var1.BefehlEintragen("STORE", "@0(SP))");

               for (int var12 = 2; var12 <= var10.SpeicherbedarfGeben(); var12++) {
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
            var8.Laden();
            if (!var7.TypGeben().TypIstGleich(var9)) {
               var6.FehlerEintragen("gleiche Typen erwartet", this.dateiPosition);
            }

            var7.Operation("STORE");
         }
      }
   }
}
