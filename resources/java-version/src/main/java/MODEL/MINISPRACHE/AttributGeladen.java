package MODEL.MINISPRACHE;

class AttributGeladen extends Attribut {
   @Override
   void Laden(AssemblerText var1) {
   }

   @Override
   void Operation(AssemblerText var1, String var2) {
      var1.BefehlEintragen(null, var2 + "ill", null);
   }
}
