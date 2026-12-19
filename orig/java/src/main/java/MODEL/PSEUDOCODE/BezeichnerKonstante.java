package MODEL.PSEUDOCODE;

class BezeichnerKonstante extends Bezeichner {
   private int wert;

   BezeichnerKonstante(String var1, int var2, TypenBeschreibung var3) {
      super(var1, Bezeichner.Bezeichnerart.konstante, var3);
      this.wert = var2;
   }

   int WertGeben() {
      return this.wert;
   }
}
