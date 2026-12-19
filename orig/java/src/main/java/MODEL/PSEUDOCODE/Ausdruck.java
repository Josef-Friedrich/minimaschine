package MODEL.PSEUDOCODE;

import MODEL.FehlerVerwaltung;
import java.util.ArrayList;
import java.util.HashMap;

abstract class Ausdruck {
   protected int dateiPosition;

   Ausdruck(int var1) {
      this.dateiPosition = var1;
   }

   int DateiPositionGeben() {
      return this.dateiPosition;
   }

   abstract Attribut Abarbeiten(
      CodeAblage var1,
      StackVerwaltung var2,
      HashMap<String, Bezeichner> var3,
      HashMap<String, Bezeichner> var4,
      ArrayList<Bezeichner> var5,
      FehlerVerwaltung var6
   );
}
