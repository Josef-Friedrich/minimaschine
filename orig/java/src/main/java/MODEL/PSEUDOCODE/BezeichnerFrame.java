package MODEL.PSEUDOCODE;

class BezeichnerFrame extends Bezeichner {
   private int offset;

   BezeichnerFrame(String var1, Bezeichner.Bezeichnerart var2, TypenBeschreibung var3, int var4) {
      super(var1, var2, var3);
      this.offset = var4;
   }

   int OffsetGeben() {
      return this.offset;
   }

   void OffestErhöhen(int var1) {
      this.offset += var1;
   }
}
