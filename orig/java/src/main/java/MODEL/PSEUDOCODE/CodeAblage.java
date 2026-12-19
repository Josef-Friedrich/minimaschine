package MODEL.PSEUDOCODE;

import java.util.ArrayList;

class CodeAblage {
   private ArrayList<String> marken = new ArrayList<>();
   private ArrayList<String> befehle = new ArrayList<>();
   private ArrayList<String> adressteile = new ArrayList<>();
   private int markennummer = 0;

   void MarkeEintragen(String var1) {
      this.marken.add(var1);
      this.befehle.add("");
      this.adressteile.add("");
   }

   void BefehlEintragen(String var1, String var2) {
      this.marken.add("");
      this.befehle.add(var1);
      this.adressteile.add(var2);
   }

   void MarkeUndBefehlEintragen(String var1, String var2, String var3) {
      this.marken.add(var1);
      this.befehle.add(var2);
      this.adressteile.add(var3);
   }

   int CodepositionGeben() {
      return this.befehle.size() - 1;
   }

   void SprungInvertieren(int var1) {
      String var2 = this.befehle.get(var1);
      switch (var2) {
         case "JMPNZ":
            this.befehle.set(var1, "JMPZ");
            break;
         case "JMPZ":
            this.befehle.set(var1, "JMPNZ");
            break;
         case "JMPP":
            this.befehle.set(var1, "JMPNP");
            break;
         case "JMPNN":
            this.befehle.set(var1, "JMPN");
            break;
         case "JMPN":
            this.befehle.set(var1, "JMPNN");
            break;
         case "JMPNP":
            this.befehle.set(var1, "JMPP");
            break;
         case "JMP":
            this.befehle.set(var1, "NOP");
            break;
         case "NOP":
            this.befehle.set(var1, "JMP");
      }
   }

   void AdressteilSetzen(int var1, String var2) {
      this.adressteile.set(var1, var2);
   }

   int MarkennummerGeben() {
      this.markennummer++;
      return this.markennummer;
   }

   String AssemblerGeben() {
      String var1 = "";

      for (int var2 = 0; var2 < this.marken.size(); var2++) {
         String var3 = this.marken.get(var2);
         if (!var3.isEmpty() && !var3.startsWith("#")) {
            var3 = var3 + ":";
         }

         if (this.befehle.get(var2) != "") {
            var3 = var3 + "\t" + this.befehle.get(var2);
            if (this.adressteile.get(var2) != "") {
               var3 = var3 + "\t" + this.adressteile.get(var2);
            }
         }

         var1 = var1 + var3 + "\n";
      }

      return var1;
   }
}
