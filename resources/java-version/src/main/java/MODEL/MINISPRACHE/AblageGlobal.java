package MODEL.MINISPRACHE;

class AblageGlobal extends Ablage {
   private String name;

   AblageGlobal(String var1, int var2) {
      super(null, var2);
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

   @Override
   void AdresseLaden(AssemblerText var1, boolean var2) {
      var1.BefehlEintragen(null, var2 ? "ADD" : "LOAD", "$" + this.name);
   }
}
