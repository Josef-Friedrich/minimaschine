package MODEL.PSEUDOCODE;

class AttributVariable extends Attribut {
   private String name;

   AttributVariable(CodeAblage var1, TypenBeschreibung var2, String var3) {
      super(var1, var2);
      this.name = var3;
   }

   @Override
   void Laden() {
      this.t.BefehlEintragen("LOAD", this.name);
   }

   @Override
   void Operation(String var1) {
      this.t.BefehlEintragen(var1, this.name);
   }

   @Override
   void AdresseLaden(boolean var1) {
      if (var1) {
         this.t.BefehlEintragen("ADDI", this.name);
      } else {
         this.t.BefehlEintragen("LOADI", this.name);
      }
   }
}
