package MODEL.MINISPRACHE;

class AblageGeladen extends Ablage {
   AblageGeladen() {
      super(null, -1);
   }

   @Override
   void Laden(AssemblerText var1) {
   }

   @Override
   void Operation(AssemblerText var1, String var2) {
      var1.BefehlEintragen(null, var2 + "ill", null);
   }

   @Override
   void AdresseLaden(AssemblerText var1, boolean var2) {
      var1.BefehlEintragen(null, "ill", null);
   }
}
