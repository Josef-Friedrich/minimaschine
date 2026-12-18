package MODEL.PSEUDOCODE;

import MODEL.FehlerVerwaltung;
import java.util.ArrayList;
import java.util.HashMap;

class KonstantenAusdruck extends Ausdruck {
   private int zahl;

   KonstantenAusdruck(int var1, int var2) {
      super(var1);
      this.zahl = var2;
   }

   int ZahlGeben() {
      return this.zahl;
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
      return new AttributKonstante(var1, new TypGanzzahl(), this.zahl);
   }
}
