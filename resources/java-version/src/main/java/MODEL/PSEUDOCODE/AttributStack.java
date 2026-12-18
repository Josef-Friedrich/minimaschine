package MODEL.PSEUDOCODE;

class AttributStack extends Attribut {
   private StackVerwaltung stack;
   private int offset;
   private boolean indirekt;

   AttributStack(CodeAblage var1, TypenBeschreibung var2, StackVerwaltung var3, int var4, boolean var5) {
      super(var1, var2);
      this.offset = var4;
      this.indirekt = var5;
      this.stack = var3;
   }

   private String AdressteilGeben() {
      return (this.indirekt ? "@" : "") + (this.offset - this.stack.OffsetGeben()) + "(SP)";
   }

   @Override
   void Laden() {
      this.t.BefehlEintragen("LOAD", this.AdressteilGeben());
   }

   @Override
   void Operation(String var1) {
      this.t.BefehlEintragen(var1, this.AdressteilGeben());
   }

   @Override
   void AdresseLaden(boolean var1) {
      this.t.BefehlEintragen(var1 ? "ADD" : "LOAD", (this.indirekt ? "" : "$") + (this.offset - this.stack.OffsetGeben()) + "(SP)");
   }
}
