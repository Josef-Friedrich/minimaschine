package MODEL.PSEUDOCODE;

import MODEL.FehlerVerwaltung;
import java.util.ArrayList;
import java.util.HashMap;

abstract class Anweisung {
   protected int dateiPosition;
   private int zeilenNummer;

   Anweisung(int var1, int var2) {
      this.dateiPosition = var1;
      this.zeilenNummer = var2;
   }

   void Abarbeiten(
      CodeAblage var1,
      StackVerwaltung var2,
      HashMap<String, Bezeichner> var3,
      HashMap<String, Bezeichner> var4,
      ArrayList<Bezeichner> var5,
      FehlerVerwaltung var6
   ) {
      var1.MarkeEintragen("#Zeile " + this.zeilenNummer);
   }
}
