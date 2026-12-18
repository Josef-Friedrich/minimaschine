package MODEL.MINISPRACHE;

class AblageStack extends Ablage {
   protected int offset;
   private boolean indirekt;

   AblageStack(StackVerwaltung var1, int var2, boolean var3, int var4) {
      super(var1, var4);
      this.offset = var2;
      this.indirekt = var3;
   }

   private String AdressteilGeben() {
      return (this.indirekt ? "@" : "") + (this.offset - this.stack.OffsetGeben()) + "(SP)";
   }

   @Override
   void Laden(AssemblerText var1) {
      var1.BefehlEintragen(null, "LOAD", this.AdressteilGeben());
   }

   @Override
   void Operation(AssemblerText var1, String var2) {
      var1.BefehlEintragen(null, var2, this.AdressteilGeben());
   }

   @Override
   void AdresseLaden(AssemblerText var1, boolean var2) {
      var1.BefehlEintragen(null, var2 ? "ADD" : "LOAD", (this.indirekt ? "" : "$") + (this.offset - this.stack.OffsetGeben()) + "(SP)");
   }
}
