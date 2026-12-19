package MODEL.PSEUDOCODE;

import java.util.ArrayList;
import java.util.HashMap;

class BezeichnerMethode extends Bezeichner {
   private int länge;
   private HashMap<String, Bezeichner> bezeichner;
   private ArrayList<BezeichnerFrame> parameterliste;
   private ArrayList<Anweisung> anweisungen;

   BezeichnerMethode(
      String var1, int var2, TypenBeschreibung var3, HashMap<String, Bezeichner> var4, ArrayList<BezeichnerFrame> var5, ArrayList<Anweisung> var6
   ) {
      super(var1, Bezeichner.Bezeichnerart.methode, var3);
      this.länge = var2;
      this.bezeichner = var4;
      this.parameterliste = var5;
      this.anweisungen = var6;
   }

   int FramegrößeGeben() {
      return this.länge;
   }

   HashMap<String, Bezeichner> LokaleVariableGeben() {
      return this.bezeichner;
   }

   ArrayList<BezeichnerFrame> ParameterlisteGeben() {
      return this.parameterliste;
   }

   ArrayList<Anweisung> AnweisungenGeben() {
      return this.anweisungen;
   }
}
