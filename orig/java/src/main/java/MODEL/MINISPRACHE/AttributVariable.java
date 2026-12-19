package MODEL.MINISPRACHE;

class AttributVariable extends Attribut {
   private String name;

   AttributVariable(String var1) {
      this.name = var1;
   }

   @Override
   void Laden(AssemblerText var1) {
      var1.BefehlEintragen(null, "LOAD", this.name);
   }

   @Override
   void Operation(AssemblerText var1, String var2) {
      var1.BefehlEintragen(null, var2, this.name);
   }
}
