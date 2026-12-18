package MODEL.MINISPRACHE;

class AblageKonstante extends Ablage {
   private int wert;

   AblageKonstante(int var1) {
      super(null, -1);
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

   @Override
   void AdresseLaden(AssemblerText var1, boolean var2) {
      var1.BefehlEintragen(null, "ILL", "");
   }
}
