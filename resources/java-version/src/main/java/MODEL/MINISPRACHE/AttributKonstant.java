package MODEL.MINISPRACHE;

class AttributKonstant extends Attribut {
   private int wert;

   AttributKonstant(int var1) {
      this.wert = var1;
   }

   @Override
   void Laden(AssemblerText var1) {
      var1.BefehlEintragen(null, "LOADI", this.wert + "");
   }

   @Override
   void Operation(AssemblerText var1, String var2) {
      var1.BefehlEintragen(null, var2 + "I", this.wert + "");
   }
}
